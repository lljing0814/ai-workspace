"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { DEMO_FEEDBACK, validateCredentials } = require("../script.js");

test("accepts non-empty credentials and trims the username", function () {
  const result = validateCredentials({ username: "  soldier01  ", password: "demo123" });

  assert.equal(result.isValid, true);
  assert.equal(result.username, "soldier01");
  assert.deepEqual(result.errors, {});
});

test("reports both required fields when input is empty", function () {
  const result = validateCredentials({ username: "", password: "" });

  assert.equal(result.isValid, false);
  assert.deepEqual(result.errors, {
    username: "请输入账号",
    password: "请输入密码"
  });
});

test("rejects whitespace-only credentials", function () {
  const result = validateCredentials({ username: "   ", password: " \t " });

  assert.equal(result.isValid, false);
  assert.equal(result.errors.username, "请输入账号");
  assert.equal(result.errors.password, "请输入密码");
});

test("reports only the missing username", function () {
  const result = validateCredentials({ username: "", password: "demo123" });

  assert.equal(result.isValid, false);
  assert.deepEqual(result.errors, { username: "请输入账号" });
});

test("reports only the missing password", function () {
  const result = validateCredentials({ username: "soldier01", password: "" });

  assert.equal(result.isValid, false);
  assert.deepEqual(result.errors, { password: "请输入密码" });
});

test("accepts a password containing meaningful spaces", function () {
  const result = validateCredentials({ username: "soldier01", password: " demo 123 " });

  assert.equal(result.isValid, true);
  assert.deepEqual(result.errors, {});
});

test("handles missing, null, and incorrectly typed values safely", function () {
  for (const input of [undefined, null, "invalid", 42]) {
    const result = validateCredentials(input);
    assert.equal(result.isValid, false);
    assert.deepEqual(result.errors, {
      username: "请输入账号",
      password: "请输入密码"
    });
  }

  const result = validateCredentials({ username: 10000, password: true });
  assert.equal(result.isValid, false);
  assert.deepEqual(result.errors, {
    username: "请输入账号",
    password: "请输入密码"
  });
});

test("demo feedback does not claim real authentication", function () {
  assert.match(DEMO_FEEDBACK, /未发送登录请求/);
  assert.match(DEMO_FEEDBACK, /未保存账号或密码/);
  assert.doesNotMatch(DEMO_FEEDBACK, /登录成功/);
});
