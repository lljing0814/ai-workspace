# ai-workspace

纯前端静态登录页面示例（无需后端服务）。

## 文件说明

- `index.html`：登录页、验证码区域与模拟登录成功视图结构
- `styles.css`：页面基础视觉样式、响应式布局与交互动效
- `captcha.css`：验证码输入、图片和刷新按钮样式
- `captcha.js`：4 位字母数字验证码的生成、Canvas 绘制、大小写归一化与校验
- `script.js`：登录表单校验、验证码交互、密码显隐切换及本地模拟会话状态
- `tests/captcha.test.cjs`：验证码生成和校验规则的 Node.js 单元测试
- `tests/page-contract.test.cjs`：页面节点、输入约束、本地资源与脚本加载顺序测试

## 验证码交互

- 验证码固定为 4 位字母和数字，每张至少包含一个字母和一个数字。
- 去除 `0/O`、`1/I` 等易混淆字符；输入不区分大小写，允许首尾空格。
- 点击图片或刷新区域可换一张；输入错误后会自动刷新，成功登录前也会更新验证码。
- 本实现仅用于纯前端交互演示，不能替代服务端生成、校验、限次和防暴力破解机制。

## 本地预览

直接用浏览器打开 `index.html`，或在项目根目录启动任意静态文件服务：

```sh
python3 -m http.server 8080
```

然后访问 `http://127.0.0.1:8080/`。

## 运行测试

需要 Node.js 18 或更高版本：

```sh
node --test tests/captcha.test.cjs tests/page-contract.test.cjs
```
