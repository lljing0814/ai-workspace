const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { webcrypto } = require("node:crypto");

const ROOT = path.join(__dirname, "..", "..");
const CAPTCHA_SOURCE = fs.readFileSync(path.join(ROOT, "captcha.js"), "utf8");
const LOGIN_SOURCE = fs.readFileSync(path.join(ROOT, "script.js"), "utf8");

function createCanvasHarness() {
  let drawnCharacters = [];
  let drawCount = 0;
  const noop = () => {};
  const context = {
    fillText: (character) => drawnCharacters.push(character),
    fillRect: () => {
      drawCount += 1;
    },
    beginPath: noop,
    moveTo: noop,
    bezierCurveTo: noop,
    stroke: noop,
    arc: noop,
    fill: noop,
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    scale: noop,
  };
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => context,
  };

  return {
    canvas,
    readCode: () => drawnCharacters.slice(-4).join(""),
    getDrawCount: () => drawCount,
  };
}

function createCaptchaHarness() {
  const canvasHarness = createCanvasHarness();
  let now = Date.now();
  const window = { crypto: webcrypto, devicePixelRatio: 1 };
  vm.runInNewContext(CAPTCHA_SOURCE, {
    window,
    Date: { now: () => now },
    Math,
    Uint32Array,
  });

  return {
    ...canvasHarness,
    captcha: window.LoginCaptcha.create(canvasHarness.canvas),
    validateFormat: window.LoginCaptcha.validateFormat,
    advanceTime: (milliseconds) => {
      now += milliseconds;
    },
  };
}

class FakeClassList {
  constructor() {
    this.names = new Set();
  }

  toggle(name, force) {
    if (force) {
      this.names.add(name);
    } else {
      this.names.delete(name);
    }
  }

  contains(name) {
    return this.names.has(name);
  }
}

function createElement(id) {
  const listeners = new Map();
  return {
    id,
    value: "",
    checked: false,
    disabled: false,
    hidden: false,
    textContent: "",
    className: "",
    type: id === "password" ? "password" : "text",
    classList: new FakeClassList(),
    attributes: {},
    addEventListener(eventName, handler) {
      if (!listeners.has(eventName)) {
        listeners.set(eventName, []);
      }
      listeners.get(eventName).push(handler);
    },
    dispatch(eventName) {
      const event = { preventDefault() {} };
      for (const handler of listeners.get(eventName) || []) {
        handler(event);
      }
    },
    setAttribute(name, value) {
      this.attributes[name] = String(value);
    },
    removeAttribute(name) {
      delete this.attributes[name];
    },
    focus() {
      this.focused = true;
    },
  };
}

function createBrowserHarness() {
  const ids = [
    "loginView",
    "successView",
    "loginForm",
    "account",
    "password",
    "captcha",
    "rememberMe",
    "accountError",
    "passwordError",
    "captchaError",
    "captchaRefreshBtn",
    "formAlert",
    "submitBtn",
    "togglePasswordBtn",
    "eyeOpenIcon",
    "eyeClosedIcon",
    "fillDemoBtn",
    "forgotBtn",
    "logoutBtn",
    "sessionAccount",
    "sessionTime",
    "sessionRemember",
  ];
  const elements = Object.fromEntries(ids.map((id) => [id, createElement(id)]));
  elements.successView.hidden = true;
  elements.formAlert.hidden = true;

  const submitLabel = createElement("submitLabel");
  elements.submitBtn.querySelector = (selector) => {
    if (selector !== ".btn-label") {
      throw new Error(`Unexpected selector: ${selector}`);
    }
    return submitLabel;
  };

  const canvasHarness = createCanvasHarness();
  elements.captchaCanvas = canvasHarness.canvas;

  const storage = new Map();
  const localStorage = {
    getItem: (key) => (storage.has(key) ? storage.get(key) : null),
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: (key) => storage.delete(key),
  };

  let now = Date.now();
  class FakeDate extends Date {
    static now() {
      return now;
    }
  }

  const window = {
    crypto: webcrypto,
    devicePixelRatio: 1,
    localStorage,
    setTimeout: (callback) => {
      callback();
      return 1;
    },
  };
  const document = {
    getElementById: (id) => {
      if (!elements[id]) {
        throw new Error(`Unexpected element id: ${id}`);
      }
      return elements[id];
    },
  };

  const context = vm.createContext({
    window,
    document,
    Date: FakeDate,
    Math,
    Uint32Array,
    JSON,
  });
  vm.runInContext(CAPTCHA_SOURCE, context);
  vm.runInContext(LOGIN_SOURCE, context);

  return {
    elements,
    storage,
    readCaptchaCode: canvasHarness.readCode,
    getCaptchaDrawCount: canvasHarness.getDrawCount,
    advanceTime: (milliseconds) => {
      now += milliseconds;
    },
    setValue: (id, value) => {
      elements[id].value = value;
      elements[id].dispatch("input");
    },
    submit: () => elements.loginForm.dispatch("submit"),
  };
}

module.exports = { createCaptchaHarness, createBrowserHarness };
