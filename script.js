(() => {
  "use strict";

  const STORAGE_KEYS = {
    rememberedEmail: "ai_workspace_remembered_email",
    session: "ai_workspace_email_session",
  };
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const DEMO_EMAIL = "demo@ai-workspace.dev";
  const DEMO_PASSWORD = "workspace2026";

  const loginView = document.getElementById("loginView");
  const successView = document.getElementById("successView");
  const successTitle = document.getElementById("successTitle");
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
      // 存储不可用时仍允许当前页面完成模拟登录。
    }
  }

  function removeStorage(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // 存储不可用时无需阻断当前页面交互。
    }
  }

  function showAlert(message) {
    formAlert.textContent = message;
    formAlert.className = "form-alert is-info";
    formAlert.hidden = false;
  }

  function clearAlert() {
    formAlert.textContent = "";
    formAlert.hidden = true;
  }

  function setFieldError(inputEl, errorEl, message) {
    errorEl.textContent = message;
    if (message) {
      inputEl.setAttribute("aria-invalid", "true");
    } else {
      inputEl.removeAttribute("aria-invalid");
    }
  }

  function validateEmail(value) {
    const trimmed = value.trim();
    if (!trimmed) {
      return "请输入邮箱";
    }
    if (trimmed.length > 254 || !EMAIL_PATTERN.test(trimmed)) {
      return "请输入有效的邮箱格式，例如 name@example.com";
    }
    return "";
  }

  function validatePassword(value) {
    if (!value) {
      return "请输入密码";
    }
    if (value.length < 6) {
      return "密码长度不能少于 6 位";
    }
    return "";
  }

  function setPasswordVisible(visible) {
    passwordInput.type = visible ? "text" : "password";
    togglePasswordBtn.setAttribute("aria-pressed", String(visible));
    togglePasswordBtn.setAttribute(
      "aria-label",
      visible ? "隐藏密码" : "显示密码"
    );
    eyeOpenIcon.classList.toggle("is-hidden", visible);
    eyeClosedIcon.classList.toggle("is-hidden", !visible);
  }

  function setLoading(loading) {
    isLoading = loading;
    submitBtn.disabled = loading;
    submitBtn.classList.toggle("is-loading", loading);
    loginForm.setAttribute("aria-busy", String(loading));
    submitLabel.textContent = loading ? "正在模拟登录..." : "登录工作区";
  }

  function renderSession(session, moveFocus = false) {
    sessionEmail.textContent = session.email;
    sessionTime.textContent = session.loggedInAt;
    sessionRemember.textContent = session.remember ? "已开启" : "未开启";
    loginView.hidden = true;
    successView.hidden = false;
    passwordInput.value = "";
    setPasswordVisible(false);
    if (moveFocus) {
      successTitle.focus();
    }
  }

  function renderLoginView() {
    successView.hidden = true;
    loginView.hidden = false;
    passwordInput.value = "";
    setPasswordVisible(false);
    setFieldError(emailInput, emailError, "");
    setFieldError(passwordInput, passwordError, "");
    clearAlert();
    emailInput.focus();
  }

  function restoreInitialState() {
    const remembered = readStorage(STORAGE_KEYS.rememberedEmail);
    if (remembered && !validateEmail(remembered)) {
      emailInput.value = remembered.trim();
      rememberMeInput.checked = true;
    } else if (remembered) {
      removeStorage(STORAGE_KEYS.rememberedEmail);
    }

    const rawSession = readStorage(STORAGE_KEYS.session);
    if (!rawSession) {
      return;
    }

    try {
      const parsed = JSON.parse(rawSession);
      if (
        parsed &&
        typeof parsed.email === "string" &&
        typeof parsed.loggedInAt === "string" &&
        parsed.loggedInAt &&
        !validateEmail(parsed.email)
      ) {
        renderSession({
          email: parsed.email.trim(),
          loggedInAt: parsed.loggedInAt,
          remember: Boolean(parsed.remember),
        });
      } else {
        removeStorage(STORAGE_KEYS.session);
      }
    } catch {
      removeStorage(STORAGE_KEYS.session);
    }
  }

  togglePasswordBtn.addEventListener("click", () => {
    const showPassword = passwordInput.type === "password";
    setPasswordVisible(showPassword);
    passwordInput.focus();
  });

  fillDemoBtn.addEventListener("click", () => {
    emailInput.value = DEMO_EMAIL;
    passwordInput.value = DEMO_PASSWORD;
    rememberMeInput.checked = true;
    setFieldError(emailInput, emailError, "");
    setFieldError(passwordInput, passwordError, "");
    showAlert("已填入演示邮箱与密码，点击「登录工作区」即可体验完整流程。");
    submitBtn.focus();
  });

  forgotBtn.addEventListener("click", () => {
    showAlert(
      "当前为纯前端演示页面，未接入后端鉴权，输入任意有效邮箱与 6 位以上密码即可登录，不提供真实密码找回。"
    );
  });

  emailInput.addEventListener("blur", () => {
    setFieldError(emailInput, emailError, validateEmail(emailInput.value));
  });

  passwordInput.addEventListener("blur", () => {
    setFieldError(
      passwordInput,
      passwordError,
      validatePassword(passwordInput.value)
    );
  });

  emailInput.addEventListener("input", () => {
    if (emailError.textContent) {
      setFieldError(emailInput, emailError, validateEmail(emailInput.value));
    }
    clearAlert();
  });

  passwordInput.addEventListener("input", () => {
    if (passwordError.textContent) {
      setFieldError(
        passwordInput,
        passwordError,
        validatePassword(passwordInput.value)
      );
    }
    clearAlert();
  });

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (isLoading) {
      return;
    }
    clearAlert();

    const emailMessage = validateEmail(emailInput.value);
    const passwordMessage = validatePassword(passwordInput.value);
    setFieldError(emailInput, emailError, emailMessage);
    setFieldError(passwordInput, passwordError, passwordMessage);

    if (emailMessage) {
      emailInput.focus();
      return;
    }
    if (passwordMessage) {
      passwordInput.focus();
      return;
    }

    const email = emailInput.value.trim();
    const remember = rememberMeInput.checked;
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
      renderSession(session, true);
    }, 550);
  });

  logoutBtn.addEventListener("click", () => {
    removeStorage(STORAGE_KEYS.session);
    const remembered = readStorage(STORAGE_KEYS.rememberedEmail);
    emailInput.value =
      remembered && !validateEmail(remembered) ? remembered.trim() : "";
    rememberMeInput.checked = Boolean(emailInput.value);
    renderLoginView();
  });

  restoreInitialState();
})();
