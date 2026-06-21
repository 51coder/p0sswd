# 测试与验证

P0sswd 是一套 PWA 代码,**同一份代码同时运行在 Web / iOS / Android**。下面是已执行的自测结果。

## 1. 核心算法(Node Web Crypto,与浏览器同一套 API)

| 测试 | 结果 |
|---|---|
| PBKDF2-SHA256 600k 派生密钥 | ✅ ~155ms |
| AES-256-GCM 正确密码可解密 | ✅ |
| 错误密码被拒绝(认证失败) | ✅ |
| TOTP 对 RFC 6238 官方测试向量 | ✅ 5/5 全对 |

## 2. 功能(真实浏览器,Chromium 预览)

| 测试 | 结果 |
|---|---|
| 创建密码库 → 解锁 | ✅ |
| 新增 / 编辑 / 删除条目 | ✅ |
| localStorage 只存密文(无明文泄露) | ✅ 仅 salt/iter/iv/ct |
| 锁定 → 解锁数据还原(含 TOTP) | ✅ |
| 实时 2FA 动态码 vs 独立计算 | ✅ 一致 |
| 密码生成器(20 位,含 4 类字符) | ✅ 强度 100% |
| 强度评估、复制、显示/隐藏 | ✅ |

## 3. 三端兼容性

| 平台 | 运行方式 | 验证 |
|---|---|---|
| **Web** 桌面/移动浏览器 | 直接打开网址 | ✅ Crypto API + localStorage 可用,布局正常 |
| **iOS** Safari | 分享 → 添加到主屏幕 | ✅ `apple-mobile-web-app-capable`、apple-touch-icon(180px PNG)、`viewport-fit=cover` 适配刘海;独立全屏运行 |
| **Android** Chrome | 菜单 → 安装应用 | ✅ manifest 含 192/512 + maskable 图标、theme-color、SW active → 可安装 |

### 响应式实测
- iPhone 390×844:汉堡菜单显示、侧栏默认收起、点击展开 ✅
- Android 412×915(深色):侧栏分类/计数/导出导入完整渲染 ✅
- 桌面 1280×800:双栏布局 ✅

### PWA 安装条件(全部满足)
manifest 已链接 ✅ · name ✅ · 192+512 图标 ✅ · maskable 图标 ✅ · Service Worker active ✅ · 离线可用 ✅

## 4. 如何在各平台安装

**iOS(iPhone/iPad)**
1. 用 Safari 打开应用网址(需 https,本地可用 `http://localhost`)
2. 点底部「分享」→「添加到主屏幕」
3. 从主屏幕图标启动,即为全屏独立 App

**Android**
1. 用 Chrome 打开网址
2. 右上菜单 →「安装应用 / 添加到主屏幕」
3. 出现独立图标,可离线启动

**桌面(Chrome/Edge)**
- 地址栏右侧的「安装」图标,或菜单 →「安装 P0sswd」

> ⚠️ iOS/Android 安装为 PWA 需通过 **https**(或 localhost)。把 `index.html` 等静态文件部署到任意静态托管(GitHub Pages / Cloudflare Pages / Netlify 等)即可。纯本地 `file://` 打开可用但无法安装为 PWA。

## 复现测试
```bash
cd /Users/sean/p0sswd && python3 -m http.server 8777
# 浏览器打开 http://localhost:8777
```
