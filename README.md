# ai-workspace

纯前端静态邮箱登录页面示例（无需后端服务）。任意合法邮箱与不少于 6 个字符的密码均可完成本地模拟登录，不会保存密码或发送认证请求。

## 文件说明

- `index.html`：邮箱登录页与模拟登录成功视图结构
- `styles.css`：页面视觉样式、响应式布局与交互动效
- `script.js`：邮箱与密码校验、密码显隐切换、演示账号填充及本地模拟会话状态
- `docs/email-login-prd.md`：已确认的产品需求与验收标准
- `docs/email-login-prototype.html`：可独立预览的交互原型

## 本地状态

- `emailLogin.rememberedEmail`：仅在勾选“记住邮箱”时保存邮箱
- `emailLogin.mockSession`：保存用于刷新恢复的模拟会话，不是真实认证凭证
- 浏览器禁止本地存储时，当次登录与退出仍可使用，但刷新后不会恢复状态

## 本地预览

直接用浏览器打开 `index.html`，或在项目根目录启动任意静态文件服务：

```sh
python3 -m http.server 8080
```

然后访问 `http://127.0.0.1:8080/`。
