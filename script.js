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
  const rememberMeInput = document.getElementById("rememberMe");
  const accountError = document.getElementById("accountError");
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
  const sessionAccount = document.getElementById("sessionAccount");
  const sessionTime = document.getElementById("sessionTime");
  const sessionRemember = document.getElementById("sessionRemember");

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function updateStorage(key, value) {
    try {
      if (value === null) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, value);
      }
      return true;
    } catch {
      return false;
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

  // 对表单和历史数据使用同一套浏览器邮箱校验，不改变当前输入。
  const emailCheck = document.createElement("input");
  emailCheck.type = "email";

  function validateAccount(value) {
    const email = typeof value === "string" ? value.trim() : "";
    if (!email) return "请输入邮箱";
    emailCheck.value = email;
    const domain = email.slice(email.lastIndexOf("@") + 1);
    if (emailCheck.validity.typeMismatch || /\s/.test(email) || !domain.includes(".")) {
      return "请输入有效的邮箱，例如 name@example.com";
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
    for (const control of loginForm.elements) {
      control.disabled = isLoading;
    }
    fillDemoBtn.disabled = isLoading;
    submitBtn.classList.toggle("is-loading", isLoading);
    submitLabel.textContent = isLoading ? "正在模拟登录…" : "登录工作区";
  }

  function renderSession(session, saved = true) {
    passwordInput.value = "";
    setPasswordVisible(false);
    successView.querySelector(".success-desc").textContent = saved
      ? "当前会话仅保存在本地浏览器中。"
      : "本地存储不可用，无法完整保存登录状态或邮箱。";
    sessionAccount.textContent = session.account;
    sessionTime.textContent = new Date(session.loggedInAt).toLocaleString("zh-CN", { hour12: false });
    sessionRemember.textContent = session.remember ? "已开启" : "未开启";
    loginView.hidden = true;
    successView.hidden = false;
    successView.querySelector("h2").focus();
  }

  function renderLoginView() {
    successView.hidden = true;
    loginView.hidden = false;
    passwordInput.value = "";
    setFieldError(accountInput, accountError, "");
    setFieldError(passwordInput, passwordError, "");
    clearAlert();
    accountInput.focus();
  }

  function restoreEmail() {
    const remembered = readStorage(STORAGE_KEYS.rememberedAccount);
    const email = validateAccount(remembered) ? "" : remembered.trim();
    if (remembered !== null && !email) {
      updateStorage(STORAGE_KEYS.rememberedAccount, null);
    }
    accountInput.value = email;
    rememberMeInput.checked = Boolean(email);
  }

  function restoreInitialState() {
    restoreEmail();
    const rawSession = readStorage(STORAGE_KEYS.session);
    if (rawSession === null) return;

    let session;
    try {
      session = JSON.parse(rawSession);
    } catch {
      updateStorage(STORAGE_KEYS.session, null);
      return;
    }
    if (
      validateAccount(session?.account) ||
      typeof session.loggedInAt !== "string" ||
      !Number.isFinite(Date.parse(session.loggedInAt)) ||
      typeof session.remember !== "boolean"
    ) {
      updateStorage(STORAGE_KEYS.session, null);
      return;
    }
    session.account = session.account.trim();
    renderSession(session);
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
    accountInput.value = "demo@ai-workspace.dev";
    passwordInput.value = "workspace2026";
    rememberMeInput.checked = true;
    setFieldError(accountInput, accountError, "");
    setFieldError(passwordInput, passwordError, "");
    showAlert("已填入演示邮箱与密码，点击「登录工作区」即可体验完整流程。", "info");
    submitBtn.focus();
  });

  forgotBtn.addEventListener("click", () => {
    showAlert(
      "仅本地模拟，输入有效邮箱和任意至少 6 位的演示密码即可登录。",
      "info"
    );
  });

  accountInput.addEventListener("blur", () => {
    setFieldError(accountInput, accountError, validateAccount(accountInput.value));
  });

  passwordInput.addEventListener("blur", () => {
    setFieldError(passwordInput, passwordError, validatePassword(passwordInput.value));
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

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (submitBtn.disabled || loginView.hidden) return;
    clearAlert();

    const accountMsg = validateAccount(accountInput.value);
    const passwordMsg = validatePassword(passwordInput.value);

    setFieldError(accountInput, accountError, accountMsg);
    setFieldError(passwordInput, passwordError, passwordMsg);

    if (accountMsg) {
      accountInput.focus();
      return;
    }
    if (passwordMsg) {
      passwordInput.focus();
      return;
    }

    const account = accountInput.value.trim();
    const remember = rememberMeInput.checked;

    setLoading(true);

    window.setTimeout(() => {
      const emailSaved = updateStorage(STORAGE_KEYS.rememberedAccount, remember ? account : null);
      const session = {
        account,
        remember,
        loggedInAt: new Date().toISOString(),
      };

      const sessionSaved = updateStorage(STORAGE_KEYS.session, JSON.stringify(session));
      setLoading(false);
      renderSession(session, emailSaved && sessionSaved);
    }, 550);
  });

  logoutBtn.addEventListener("click", () => {
    updateStorage(STORAGE_KEYS.session, null);
    restoreEmail();
    renderLoginView();
  });

  restoreInitialState();
})();
