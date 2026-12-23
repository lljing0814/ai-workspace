(() => {
  const STORAGE_KEYS = {
    rememberedAccount: "ai_workspace_remembered_account",
    session: "ai_workspace_demo_session",
  };
  const CODE_LIFETIME_MS = 5 * 60_000;
  const CODE_RESEND_DELAY_MS = 60_000;

  const loginView = document.getElementById("loginView");
  const successView = document.getElementById("successView");
  const successTitle = document.getElementById("successTitle");
  const loginForm = document.getElementById("loginForm");
  const phoneLoginForm = document.getElementById("phoneLoginForm");
  const accountLoginBtn = document.getElementById("accountLoginBtn");
  const phoneLoginBtn = document.getElementById("phoneLoginBtn");
  const accountLoginHint = document.getElementById("accountLoginHint");
  const phoneLoginHint = document.getElementById("phoneLoginHint");
  const accountInput = document.getElementById("account");
  const passwordInput = document.getElementById("password");
  const phoneInput = document.getElementById("phone");
  const phoneCodeInput = document.getElementById("phoneCode");
  const phoneError = document.getElementById("phoneError");
  const phoneCodeError = document.getElementById("phoneCodeError");
  const phoneCodeStatus = document.getElementById("phoneCodeStatus");
  const sendCodeBtn = document.getElementById("sendCodeBtn");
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

  let phoneChallenge = null;
  let resendAt = 0;
  let resendTimer;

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
    phoneLoginBtn.disabled = isLoading;
    submitBtn.classList.toggle("is-loading", isLoading);
    submitLabel.textContent = isLoading ? "正在模拟登录..." : "登录工作区";
  }

  function selectLoginMethod(usePhone) {
    accountLoginBtn.setAttribute("aria-pressed", String(!usePhone));
    phoneLoginBtn.setAttribute("aria-pressed", String(usePhone));
    loginForm.hidden = usePhone;
    accountLoginHint.hidden = usePhone;
    fillDemoBtn.hidden = usePhone;
    phoneLoginForm.hidden = !usePhone;
    phoneLoginHint.hidden = !usePhone;
    clearAlert();
  }

  function validatePhone(phone) {
    let message = "";
    if (!phone) {
      message = "请输入手机号";
    } else if (!/^1[3-9][0-9]{9}$/.test(phone)) {
      message = "请输入有效的中国大陆 11 位手机号";
    }
    setFieldError(phoneInput, phoneError, message);
    if (message) {
      phoneInput.focus();
    }
    return !message;
  }

  function validatePhoneCode(phone, code) {
    if (!code) return "请输入验证码";
    if (!/^[0-9]{6}$/.test(code)) return "请输入 6 位数字验证码";
    if (!phoneChallenge) return "请先获取验证码";
    if (phoneChallenge.phone !== phone) return "请为当前手机号获取验证码";
    if (Date.now() >= phoneChallenge.expiresAt) return "验证码已过期，请重新获取";
    if (phoneChallenge.code !== code) return "验证码错误，请检查后重试";
    return "";
  }

  function updateResendButton() {
    const seconds = Math.max(0, Math.ceil((resendAt - Date.now()) / 1000));
    sendCodeBtn.disabled = seconds > 0;
    if (seconds > 0) {
      sendCodeBtn.textContent = `${seconds} 秒后重发`;
      return;
    }
    window.clearInterval(resendTimer);
    sendCodeBtn.removeAttribute("aria-label");
    sendCodeBtn.textContent = resendAt ? "重新获取" : "获取验证码";
  }

  function clearPhoneCode() {
    phoneCodeInput.value = "";
    phoneCodeStatus.textContent = "";
    setFieldError(phoneCodeInput, phoneCodeError, "");
  }

  function resetPhoneLogin() {
    phoneChallenge = null;
    resendAt = 0;
    phoneInput.value = "";
    setFieldError(phoneInput, phoneError, "");
    clearPhoneCode();
    updateResendButton();
  }

  function renderSession(session) {
    sessionAccount.textContent = session.account;
    sessionTime.textContent = session.loggedInAt;
    sessionRemember.textContent = session.remember ? "已开启" : "未开启";
    loginView.hidden = true;
    successView.hidden = false;
  }

  function startSession(account, remember) {
    const session = {
      account,
      remember,
      loggedInAt: new Date().toLocaleString("zh-CN", { hour12: false }),
    };
    writeStorage(STORAGE_KEYS.session, JSON.stringify(session));
    renderSession(session);
    successTitle.focus();
  }

  function renderLoginView() {
    successView.hidden = true;
    loginView.hidden = false;
    resetPhoneLogin();
    selectLoginMethod(false);
    passwordInput.value = "";
    setFieldError(accountInput, accountError, "");
    setFieldError(passwordInput, passwordError, "");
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
    showAlert("已填入演示账号与密码，点击「登录工作区」即可体验完整流程。", "info");
    submitBtn.focus();
  });

  forgotBtn.addEventListener("click", () => {
    showAlert(
      "当前为纯前端演示页面，未接入后端鉴权，输入任意有效账号与 6 位以上密码即可登录。",
      "info"
    );
  });

  accountLoginBtn.addEventListener("click", () => selectLoginMethod(false));
  phoneLoginBtn.addEventListener("click", () => selectLoginMethod(true));

  phoneInput.addEventListener("input", () => {
    setFieldError(phoneInput, phoneError, "");
    clearPhoneCode();
  });

  phoneCodeInput.addEventListener("input", () => {
    setFieldError(phoneCodeInput, phoneCodeError, "");
  });

  sendCodeBtn.addEventListener("click", () => {
    const now = Date.now();
    if (now < resendAt) return;

    const phone = phoneInput.value.trim();
    if (!validatePhone(phone)) return;

    // 每次重发都更换演示码。
    const previousCode = phoneChallenge?.code;
    const value = Math.floor(Math.random() * 1_000_000);
    let code = String(value).padStart(6, "0");
    if (code === previousCode) {
      code = String((value + 1) % 1_000_000).padStart(6, "0");
    }
    phoneChallenge = { phone, code, expiresAt: now + CODE_LIFETIME_MS };
    resendAt = now + CODE_RESEND_DELAY_MS;
    clearPhoneCode();
    phoneCodeStatus.textContent = `演示验证码为 ${code}，5 分钟内有效。`;
    window.clearInterval(resendTimer);
    sendCodeBtn.setAttribute("aria-label", "验证码重发冷却中");
    updateResendButton();
    resendTimer = window.setInterval(updateResendButton, 1000);
    phoneCodeInput.focus();
  });

  phoneLoginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const phone = phoneInput.value.trim();
    if (!validatePhone(phone)) return;

    const message = validatePhoneCode(phone, phoneCodeInput.value);
    setFieldError(phoneCodeInput, phoneCodeError, message);
    if (message) {
      phoneCodeInput.focus();
      return;
    }

    resetPhoneLogin();
    startSession(phone, false);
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
    if (submitBtn.disabled) return;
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
      if (remember) {
        writeStorage(STORAGE_KEYS.rememberedAccount, account);
      } else {
        removeStorage(STORAGE_KEYS.rememberedAccount);
      }

      setLoading(false);
      startSession(account, remember);
    }, 550);
  });

  logoutBtn.addEventListener("click", () => {
    removeStorage(STORAGE_KEYS.session);
    const remembered = readStorage(STORAGE_KEYS.rememberedAccount);
    accountInput.value = remembered || "";
    rememberMeInput.checked = Boolean(remembered);
    renderLoginView();
  });

  restoreInitialState();
})();
