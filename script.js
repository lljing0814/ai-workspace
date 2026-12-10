(function () {
  "use strict";

  const DEMO_FEEDBACK = "演示完成：未发送登录请求，也未保存账号或密码。";

  function validateCredentials(credentials) {
    const values = credentials && typeof credentials === "object" ? credentials : {};
    const username = typeof values.username === "string" ? values.username.trim() : "";
    const password = typeof values.password === "string" ? values.password : "";
    const errors = {};

    if (!username) {
      errors.username = "请输入账号";
    }

    if (!password.trim()) {
      errors.password = "请输入密码";
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
      username
    };
  }

  function initializeLoginPage() {
    const form = document.getElementById("login-form");
    const status = document.getElementById("form-status");
    const toggle = document.getElementById("password-toggle");

    if (!form || !status || !toggle) {
      return;
    }

    const fields = {
      username: {
        input: document.getElementById("username"),
        error: document.getElementById("username-error"),
        container: document.querySelector('[data-field="username"]')
      },
      password: {
        input: document.getElementById("password"),
        error: document.getElementById("password-error"),
        container: document.querySelector('[data-field="password"]')
      }
    };

    if (Object.values(fields).some(function (field) {
      return !field.input || !field.error || !field.container;
    })) {
      return;
    }

    // Keep native required-field validation as a fallback when JavaScript is disabled.
    form.noValidate = true;

    function clearStatus() {
      status.textContent = "";
      status.removeAttribute("data-state");
    }

    function setFieldError(name, message) {
      const field = fields[name];
      field.error.textContent = message;
      field.container.classList.toggle("has-error", Boolean(message));
      field.input.setAttribute("aria-invalid", message ? "true" : "false");
    }

    Object.keys(fields).forEach(function (name) {
      fields[name].input.addEventListener("input", function () {
        setFieldError(name, "");
        clearStatus();
      });
    });

    toggle.addEventListener("click", function () {
      const shouldShow = fields.password.input.type === "password";
      fields.password.input.type = shouldShow ? "text" : "password";
      toggle.textContent = shouldShow ? "隐藏" : "显示";
      toggle.setAttribute("aria-label", shouldShow ? "隐藏密码" : "显示密码");
      toggle.setAttribute("aria-pressed", String(shouldShow));
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearStatus();

      const result = validateCredentials({
        username: fields.username.input.value,
        password: fields.password.input.value
      });

      Object.keys(fields).forEach(function (name) {
        setFieldError(name, result.errors[name] || "");
      });

      if (!result.isValid) {
        status.textContent = "请检查标出的输入项。";
        status.setAttribute("data-state", "error");
        const firstInvalidName = Object.keys(fields).find(function (name) {
          return Boolean(result.errors[name]);
        });
        fields[firstInvalidName].input.focus();
        return;
      }

      // This is a UI-only demo: no request, credential storage, or authentication.
      status.textContent = DEMO_FEEDBACK;
      status.setAttribute("data-state", "success");
    });
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initializeLoginPage);
    } else {
      initializeLoginPage();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { DEMO_FEEDBACK, validateCredentials };
  }
})();
