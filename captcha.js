(() => {
  const CAPTCHA_LENGTH = 4;
  const CAPTCHA_TTL_MS = 5 * 60 * 1000;
  // 排除 0/O、1/I/L 等易混淆字符。
  const DIGITS = "23456789";
  const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const ALPHABET = `${DIGITS}${LETTERS}`;

  function randomIndex(max) {
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      const values = new Uint32Array(1);
      window.crypto.getRandomValues(values);
      return values[0] % max;
    }
    return Math.floor(Math.random() * max);
  }

  function randomChar(source) {
    return source.charAt(randomIndex(source.length));
  }

  function generateCode() {
    const chars = [randomChar(DIGITS), randomChar(LETTERS)];
    while (chars.length < CAPTCHA_LENGTH) {
      chars.push(randomChar(ALPHABET));
    }

    // 随机打乱，避免数字或字母出现在固定位置。
    for (let index = chars.length - 1; index > 0; index -= 1) {
      const target = randomIndex(index + 1);
      [chars[index], chars[target]] = [chars[target], chars[index]];
    }
    return chars.join("");
  }

  function validateFormat(value) {
    const normalized = value.trim();
    if (!normalized) {
      return "请输入图形验证码";
    }
    if (!/^[a-zA-Z0-9]{4}$/.test(normalized)) {
      return "验证码须为 4 位数字和字母的组合";
    }
    return "";
  }

  function drawNoise(context, width, height) {
    const colors = ["#b85a3a", "#1f5c4a", "#82898e"];
    for (let index = 0; index < 5; index += 1) {
      context.beginPath();
      context.moveTo(Math.random() * width, Math.random() * height);
      context.bezierCurveTo(
        Math.random() * width,
        Math.random() * height,
        Math.random() * width,
        Math.random() * height,
        Math.random() * width,
        Math.random() * height
      );
      context.strokeStyle = colors[index % colors.length];
      context.globalAlpha = 0.2;
      context.lineWidth = 1;
      context.stroke();
    }

    for (let index = 0; index < 28; index += 1) {
      context.beginPath();
      context.arc(
        Math.random() * width,
        Math.random() * height,
        Math.random() * 1.2 + 0.3,
        0,
        Math.PI * 2
      );
      context.fillStyle = colors[index % colors.length];
      context.globalAlpha = 0.24;
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function drawCaptcha(canvas, code) {
    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }

    const width = 128;
    const height = 46;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.scale(ratio, ratio);

    context.fillStyle = "#f2ede3";
    context.fillRect(0, 0, width, height);
    drawNoise(context, width, height);

    const colors = ["#171a1c", "#8f452e", "#1f5c4a", "#4d555b"];
    code.split("").forEach((character, index) => {
      context.save();
      const x = 19 + index * 29 + (Math.random() * 4 - 2);
      const y = 30 + (Math.random() * 5 - 2.5);
      context.translate(x, y);
      context.rotate((Math.random() - 0.5) * 0.42);
      context.font = `600 ${25 + Math.floor(Math.random() * 5)}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillStyle = colors[index % colors.length];
      context.fillText(character, 0, 0);
      context.restore();
    });
  }

  function create(canvas) {
    let currentCode = "";
    let expiresAt = 0;

    function refresh() {
      currentCode = generateCode();
      expiresAt = Date.now() + CAPTCHA_TTL_MS;
      drawCaptcha(canvas, currentCode);
    }

    function validate(value) {
      const formatMessage = validateFormat(value);
      if (formatMessage) {
        return formatMessage;
      }
      if (Date.now() > expiresAt) {
        return "验证码已过期，已为你刷新，请重新输入";
      }
      if (value.trim().toUpperCase() !== currentCode) {
        return "验证码不正确，已为你刷新，请重新输入";
      }
      return "";
    }

    refresh();
    return { refresh, validate };
  }

  window.LoginCaptcha = { create, validateFormat };
})();
