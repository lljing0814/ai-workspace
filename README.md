# 士兵突击 · 登录页 Demo

一个无后端、无数据库、无外部依赖的黑白风格静态登录页面，用于 UI 与基础表单交互演示。

## 功能

- “士兵突击”品牌展示与黑白灰响应式布局；
- 账号、密码输入及必填校验；
- 密码显示/隐藏；
- 键盘提交、清晰焦点状态与屏幕阅读器提示；
- 合法输入提交后的本地演示反馈；
- 不发送登录请求，不持久化账号或密码，不进行真实身份认证。

## 本地预览

可直接用浏览器打开 `index.html`，也可以在项目根目录启动静态服务器：

```bash
python3 -m http.server 4173
```

然后访问 <http://localhost:4173>。

## 测试与构建

要求 Node.js 18 或更高版本，无需安装第三方依赖。

```bash
# JavaScript 语法检查和单元测试
npm run check

# 仅运行单元测试
npm test

# 生成可部署的 dist/ 静态目录
npm run build
```

构建产物包含 `index.html`、`styles.css` 和 `script.js`，可部署到任意静态网站托管服务。

## 目录结构

```text
.
├── index.html          # 登录页语义化结构
├── styles.css          # 黑白灰及响应式样式
├── script.js           # 表单校验与演示交互
├── scripts/build.js    # 零依赖静态构建脚本
├── tests/login.test.js # Node 内置测试框架单元测试
└── package.json        # 测试与构建命令
```

## 演示边界

任意非空账号和密码均可提交演示。页面不会连接数据库或后端，不会发送账号、密码到任何服务，也不会将密码写入 Cookie、Local Storage 或 Session Storage。登录按钮的反馈仅表示交互演示完成，不代表认证成功。

注册、找回密码、验证码、真实会话和权限控制均不在本 Demo 范围内。
