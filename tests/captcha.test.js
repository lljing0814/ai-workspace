const test = require("node:test");
const assert = require("node:assert/strict");
const { createCaptchaHarness } = require("./helpers/browser-harness");

const ALLOWED_CODE = /^[2-9A-HJ-NP-Z]{4}$/;

test("generated captchas contain four allowed characters, at least one digit and one letter", () => {
  const harness = createCaptchaHarness();
  for (let index = 0; index < 200; index += 1) {
    if (index > 0) {
      harness.captcha.refresh();
    }
    const code = harness.readCode();
    assert.match(code, ALLOWED_CODE);
    assert.match(code, /[2-9]/);
    assert.match(code, /[A-HJ-NP-Z]/);
  }
});

test("captcha validation is case-insensitive", () => {
  const harness = createCaptchaHarness();
  assert.equal(harness.captcha.validate(harness.readCode().toLowerCase()), "");
});

test("format validation rejects blank, wrong length and non-alphanumeric input", () => {
  const harness = createCaptchaHarness();
  assert.match(harness.validateFormat(""), /请输入/);
  assert.match(harness.validateFormat("ABC"), /4 位/);
  assert.match(harness.validateFormat("ABCDE"), /4 位/);
  assert.match(harness.validateFormat("A!2B"), /4 位/);
});

test("a wrong captcha is rejected", () => {
  const harness = createCaptchaHarness();
  const current = harness.readCode();
  const wrong = current === "AAAA" ? "BBBB" : "AAAA";
  assert.match(harness.captcha.validate(wrong), /不正确/);
});

test("captcha expires after five minutes", () => {
  const harness = createCaptchaHarness();
  const current = harness.readCode();
  harness.advanceTime(5 * 60 * 1000 + 1);
  assert.match(harness.captcha.validate(current), /已过期/);
});

test("refresh redraws the captcha", () => {
  const harness = createCaptchaHarness();
  const initialDrawCount = harness.getDrawCount();
  harness.captcha.refresh();
  assert.equal(harness.getDrawCount(), initialDrawCount + 1);
  assert.match(harness.readCode(), ALLOWED_CODE);
});
