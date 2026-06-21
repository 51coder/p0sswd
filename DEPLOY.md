# 部署指南

P0sswd 是纯静态的 web 应用,部署 = 把根目录这几个文件放到任意支持 **https** 的静态托管上：

```
index.html  manifest.json  sw.js
icon.svg  icon-192.png  icon-512.png  apple-touch-icon.png
```

> `windows/` 和 `extension/` 是桌面壳和浏览器扩展的源码，**不需要部署到网站**。

---

## ⚠️ 为什么必须是 https

下面这些功能浏览器只在**安全上下文**（https 或 `http://localhost`）下开放，用普通 `http://` 或 `file://` 打开会失效：

| 功能 | 没有 https 的后果 |
|---|---|
| 安装为 App（PWA / 添加到主屏幕） | 无法安装 |
| Service Worker（离线可用） | 不注册 |
| 生物识别解锁（WebAuthn） | 不可用 |
| 复制密码（Clipboard API） | 可能失败 |

加密本身（AES-GCM）在 http 下也能用，但上面这些体验全没了。**所以请务必用 https 部署。**

> 本地开发用 `http://localhost:8777` 也算安全上下文，功能齐全，适合自测。

---

## 方案一：GitHub Pages（免费，推荐）

仓库已自带 [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml)，推送即自动发布。

1. 在 GitHub 新建一个仓库（如 `p0sswd`）
2. 关联并推送：
   ```bash
   git remote add origin https://github.com/<你的用户名>/p0sswd.git
   git push -u origin main
   ```
3. 仓库 **Settings → Pages → Build and deployment → Source** 选 **GitHub Actions**
4. 等 Actions 跑完，访问：
   ```
   https://<你的用户名>.github.io/p0sswd/
   ```

> 应用用的是**相对路径**，放在 `/p0sswd/` 子路径下也能正常工作（含 Service Worker、manifest）。

---

## 方案二：Cloudflare Pages（免费，速度快）

1. 把代码推到 GitHub（同上）
2. Cloudflare Dashboard → **Workers & Pages → Create → Pages → 连接 Git**
3. 构建设置：
   - **Build command**：留空
   - **Build output directory**：`/`（根目录）
4. 部署后得到 `https://<项目名>.pages.dev`

> 想只发布 web 文件、不带 `windows/ extension/`，可在 Cloudflare 里设输出目录，或先把 7 个文件单独放一个目录上传。

---

## 方案三：Netlify（免费，拖拽即用）

最快的零配置方式：
1. 打开 https://app.netlify.com/drop
2. 把那 **7 个 web 文件**拖进去（不要拖整个仓库）
3. 立即得到 `https://<随机名>.netlify.app`，可在后台改子域名

---

## 方案四：自托管（自己的服务器 / 域名）

任意 web 服务器都行，只要配好 https（用 [Caddy](https://caddyserver.com/) 最省事，自动签证书）：

**Caddyfile**
```
vault.example.com {
    root * /var/www/p0sswd
    file_server
    encode gzip
}
```
把 7 个 web 文件放进 `/var/www/p0sswd`，`caddy run` 即可。

nginx 同理，配置 root 指向文件目录 + Let's Encrypt 证书。

---

## 部署后：各端怎么用

部署得到一个 https 网址后（下面以 `https://你的域名/` 表示）：

- **Web**：直接打开网址即可用。
- **iOS**：Safari 打开 → 分享 → 添加到主屏幕 → 从图标启动（全屏独立 App）。
- **Android**：Chrome 打开 → 菜单 → 安装应用。
- **Windows**：Edge/Chrome 打开 → 地址栏「安装」图标，或菜单 → 安装 P0sswd。
- **浏览器扩展**：在网页版「导出备份」→ 在扩展里导入（见 [extension/README.md](extension/README.md)）。

---

## 关于生物识别与域名（重要）

生物识别（WebAuthn passkey）**绑定到具体域名**（`rp.id` = 当前主机名）：

- 在 `a.github.io` 注册的指纹，换到 `b.pages.dev` **无法使用** —— 这是 WebAuthn 的安全设计。
- 所以：**先定好最终域名再启用生物识别**；换域名后用主密码解锁，再在新域名重新启用即可。
- 主密码永远是兜底，不受域名影响。

---

## 数据与隐私（部署不改变这一点）

- 部署的只是**静态前端**。服务器/托管商**看不到你的任何密码** —— 数据只存在你浏览器的 `localStorage`，且是密文。
- 没有后端、没有账号系统、没有任何网络上报。
- 跨设备同步靠「导出加密备份 → 在另一台导入」，备份文件是密文，云盘存放也安全。

| 验证 | 状态 |
|---|---|
| GitHub Pages 发布工作流（assemble 步骤本地跑通） | ✅ |
| 相对路径，支持子路径部署 | ✅ |
| 完整三端 / PWA 自测 | 见 [TESTING.md](TESTING.md) |
