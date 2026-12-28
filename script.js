(() => {
  "use strict";

  const STORAGE_KEYS = {
    rememberedEmail: "emailLogin.rememberedEmail",
    session: "emailLogin.mockSession",
  };
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;

  const loginView = document.getElementById("loginView");
  const successView = document.getElementById("successView");
  const loginForm = document.getElementById("loginForm");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const rememberMeInput = document.getElementById("rememberMe");
  const emailError = document.getElementById("emailError");
  const passwordError = document.getElementById("passwordError");
  const formAlert = document.getElementById("formAlert");
  const submitBtn = document.getElementById("submitBtn");
  const submitLabel = submitBtn.querySelector(".btn-label");
  const togglePasswordBtn = document.getElementById("togglePasswordBtn");
  const eyeOpenIcon = document.getElementById("eyeOpenIcon");
  const eyeClosedIcon = document.getElementById("eyeClosedIcon");
  const fillDemoBtn = document.getElementById("fillDemoBtn");
  const forgotBtn = document.getElementById("forgotBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const sessionEmail = document.getElementById("sessionEmail");
  const sessionTime = document.getElementById("sessionTime");
  const sessionRemember = document.getElementById("sessionRemember");
  let isLoading = false;

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // 存储不可用时保留当次登录交互，不阻断流程。
    }
  }

  function removeStorage(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // 存储不可用时无需阻断退出或表单操作。
    }
  }

  function showAlert(message, tone = "info") {
    formAlert.textContent = message;
    formAlert.className = `form-alert is-${tone}`;
    formAlert.hidden = false;
  }

  function clearAlert() {
    formAlert.textContent = "";
    formAlert.hidden = true;
  }

  function setFieldError(inputEl, errorEl, message) {
    errorEl.textContent = message;
    inputEl.setAttribute("aria-invalid", String(Boolean(message)));
  }

  function validateEmail(value) {
    const trimmed = value.trim();
    if (!trimmed) {
      return "请输入邮箱";
    }
    if (!EMAIL_PATTERN.test(trimmed)) {
      return "请输入有效的邮箱格式，例如 name@example.com";
    }
    return "";
  }

  function validatePassword(value) {
    if (!value) {
      return "请输入密码";
    }
    if (value.length < 6) {
      return "密码长度不能少于 6 个字符";
    }
    return "";
  }

  function setLoading(loading) {
    isLoading = loading;
    submitBtn.disabled = loading;
    submitBtn.classList.toggle("is-loading", loading);
    submitLabel.textContent = loading ? "正在模拟登录..." : "登录工作区";
    loginForm.setAttribute("aria-busy", String(loading));
  }

  function resetPasswordVisibility() {
    passwordInput.type = "password";
    togglePasswordBtn.setAttribute("aria-pressed", "false");
    togglePasswordBtn.setAttribute("aria-label", "显示密码");
    eyeOpenIcon.classList.remove("is-hidden");
    eyeClosedIcon.classList.add("is-hidden");
  }

  function renderSession(session, { focus = false } = {}) {
    sessionEmail.textContent = session.email;
    sessionTime.textContent = session.loggedInAt;
    sessionRemember.textContent = session.remember ? "已开启" : "未开启";
    loginView.hidden = true;
    successView.hidden = false;
    if (focus) {
      logoutBtn.focus();
    }
  }

  function renderLoginView({ focus = true } = {}) {
    successView.hidden = true;
    loginView.hidden = false;
    passwordInput.value = "";
    resetPasswordVisibility();
    setFieldError(emailInput, emailError, "");
    setFieldError(passwordInput, passwordError, "");
    clearAlert();
    setLoading(false);
    if (focus) {
      emailInput.focus();
    }
  }

  function restoreInitialState() {
    const remembered = readStorage(STORAGE_KEYS.rememberedEmail);
    if (remembered) {
      emailInput.value = remembered;
      rememberMeInput.checked = true;
    }

    const rawSession = readStorage(STORAGE_KEYS.session);
    if (rawSession) {
      try {
        const parsed = JSON.parse(rawSession);
        if (
          parsed &&
          typeof parsed.email === "string" &&
          typeof parsed.loggedInAt === "string"
        ) {
          renderSession(parsed);
          return;
        }
      } catch {
        // 损坏数据按无会话处理。
      }
      removeStorage(STORAGE_KEYS.session);
    }

    renderLoginView({ focus: false });
  }

  togglePasswordBtn.addEventListener("click", () => {
    const isHidden = passwordInput.type === "password";
    passwordInput.type = isHidden ? "text" : "password";
    togglePasswordBtn.setAttribute("aria-pressed", String(isHidden));
    togglePasswordBtn.setAttribute("aria-label", isHidden ? "隐藏密码" : "显示密码");
    eyeOpenIcon.classList.toggle("is-hidden", isHidden);
    eyeClosedIcon.classList.toggle("is-hidden", !isHidden);
    passwordInput.focus();
  });

  fillDemoBtn.addEventListener("click", () => {
    emailInput.value = "demo@ai-workspace.dev";
    passwordInput.value = "workspace2026";
    rememberMeInput.checked = true;
    setFieldError(emailInput, emailError, "");
    setFieldError(passwordInput, passwordError, "");
    showAlert(
      "已填入演示邮箱与密码，点击「登录工作区」即可体验；其他合法邮箱与密码也可登录。",
      "info"
    );
    submitBtn.focus();
  });

  forgotBtn.addEventListener("click", () => {
    showAlert(
      "当前为纯前端演示，不提供真实找回密码或邮件发送能力。可使用任意合法邮箱与 6 位以上密码体验登录。",
      "info"
    );
  });

  emailInput.addEventListener("blur", () => {
    setFieldError(emailInput, emailError, validateEmail(emailInput.value));
  });

  passwordInput.addEventListener("blur", () => {
    setFieldError(passwordInput, passwordError, validatePassword(passwordInput.value));
  });

  emailInput.addEventListener("input", () => {
    if (emailError.textContent) {
      setFieldError(emailInput, emailError, validateEmail(emailInput.value));
    }
    clearAlert();
  });

  passwordInput.addEventListener("input", () => {
    if (passwordError.textContent) {
      setFieldError(passwordInput, passwordError, validatePassword(passwordInput.value));
    }
    clearAlert();
  });

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (isLoading) {
      return;
    }
    clearAlert();

    const emailMsg = validateEmail(emailInput.value);
    const passwordMsg = validatePassword(passwordInput.value);

    setFieldError(emailInput, emailError, emailMsg);
    setFieldError(passwordInput, passwordError, passwordMsg);

    if (emailMsg) {
      emailInput.focus();
      return;
    }
    if (passwordMsg) {
      passwordInput.focus();
      return;
    }

    const email = emailInput.value.trim();
    const remember = rememberMeInput.checked;
    emailInput.value = email;
    setLoading(true);

    window.setTimeout(() => {
      if (remember) {
        writeStorage(STORAGE_KEYS.rememberedEmail, email);
      } else {
        removeStorage(STORAGE_KEYS.rememberedEmail);
      }

      const session = {
        email,
        remember,
        loggedInAt: new Date().toLocaleString("zh-CN", { hour12: false }),
      };

      writeStorage(STORAGE_KEYS.session, JSON.stringify(session));
      setLoading(false);
      renderSession(session, { focus: true });
    }, 550);
  });

  logoutBtn.addEventListener("click", () => {
    removeStorage(STORAGE_KEYS.session);
    const remembered = readStorage(STORAGE_KEYS.rememberedEmail);
    emailInput.value = remembered || "";
    rememberMeInput.checked = Boolean(remembered);
    renderLoginView();
  });

  restoreInitialState();
})();
