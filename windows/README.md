# P0sswd · Windows 客户端

两种获取 Windows 桌面版的方式。

## 方式 A：免安装，直接装成 Windows 应用(零配置,推荐先试)

P0sswd 本身是 PWA,Edge / Chrome 可直接把它装成带开始菜单图标、独立窗口、离线可用的 Windows 应用:

1. 用 Edge 或 Chrome 打开部署好的网址(需 https,见根目录 [TESTING.md](../TESTING.md) 的部署说明)
2. 地址栏右侧点「安装」图标,或菜单 →「安装 P0sswd」
3. 完成,开始菜单里出现 P0sswd

> 这是已验证可用的最快路径,数据与浏览器版一致(本地加密、零知识)。

## 方式 B：原生安装包(.msi / .exe,基于 Tauri)

生成一个真正的原生 Windows 安装包。**因为需要 Rust 工具链且要在 Windows 上编译,无法在 macOS 交叉编译,所以本仓库未附带已编译的 .exe**,用下面两种方式之一构建:

### B1. 用 GitHub Actions 自动构建(最省事)
仓库已带 [.github/workflows/release-windows.yml](../.github/workflows/release-windows.yml):
- 在 GitHub 上手动触发该 workflow,或推送一个 `v1.0.0` 这样的 tag
- 在 windows-latest runner 上自动编译,产物 `.msi` / `.exe` 作为 artifact / Release 草稿下载

### B2. 在本地 Windows 上构建
前置:[Rust](https://rustup.rs)、Node 18+、[Tauri 前置依赖](https://tauri.app/start/prerequisites/)(WebView2 / MSVC build tools)
```powershell
cd windows
npm install
npm run icon      # 从 ../icon-512.png 生成 src-tauri/icons/*(含 .ico)
npm run build     # 产出 src-tauri/target/release/bundle/{msi,nsis}/
```

## 架构说明
- 桌面版只是一个 **Tauri 壳**,内嵌根目录的同一份 web 应用(`index.html` 等)。
- 所有加密/逻辑都在 web 应用里,与浏览器版完全一致 —— **一套代码,五端复用**(Web / iOS / Android / Windows / 浏览器扩展)。
- `sync-assets.js` 在构建前把根目录 7 个静态文件拷进 `windows/dist/`,保证单一数据源。
- 无后端、无网络权限(capabilities 仅 `core:default`)。

## 验证状态
- ✅ `sync-assets.js` 资源同步脚本已在本机用 Node 跑通
- ⚠️ Tauri 原生编译需 Windows/CI 环境,未在本 macOS 机器上编译;请用 B1(CI)或 B2(本地 Windows)产出安装包
