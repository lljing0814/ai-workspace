const test = require("node:test");
const assert = require("node:assert/strict");
const { createBrowserHarness } = require("./helpers/browser-harness");

function fillValidCredentials(harness) {
  harness.setValue("account", "demo@ai-workspace.dev");
  harness.setValue("password", "workspace2026");
}

test("blank form reports all required fields and refreshes captcha", () => {
  const harness = createBrowserHarness();
  const initialDrawCount = harness.getCaptchaDrawCount();
  harness.submit();

  assert.match(harness.elements.accountError.textContent, /请输入/);
  assert.match(harness.elements.passwordError.textContent, /请输入/);
  assert.match(harness.elements.captchaError.textContent, /请输入/);
  assert.equal(harness.getCaptchaDrawCount(), initialDrawCount + 1);
  assert.equal(harness.elements.successView.hidden, true);
});

test("wrong captcha blocks login and is refreshed after submission", () => {
  const harness = createBrowserHarness();
  fillValidCredentials(harness);
  const current = harness.readCaptchaCode();
  harness.setValue("captcha", current === "AAAA" ? "BBBB" : "AAAA");
  const initialDrawCount = harness.getCaptchaDrawCount();
  harness.submit();

  assert.match(harness.elements.captchaError.textContent, /不正确/);
  assert.equal(harness.elements.captcha.value, "");
  assert.equal(harness.getCaptchaDrawCount(), initialDrawCount + 1);
  assert.equal(harness.elements.successView.hidden, true);
  assert.equal(harness.storage.has("ai_workspace_demo_session"), false);
});

test("account validation failure also refreshes a valid captcha", () => {
  const harness = createBrowserHarness();
  harness.setValue("password", "workspace2026");
  harness.setValue("captcha", harness.readCaptchaCode());
  const initialDrawCount = harness.getCaptchaDrawCount();
  harness.submit();

  assert.match(harness.elements.accountError.textContent, /请输入/);
  assert.equal(harness.elements.captcha.value, "");
  assert.equal(harness.getCaptchaDrawCount(), initialDrawCount + 1);
});

test("expired captcha is rejected and refreshed", () => {
  const harness = createBrowserHarness();
  fillValidCredentials(harness);
  harness.setValue("captcha", harness.readCaptchaCode());
  harness.advanceTime(5 * 60 * 1000 + 1);
  const initialDrawCount = harness.getCaptchaDrawCount();
  harness.submit();

  assert.match(harness.elements.captchaError.textContent, /已过期/);
  assert.equal(harness.getCaptchaDrawCount(), initialDrawCount + 1);
  assert.equal(harness.elements.successView.hidden, true);
});

test("refresh button redraws captcha and clears stale input and errors", () => {
  const harness = createBrowserHarness();
  harness.setValue("captcha", "ABCD");
  harness.elements.captchaError.textContent = "旧错误";
  harness.elements.captcha.setAttribute("aria-invalid", "true");
  const initialDrawCount = harness.getCaptchaDrawCount();
  harness.elements.captchaRefreshBtn.dispatch("click");

  assert.equal(harness.getCaptchaDrawCount(), initialDrawCount + 1);
  assert.equal(harness.elements.captcha.value, "");
  assert.equal(harness.elements.captchaError.textContent, "");
  assert.equal(harness.elements.captcha.attributes["aria-invalid"], undefined);
});

test("valid credentials and captcha create a local session", () => {
  const harness = createBrowserHarness();
  fillValidCredentials(harness);
  harness.elements.rememberMe.checked = true;
  harness.setValue("captcha", harness.readCaptchaCode().toLowerCase());
  const initialDrawCount = harness.getCaptchaDrawCount();
  harness.submit();

  assert.equal(harness.elements.loginView.hidden, true);
  assert.equal(harness.elements.successView.hidden, false);
  assert.equal(harness.elements.sessionAccount.textContent, "demo@ai-workspace.dev");
  assert.equal(harness.elements.sessionRemember.textContent, "已开启");
  assert.equal(harness.getCaptchaDrawCount(), initialDrawCount + 1);
  assert.equal(harness.storage.has("ai_workspace_demo_session"), true);
  assert.equal(
    harness.storage.get("ai_workspace_remembered_account"),
    "demo@ai-workspace.dev"
  );
});

test("logout clears the session and returns to a refreshed login form", () => {
  const harness = createBrowserHarness();
  fillValidCredentials(harness);
  harness.setValue("captcha", harness.readCaptchaCode());
  harness.submit();
  const initialDrawCount = harness.getCaptchaDrawCount();
  harness.elements.logoutBtn.dispatch("click");

  assert.equal(harness.storage.has("ai_workspace_demo_session"), false);
  assert.equal(harness.elements.loginView.hidden, false);
  assert.equal(harness.elements.successView.hidden, true);
  assert.equal(harness.elements.password.value, "");
  assert.equal(harness.elements.captcha.value, "");
  assert.equal(harness.getCaptchaDrawCount(), initialDrawCount + 1);
});
