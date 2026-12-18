(() => {
  const STORAGE_KEYS = {
    rememberedAccount: "ai_workspace_remembered_account",
    session: "ai_workspace_demo_session",
  };
  const QR_DURATION_SECONDS = 120;
  const QR_CONFIRM_DELAY_MS = 500;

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
  const sessionMethod = document.getElementById("sessionMethod");
  const sessionRemember = document.getElementById("sessionRemember");
  const successDesc = document.getElementById("successDesc");

  const accountTab = document.getElementById("accountTab");
  const qrTab = document.getElementById("qrTab");
  const accountPanel = document.getElementById("accountPanel");
  const qrPanel = document.getElementById("qrPanel");
  const loginTabs = [accountTab, qrTab];
  const qrFrame = document.getElementById("qrFrame");
  const qrOverlay = document.getElementById("qrOverlay");
  const qrOverlayIcon = document.getElementById("qrOverlayIcon");
  const qrOverlayText = document.getElementById("qrOverlayText");
  const qrStatusTitle = document.getElementById("qrStatusTitle");
  const qrStatusDescription = document.getElementById("qrStatusDescription");
  const qrCountdown = document.getElementById("qrCountdown");
  const waitingQrActions = document.getElementById("waitingQrActions");
  const scannedQrActions = document.getElementById("scannedQrActions");
  const expiredQrActions = document.getElementById("expiredQrActions");
  const scanQrBtn = document.getElementById("scanQrBtn");
  const confirmQrBtn = document.getElementById("confirmQrBtn");
  const confirmQrLabel = document.getElementById("confirmQrLabel");
  const rescanQrBtn = document.getElementById("rescanQrBtn");
  const expireScannedQrBtn = document.getElementById("expireScannedQrBtn");

  let activeMethod = "account";
  let currentSessionMethod = "account";
  let qrState = "WAITING";
  let qrRemaining = QR_DURATION_SECONDS;
  let qrDeadline = 0;
  let qrTicker = null;
  let qrConfirmation = null;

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
      // 忽略无痕模式或禁用存储时的异常，不阻塞当前页演示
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

  function clearQrTasks() {
    if (qrTicker !== null) {
      window.clearInterval(qrTicker);
      qrTicker = null;
    }
    if (qrConfirmation !== null) {
      window.clearTimeout(qrConfirmation);
      qrConfirmation = null;
    }
  }

  function renderQrCountdown() {
    qrCountdown.textContent =
      qrState === "EXPIRED" ? "二维码已失效" : `${qrRemaining} 秒后过期`;
  }

  function renderQrState() {
    const isWaiting = qrState === "WAITING";
    const isScanned = qrState === "SCANNED";
    const isConfirming = qrState === "CONFIRMING";
    const isExpired = qrState === "EXPIRED";

    qrPanel.dataset.state = qrState;
    qrFrame.dataset.state = qrState;
    waitingQrActions.hidden = !isWaiting;
    scannedQrActions.hidden = !(isScanned || isConfirming);
    expiredQrActions.hidden = !isExpired;
    qrOverlay.hidden = isWaiting;
    qrCountdown.hidden = isConfirming;

    confirmQrBtn.disabled = isConfirming;
    confirmQrBtn.classList.toggle("is-loading", isConfirming);
    confirmQrLabel.textContent = isConfirming ? "正在确认登录…" : "模拟确认登录";
    rescanQrBtn.disabled = isConfirming;
    expireScannedQrBtn.disabled = isConfirming;

    const stateContent = {
      WAITING: ["等待扫码", "请使用下方按钮模拟手机扫码"],
      SCANNED: ["扫描成功", "请在手机上确认登录（点击按钮模拟）"],
      CONFIRMING: ["正在确认登录…", "正在进行本地模拟，请稍候"],
      EXPIRED: ["二维码已过期", "请刷新二维码后重新体验"],
    }[qrState];

    qrStatusTitle.textContent = stateContent[0];
    qrStatusDescription.textContent = stateContent[1];
    qrOverlayText.textContent = isScanned
      ? "已扫码"
      : isConfirming
        ? "确认中"
        : "二维码已过期";
    qrOverlayIcon.textContent = isScanned ? "✓" : isConfirming ? "…" : "↻";
    renderQrCountdown();
  }

  function expireQr() {
    if (
      activeMethod !== "qr" ||
      (qrState !== "WAITING" && qrState !== "SCANNED")
    ) {
      return;
    }
    clearQrTasks();
    qrRemaining = 0;
    qrState = "EXPIRED";
    renderQrState();
  }

  function tickQr() {
    if (
      activeMethod !== "qr" ||
      (qrState !== "WAITING" && qrState !== "SCANNED")
    ) {
      return;
    }
    qrRemaining = Math.max(0, Math.ceil((qrDeadline - Date.now()) / 1000));
    if (qrRemaining === 0) {
      expireQr();
      return;
    }
    renderQrCountdown();
  }

  function startQrTicker() {
    if (qrTicker !== null) {
      window.clearInterval(qrTicker);
    }
    qrDeadline = Date.now() + qrRemaining * 1000;
    qrTicker = window.setInterval(tickQr, 500);
  }

  function resetQr() {
    clearQrTasks();
    qrState = "WAITING";
    qrRemaining = QR_DURATION_SECONDS;
    renderQrState();
    startQrTicker();
  }

  function setLoginMethod(method, { moveFocus = false, forceReset = false } = {}) {
    if (method !== "account" && method !== "qr") {
      return;
    }

    const changed = activeMethod !== method;
    if (activeMethod === "qr" && method !== "qr") {
      clearQrTasks();
    }
    activeMethod = method;

    const accountActive = method === "account";
    accountTab.setAttribute("aria-selected", String(accountActive));
    qrTab.setAttribute("aria-selected", String(!accountActive));
    accountTab.tabIndex = accountActive ? 0 : -1;
    qrTab.tabIndex = accountActive ? -1 : 0;
    accountPanel.hidden = !accountActive;
    qrPanel.hidden = accountActive;

    if (method === "qr" && (changed || forceReset)) {
      resetQr();
    }
    if (moveFocus) {
      (accountActive ? accountTab : qrTab).focus();
    }
  }

  function renderSession(session) {
    currentSessionMethod = session.loginMethod === "qr" ? "qr" : "account";
    sessionAccount.textContent = session.account;
    sessionTime.textContent = session.loggedInAt;
    sessionMethod.textContent =
      currentSessionMethod === "qr" ? "扫码登录（模拟）" : "账号密码（模拟）";
    sessionRemember.textContent = session.remember ? "已开启" : "未开启";
    successDesc.textContent =
      currentSessionMethod === "qr"
        ? "本次为扫码登录前端模拟，未进行真实身份认证。当前会话仅保存在本地浏览器中。"
        : "欢迎进入 AI Workspace，当前会话仅保存在本地浏览器中。";
    loginView.hidden = true;
    successView.hidden = false;
  }

  function renderLoginView(method = "account") {
    clearQrTasks();
    successView.hidden = true;
    loginView.hidden = false;
    passwordInput.value = "";
    setFieldError(accountInput, accountError, "");
    setFieldError(passwordInput, passwordError, "");
    clearAlert();
    setLoginMethod(method, { forceReset: method === "qr" });
    if (method === "qr") {
      qrTab.focus();
    } else {
      accountInput.focus();
    }
  }

  function restoreInitialState() {
    const remembered = readStorage(STORAGE_KEYS.rememberedAccount);
    if (remembered) {
      accountInput.value = remembered;
      rememberMeInput.checked = true;
    }

    const rawSession = readStorage(STORAGE_KEYS.session);
    if (rawSession) {
      try {
        const parsed = JSON.parse(rawSession);
        if (parsed && parsed.account && parsed.loggedInAt) {
          renderSession(parsed);
          return;
        }
        removeStorage(STORAGE_KEYS.session);
      } catch {
        removeStorage(STORAGE_KEYS.session);
      }
    }
    setLoginMethod("account", { forceReset: true });
  }

  loginTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      setLoginMethod(index === 0 ? "account" : "qr");
    });
    tab.addEventListener("keydown", (event) => {
      let nextIndex = null;
      if (event.key === "ArrowRight") {
        nextIndex = (index + 1) % loginTabs.length;
      } else if (event.key === "ArrowLeft") {
        nextIndex = (index + loginTabs.length - 1) % loginTabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = loginTabs.length - 1;
      }
      if (nextIndex === null) {
        return;
      }
      event.preventDefault();
      setLoginMethod(nextIndex === 0 ? "account" : "qr", { moveFocus: true });
    });
  });

  scanQrBtn.addEventListener("click", () => {
    if (activeMethod !== "qr" || qrState !== "WAITING") {
      return;
    }
    qrState = "SCANNED";
    renderQrState();
  });

  [document.getElementById("expireQrBtn"), expireScannedQrBtn].forEach((button) => {
    button.addEventListener("click", expireQr);
  });

  [
    document.getElementById("resetQrBtn"),
    document.getElementById("refreshQrBtn"),
    rescanQrBtn,
  ].forEach((button) => {
    button.addEventListener("click", () => {
      if (activeMethod !== "qr" || qrState === "CONFIRMING") {
        return;
      }
      resetQr();
    });
  });

  confirmQrBtn.addEventListener("click", () => {
    if (activeMethod !== "qr" || qrState !== "SCANNED") {
      return;
    }
    if (qrTicker !== null) {
      window.clearInterval(qrTicker);
      qrTicker = null;
    }
    qrState = "CONFIRMING";
    renderQrState();
    qrConfirmation = window.setTimeout(() => {
      qrConfirmation = null;
      if (activeMethod !== "qr" || qrState !== "CONFIRMING") {
        return;
      }
      const session = {
        account: "qr-demo@ai-workspace.dev",
        remember: false,
        loggedInAt: new Date().toLocaleString("zh-CN", { hour12: false }),
        loginMethod: "qr",
      };
      writeStorage(STORAGE_KEYS.session, JSON.stringify(session));
      renderSession(session);
    }, QR_CONFIRM_DELAY_MS);
  });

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

      const session = {
        account,
        remember,
        loggedInAt: new Date().toLocaleString("zh-CN", { hour12: false }),
        loginMethod: "account",
      };

      writeStorage(STORAGE_KEYS.session, JSON.stringify(session));
      setLoading(false);
      renderSession(session);
    }, 550);
  });

  logoutBtn.addEventListener("click", () => {
    const method = currentSessionMethod;
    removeStorage(STORAGE_KEYS.session);
    const remembered = readStorage(STORAGE_KEYS.rememberedAccount);
    accountInput.value = remembered || "";
    rememberMeInput.checked = Boolean(remembered);
    renderLoginView(method);
  });

  renderQrState();
  restoreInitialState();
})();
