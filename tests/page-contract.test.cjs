const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");

test("页面元素 id 唯一且登录与验证码所需节点齐全", () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, "HTML 中不应出现重复 id");

  const requiredIds = [
    "loginForm",
    "account",
    "password",
    "captcha",
    "captchaCanvas",
    "refreshCaptchaBtn",
    "captchaError",
    "captchaHint",
    "submitBtn",
  ];
  for (const id of requiredIds) {
    assert.ok(ids.includes(id), `缺少页面节点 #${id}`);
  }
});

test("验证码输入限制 4 位并关联错误提示", () => {
  const captchaInput = html.match(/<input[\s\S]*?id="captcha"[\s\S]*?\/>/)?.[0];
  assert.ok(captchaInput, "缺少验证码输入框");
  assert.match(captchaInput, /maxlength="4"/);
  assert.match(captchaInput, /autocomplete="off"/);
  assert.match(captchaInput, /aria-describedby="captchaError captchaHint"/);
  assert.match(captchaInput, /required/);
  assert.match(html, /id="refreshCaptchaBtn"[\s\S]*?aria-label="看不清？点击刷新验证码"/);
});

test("本地样式和脚本均存在，验证码模块先于登录脚本加载", () => {
  const references = [...html.matchAll(/(?:src|href)="\.\/([^"]+)"/g)].map((match) => match[1]);
  for (const reference of references) {
    assert.ok(fs.existsSync(path.join(root, reference)), `本地资源不存在：${reference}`);
  }

  const captchaScript = html.indexOf('<script src="./captcha.js"></script>');
  const loginScript = html.indexOf('<script src="./script.js"></script>');
  assert.ok(captchaScript >= 0, "未加载验证码模块");
  assert.ok(loginScript > captchaScript, "登录脚本必须在验证码模块之后加载");
});
