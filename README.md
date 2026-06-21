# P0sswd

> 零知识、本地优先的密码库。一套 web 代码，五端复用：**Web · iOS · Android · Windows · 浏览器扩展**。无依赖、无服务器、无网络上报。

你的密码在浏览器里用主密码加密，**明文永不离开你的设备**。没有账号系统，没有后端，托管商也看不到你的任何数据。

---

## 快速开始

直接双击 `index.html` 即可用；或本地起一个服务器（功能更全）：

```bash
python3 -m http.server 8777
# 打开 http://localhost:8777
```

想装到手机/桌面或多设备使用，部署到 https 即可 → 见 **[DEPLOY.md](DEPLOY.md)**。

---

## 安全设计

| 项 | 方案 |
|---|---|
| 加密 | **AES-256-GCM**（带认证，篡改会被检测） |
| 密钥模型 | 库用随机 **DEK** 加密；DEK 由「主密码」**或**「生物识别」分别包裹，任一解锁 |
| 密钥派生 | **PBKDF2-SHA256，600,000 次迭代** + 16 字节随机盐（OWASP 推荐） |
| 存储 | 只在 `localStorage` 存**密文**，明文永不落盘 |
| 主密码 | 不保存、不可找回，密钥仅在解锁期间存在于内存 |
| 依赖 | **零第三方库、零 CDN、完全离线**（无供应链风险） |
| 自动锁定 | 闲置 5 分钟自动锁定并清空内存 |
| 剪贴板 | 复制的密码 30 秒后自动清空 |
| 备份 | 导出的是**密文文件**，没有主密码无法解开 |

---

## 功能

- 🗂 分类 + 实时搜索
- 🎲 内置强随机密码生成器（`crypto.getRandomValues`）+ 强度（熵）评估
- 🔐 **两步验证 / TOTP**：存 2FA 密钥，实时显示动态码 + 倒计时（RFC 6238）
- 👆 **生物识别解锁**：Touch ID / Windows Hello / 面容（WebAuthn PRF，免输主密码）
- 🛡 **安全体检**：离线检测弱密码 / 重复密码 / 过期 / 缺 2FA，给出 0–100 评分
- 📦 加密备份的导入 / 导出（也是跨设备同步的方式）
- 📱 响应式，手机 / 桌面通用，深浅色自适应、可安装为 App、离线可用

---

## 五端一套代码

| 端 | 入口 | 状态 |
|---|---|---|
| **Web** | 打开网址 | ✅ 已验证 |
| **iOS / Android** | 浏览器「添加到主屏幕」装成 App | ✅ 已验证 |
| **Windows** | PWA 安装（零配置），或原生安装包 | 见 [windows/](windows/) |
| **浏览器扩展**（自动填充） | Chrome/Edge 加载 | 见 [extension/](extension/) |

> 桌面壳（Tauri）与扩展都复用根目录的同一份 web 应用与**同一套加密格式** —— 在网页版导出的备份，扩展能直接解密。

---

## 文档

| 文档 | 内容 |
|---|---|
| **[DEPLOY.md](DEPLOY.md)** | 部署到 https（GitHub Pages / Cloudflare / Netlify / 自托管）+ 各端安装 |
| **[TESTING.md](TESTING.md)** | 完整自测矩阵与三端验证结果 |
| [windows/README.md](windows/README.md) | Windows 客户端（Tauri）构建 |
| [extension/README.md](extension/README.md) | 浏览器扩展（自动填充）安装与说明 |

---

## 项目结构

```
p0sswd/
├─ index.html              # 应用本体（单文件：UI + 加密逻辑）
├─ manifest.json sw.js     # PWA：可安装 + 离线
├─ icon*.png icon.svg      # 图标
├─ windows/                # Windows 客户端（Tauri 壳 + CI 构建安装包）
├─ extension/              # 浏览器扩展（MV3，自动填充）
├─ .github/workflows/      # Pages 自动部署 + Windows 安装包构建
├─ DEPLOY.md TESTING.md    # 文档
└─ README.md
```

---

## ⚠️ 必读

- **忘记主密码 = 数据永久丢失**。这是真正零知识方案的固有代价 —— 没有后门，无法重置。建库时可填「密码提示」。
- 请定期点「**导出备份**」，把密文文件存到安全的地方（云盘也行，因为它是密文）。
- 生物识别**绑定域名**：先定好最终网址再启用；换域名后用主密码解锁、重新启用即可（详见 [DEPLOY.md](DEPLOY.md)）。

---

## 验证状态

核心算法用 Node（与浏览器同一套 Web Crypto）、功能用真实浏览器逐项实测：加密往返、错误密码拒绝、TOTP 对 RFC 6238 官方向量、v1→v2 无损迁移、无明文泄露、扩展与 app 格式互通等。明细见 [TESTING.md](TESTING.md)。

## License

[MIT](LICENSE)
