const test = require("node:test");
const assert = require("node:assert/strict");
const captcha = require("../captcha.js");

function sequenceRandom(values) {
  let index = 0;
  return (max) => {
    assert.ok(max > 0, "随机区间必须有效");
    const value = values[index % values.length];
    index += 1;
    return value % max;
  };
}

test("生成严格 4 位且同时包含字母和数字的验证码", () => {
  for (let seed = 0; seed < 50; seed += 1) {
    const code = captcha.generateCode(sequenceRandom([seed, seed + 3, seed + 7, seed + 11]));
    assert.match(code, /^[A-Z2-9]{4}$/);
    assert.match(code, /[A-Z]/);
    assert.match(code, /[2-9]/);
    assert.equal(code.length, captcha.LENGTH);
  }
});

test("输入忽略首尾空格与大小写", () => {
  assert.equal(captcha.normalize(" a2b8 "), "A2B8");
  assert.equal(captcha.validate(" a2b8 ", "A2B8"), "");
});

test("空值、非法格式和错误验证码返回明确提示", () => {
  assert.equal(captcha.validate("", "A2B8"), "请输入验证码");
  assert.equal(captcha.validate("A2B", "A2B8"), "验证码须为 4 位字母或数字");
  assert.equal(captcha.validate("A2B!", "A2B8"), "验证码须为 4 位字母或数字");
  assert.equal(captcha.validate("C3D9", "A2B8"), "验证码不正确，请重新输入");
});

test("控制器刷新后仅接受新验证码", () => {
  const controller = captcha.createController({
    randomInt: sequenceRandom([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
  });
  const firstCode = controller.refresh();
  assert.equal(controller.validate(firstCode.toLowerCase()), "");
  const secondCode = controller.refresh();
  assert.notEqual(secondCode, "");
  assert.equal(
    controller.validate(firstCode),
    secondCode === firstCode ? "" : "验证码不正确，请重新输入"
  );
  assert.equal(controller.validate(secondCode), "");
});
