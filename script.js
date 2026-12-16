(() => {
  const STORAGE_KEYS = {
    rememberedAccount: "ai_workspace_remembered_account",
    session: "ai_workspace_demo_session",
  };

  const loginView = document.getElementById("loginView");
  const successView = document.getElementById("successView");
  const loginForm = document.getElementById("loginForm");
  const accountInput = document.getElementById("account");
  const passwordInput = document.getElementById("password");
  const captchaInput = document.getElementById("captcha");
  const rememberMeInput = document.getElementById("rememberMe");
  const accountError = document.getElementById("accountError");
  const passwordError = document.getElementById("passwordError");
  const captchaError = document.getElementById("captchaError");
  const captchaCanvas = document.getElementById("captchaCanvas");
  const captchaRefreshBtn = document.getElementById("captchaRefreshBtn");
  const formAlert = document.getElementById("formAlert");
  const submitBtn = document.getElementById("submitBtn");
  const submitLabel = submitBtn.querySelector(".btn-label");
  const togglePasswordBtn = document.getElementById("togglePasswordBtn");
  const eyeOpenIcon = document.getElementById("eyeOpenIcon");
  const eyeClosedIcon = document.getElementById("eyeClosedIcon");
  const fillDemoBtn = document.getElementById("fillDemoBtn");
  const forgotBtn = document.getElementById("forgotBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const sessionAccount = document.getElementById("sessionAccount");
  const sessionTime = document.getElementById("sessionTime");
  const sessionRemember = document.getElementById("sessionRemember");
  const captcha = window.LoginCaptcha.create(captchaCanvas);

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

  function validateAccount(value) {
    const trimmed = value.trim();
    if (!trimmed) {
      return "请输入账号或邮箱";
    }
    if (trimmed.includes("@")) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(trimmed)) {
        return "请输入有效的邮箱格式，例如 name@example.com";
      }
    } else if (trimmed.length < 2) {
      return "账号长度至少为 2 个字符";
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

  function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.classList.toggle("is-loading", isLoading);
    submitLabel.textContent = isLoading ? "正在模拟登录..." : "登录工作区";
  }

  function renderSession(session) {
    sessionAccount.textContent = session.account;
    sessionTime.textContent = session.loggedInAt;
    sessionRemember.textContent = session.remember ? "已开启" : "未开启";
    loginView.hidden = true;
    successView.hidden = false;
  }

  function renderLoginView() {
    successView.hidden = true;
    loginView.hidden = false;
    passwordInput.value = "";
    captchaInput.value = "";
    setFieldError(accountInput, accountError, "");
    setFieldError(passwordInput, passwordError, "");
    setFieldError(captchaInput, captchaError, "");
    clearAlert();
    accountInput.focus();
  }

  function restoreInitialState() {
    const remembered = readStorage(STORAGE_KEYS.rememberedAccount);
    if (remembered) {
      accountInput.value = remembered;
      rememberMeInput.checked = true;
    }

    const rawSession = readStorage(STORAGE_KEYS.session);
    if (!rawSession) {
      return;
    }

    try {
      const parsed = JSON.parse(rawSession);
      if (parsed && parsed.account && parsed.loggedInAt) {
        renderSession(parsed);
      }
    } catch {
      removeStorage(STORAGE_KEYS.session);
    }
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
    accountInput.value = "demo@ai-workspace.dev";
    passwordInput.value = "workspace2026";
    rememberMeInput.checked = true;
    setFieldError(accountInput, accountError, "");
    setFieldError(passwordInput, passwordError, "");
    showAlert("已填入演示账号与密码，请输入图形验证码后点击「登录工作区」。", "info");
    captchaInput.focus();
  });

  captchaRefreshBtn.addEventListener("click", () => {
    captcha.refresh();
    captchaInput.value = "";
    setFieldError(captchaInput, captchaError, "");
    clearAlert();
    captchaInput.focus();
  });

  forgotBtn.addEventListener("click", () => {
    showAlert(
      "当前为纯前端演示页面，未接入后端鉴权，输入任意有效账号、6 位以上密码及正确验证码即可登录。",
      "info"
    );
  });

  accountInput.addEventListener("blur", () => {
    setFieldError(accountInput, accountError, validateAccount(accountInput.value));
  });

  passwordInput.addEventListener("blur", () => {
    setFieldError(passwordInput, passwordError, validatePassword(passwordInput.value));
  });

  captchaInput.addEventListener("blur", () => {
    setFieldError(
      captchaInput,
      captchaError,
      window.LoginCaptcha.validateFormat(captchaInput.value)
    );
  });

  accountInput.addEventListener("input", () => {
    if (accountError.textContent) {
      setFieldError(accountInput, accountError, validateAccount(accountInput.value));
    }
    clearAlert();
  });

  passwordInput.addEventListener("input", () => {
    if (passwordError.textContent) {
      setFieldError(passwordInput, passwordError, validatePassword(passwordInput.value));
    }
    clearAlert();
  });

  captchaInput.addEventListener("input", () => {
    if (captchaError.textContent) {
      setFieldError(captchaInput, captchaError, "");
    }
    clearAlert();
  });

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearAlert();

    const accountMsg = validateAccount(accountInput.value);
    const passwordMsg = validatePassword(passwordInput.value);
    const captchaMsg = captcha.validate(captchaInput.value);

    setFieldError(accountInput, accountError, accountMsg);
    setFieldError(passwordInput, passwordError, passwordMsg);
    setFieldError(captchaInput, captchaError, captchaMsg);

    // 每次提交后均作废旧验证码，无论校验成功或失败。
    captcha.refresh();
    captchaInput.value = "";

    if (accountMsg) {
      accountInput.focus();
      return;
    }
    if (passwordMsg) {
      passwordInput.focus();
      return;
    }
    if (captchaMsg) {
      captchaInput.focus();
      return;
    }

    const account = accountInput.value.trim();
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
      renderSession(session);
    }, 550);
  });

  logoutBtn.addEventListener("click", () => {
    removeStorage(STORAGE_KEYS.session);
    const remembered = readStorage(STORAGE_KEYS.rememberedAccount);
    accountInput.value = remembered || "";
    rememberMeInput.checked = Boolean(remembered);
    captcha.refresh();
    renderLoginView();
  });

  restoreInitialState();
})();
