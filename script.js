(() => {
  const STORAGE_KEYS = {
    rememberedAccount: "ai_workspace_remembered_account",
    session: "ai_workspace_demo_session",
  };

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
      // 忽略无痕模式或禁用存储时的异常
    }
  }

  function removeStorage(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // 忽略存储访问异常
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
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmed)) {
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

  function setLoading(loading) {
    isLoading = loading;
    submitBtn.disabled = loading;
    submitBtn.classList.toggle("is-loading", loading);
    submitLabel.textContent = loading ? "正在模拟登录..." : "登录工作区";
    loginForm.setAttribute("aria-busy", String(loading));
  }

  function renderSession(session, moveFocus = false) {
    sessionEmail.textContent = session.account;
    sessionTime.textContent = session.loggedInAt;
    sessionRemember.textContent = session.remember ? "已开启" : "未开启";
    passwordInput.value = "";
    setPasswordVisible(false);
    loginView.hidden = true;
    successView.hidden = false;
    if (moveFocus) {
      successTitle.focus();
    }
  }

  function renderLoginView() {
    successView.hidden = true;
    loginView.hidden = false;
    passwordInput.value = "";
    setFieldError(emailInput, emailError, "");
    setFieldError(passwordInput, passwordError, "");
    clearAlert();
    emailInput.focus();
  }

  function restoreRememberedEmail() {
    const saved = readStorage(STORAGE_KEYS.rememberedAccount);
    const email = saved && !validateEmail(saved) ? saved.trim() : "";
    if (saved !== null && !email) {
      removeStorage(STORAGE_KEYS.rememberedAccount);
    }
    emailInput.value = email;
    rememberMeInput.checked = Boolean(email);
  }

  function restoreInitialState() {
    restoreRememberedEmail();
    const rawSession = readStorage(STORAGE_KEYS.session);
    if (rawSession === null) {
      return;
    }

    try {
      const parsed = JSON.parse(rawSession);
      if (
        parsed &&
        typeof parsed.account === "string" &&
        !validateEmail(parsed.account) &&
        typeof parsed.loggedInAt === "string" &&
        parsed.loggedInAt.trim()
      ) {
        renderSession({ ...parsed, account: parsed.account.trim() });
      } else {
        removeStorage(STORAGE_KEYS.session);
      }
    } catch {
      removeStorage(STORAGE_KEYS.session);
    }
  }

  function setPasswordVisible(visible) {
    passwordInput.type = visible ? "text" : "password";
    togglePasswordBtn.setAttribute("aria-pressed", String(visible));
    togglePasswordBtn.setAttribute("aria-label", visible ? "隐藏密码" : "显示密码");
    eyeOpenIcon.classList.toggle("is-hidden", visible);
    eyeClosedIcon.classList.toggle("is-hidden", !visible);
  }

  togglePasswordBtn.addEventListener("click", () => {
    setPasswordVisible(passwordInput.type === "password");
    passwordInput.focus();
  });

  fillDemoBtn.addEventListener("click", () => {
    emailInput.value = "demo@ai-workspace.dev";
    passwordInput.value = "workspace2026";
    rememberMeInput.checked = true;
    setFieldError(emailInput, emailError, "");
    setFieldError(passwordInput, passwordError, "");
    showAlert("已填入演示账号与密码，点击「登录工作区」即可体验完整流程。");
    submitBtn.focus();
  });

  forgotBtn.addEventListener("click", () => {
    showAlert(
      "当前为纯前端演示页面，未接入后端鉴权，输入有效邮箱与 6 位以上密码即可登录。",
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

    const account = emailInput.value.trim();
    const remember = rememberMeInput.checked;

    setLoading(true);

    window.setTimeout(() => {
      if (remember) {
        writeStorage(STORAGE_KEYS.rememberedAccount, account);
      } else {
        removeStorage(STORAGE_KEYS.rememberedAccount);
      }

      const session = {
        account,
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
    restoreRememberedEmail();
    renderLoginView();
  });

  restoreInitialState();
})();
