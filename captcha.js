((root, factory) => {
  const api = factory(root);
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.LoginCaptcha = api;
})(typeof globalThis !== "undefined" ? globalThis : window, (root) => {
  "use strict";

  const LENGTH = 4;
  // 去除 0/O、1/I 等易混淆字符，所有验证码仍严格为 4 位字母和数字。
  const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const DIGITS = "23456789";
  const ALPHANUMERIC = `${LETTERS}${DIGITS}`;

  function defaultRandomInt(max) {
    if (!Number.isInteger(max) || max <= 0) {
      throw new RangeError("max 必须是正整数");
    }

    if (root.crypto && typeof root.crypto.getRandomValues === "function") {
      const values = new Uint32Array(1);
      root.crypto.getRandomValues(values);
      return values[0] % max;
    }

    return Math.floor(Math.random() * max);
  }

  function generateCode(randomInt = defaultRandomInt) {
    const chars = Array.from(
      { length: LENGTH },
      () => ALPHANUMERIC[randomInt(ALPHANUMERIC.length)]
    );

    // 每张验证码至少包含一个字母和一个数字，避免偶然生成纯字母或纯数字。
    const letterPosition = randomInt(LENGTH);
    const digitPosition = (letterPosition + 1 + randomInt(LENGTH - 1)) % LENGTH;
    chars[letterPosition] = LETTERS[randomInt(LETTERS.length)];
    chars[digitPosition] = DIGITS[randomInt(DIGITS.length)];
    return chars.join("");
  }

  function normalize(value) {
    return String(value ?? "").trim().toUpperCase();
  }

  function validate(value, expected) {
    const normalized = normalize(value);
    if (!normalized) {
      return "请输入验证码";
    }
    if (!new RegExp(`^[A-Z0-9]{${LENGTH}}$`).test(normalized)) {
      return "验证码须为 4 位字母或数字";
    }
    if (normalized !== normalize(expected)) {
      return "验证码不正确，请重新输入";
    }
    return "";
  }

  function draw(canvas, code, random = Math.random) {
    if (!canvas || typeof canvas.getContext !== "function") {
      return;
    }
    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }

    const width = 132;
    const height = 46;
    const ratio = Math.max(1, Math.min(root.devicePixelRatio || 1, 2));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.fillStyle = "#f6f3ec";
    context.fillRect(0, 0, width, height);

    const colors = ["#173f35", "#9a482f", "#293237"];
    for (let index = 0; index < 5; index += 1) {
      context.beginPath();
      context.moveTo(random() * width, random() * height);
      context.bezierCurveTo(
        random() * width,
        random() * height,
        random() * width,
        random() * height,
        random() * width,
        random() * height
      );
      context.strokeStyle = `rgba(23, 26, 28, ${0.08 + random() * 0.1})`;
      context.lineWidth = 1;
      context.stroke();
    }

    for (let index = 0; index < 18; index += 1) {
      context.beginPath();
      context.arc(random() * width, random() * height, 0.6 + random(), 0, Math.PI * 2);
      context.fillStyle = `rgba(23, 26, 28, ${0.08 + random() * 0.16})`;
      context.fill();
    }

    code.split("").forEach((character, index) => {
      context.save();
      const x = 18 + index * 29;
      const y = 29 + (random() - 0.5) * 8;
      context.translate(x, y);
      context.rotate((random() - 0.5) * 0.42);
      context.font = `600 ${24 + Math.floor(random() * 5)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillStyle = colors[Math.floor(random() * colors.length)];
      context.fillText(character, 0, 0);
      context.restore();
    });
  }

  function createController({ canvas, onRefresh, randomInt } = {}) {
    let currentCode = "";

    function refresh() {
      currentCode = generateCode(randomInt);
      draw(canvas, currentCode);
      if (typeof onRefresh === "function") {
        onRefresh();
      }
      return currentCode;
    }

    refresh();

    return {
      refresh,
      validate: (value) => validate(value, currentCode),
    };
  }

  return Object.freeze({
    LENGTH,
    generateCode,
    normalize,
    validate,
    draw,
    createController,
  });
});
