# Piko 软件源

独立于 `../piko/` 客户端项目维护的软件源目录，对应 `../piko/docs/replacement-gaps.md` 的 P0 软件源工作。

## 运行时上游规则

全部包的 schema 2 文档在顶层发布 `upstream`，与已审核的 `recipes` 一同通过普通静态目录提供。客户端默认 update 直接发现上游并验证载荷，不需要源维护者在每次发版后追加索引。精确历史版本仍由不可变版本行解析；离线只使用已保存的精确清单，绝不探测网络。

`trust: publisher` 要求上游强摘要或规则规定的有效签名；`trust: https` 是源明确委托规则中的 HTTPS 发布端，客户端计算的内容哈希用于精确缓存与恢复，不冒称发布者摘要或签名。所有可用上游摘要仍须比对，不接受全零摘要或隐式绕过。历史清单的展开字节与哈希不因顶层规则变化而改变。

**当前共 104 个包、200 个历史版本锚点（新增 DeepSeek Harness 命令行版 `dsh` 和桌面版 `dsh-desktop`，见 [DSH 使用说明](guides/dsh.md)；2026-11-20 下架 winfsp、nvidia-app；2026-11-21 新增 warp-terminal、wps-office；2026-11-23 新增 hermes、chromium、pnpm、just、bws；2026-11-24 新增 ghost-downloader、motrix；2026-11-28 新增 unity-hub；2026-12-02 新增 lody、lobehub、aionui；2026-12-03 新增 cockpit-tools；2026-12-04 新增 recordly、openscreen、t3-code；2026-12-08 新增 llama；2026-12-10 ghost-downloader 追加至 4.6.6；2026-12-19 新增 argus、arke；2026-12-26 新增 alma；2026-12-30 新增 paseo），按 7 类目录组织（见 [分类与版本保留](#分类与版本保留)）**。新增 LobeHub 2.3.6 与 AionUi 2.2.2（同为 electron-builder NSIS 内层 7z 展开，上游未签名、`trust: https`；LobeHub 走 GitHub Release，AionUi 因 GitHub 不再附带安装器而改读官方 CDN feed，见 [LobeHub 与 AionUi](#lobehub-与-aionui2026-12-02)）。新增 Lody 0.118.1（electron-builder NSIS 内层 7z 展开，上游未签名、`trust: https`，见 [Lody](#lody2026-12-02)）。新增 Cockpit Tools 1.5.5（Tauri NSIS 安装器的 24 个平铺应用条目按显式映射解包，上游未签名、`trust: https`，见 [Cockpit Tools](#cockpit-tools2026-12-03)）。新增 Recordly 1.4.0 与 OpenScreen 2.4.0（开源录屏与演示视频工具，同为 electron-builder NSIS 内层 7z 展开，上游未签名、`trust: https`；Recordly 另以同 URL 的第二条下载补上 electron-builder 留在 7z 之外的壁纸 mp4，见 [新增录屏工具](#新增录屏工具2026-12-04)）。新增 T3 Code 0.1.13（Ping.gg 的编程代理桌面客户端，electron-builder NSIS 内层 7z 展开；安装器与随包可执行文件均有 T3 Tools Inc 的有效 Authenticode 签名，`trust: publisher`，见 [T3 Code](#t3-code2026-12-04)）。新增 Unity Hub 4.0.2（官方 MSIX 转换壳按文件解包，见 [Unity Hub](#unity-hub2026-11-28)）。新增 Ghost Downloader 与 Motrix 下载工具（见 [新增下载工具](#新增下载工具2026-11-24)）；Ghost Downloader 4.6.6 改收官方便携 ZIP——去掉会随上游发版过期的显式 Inno 映射，需客户端 ≥0.4.40——并保留 4.5.11（见 [Ghost Downloader 4.6.6](#ghost-downloader-4662026-12-10)）。新增 Hermes Agent 源码安装型包与四件 PM 同源工具（见 [Hermes Agent](#hermes-agent-源码安装2026-11-23)）。新增 Pebrel 2.4.0 原生 Windows x64 便携包（见 [新增终端模拟器](#新增终端模拟器2026-11-10)）。此前新增 Claude Code、OpenCode、QQNT、NVIDIA App、Nushell、Lertaro、x64dbg、百度网盘、CloudDrive2、Bun、Steam、Epic 商城、Godot、Blender、WinFsp、RetroArch、ares、mGBA、medusa、shadPS4、VS Code，并将已有 Codex 追加至 0.166.0、FlClash 追加至 0.9.5（见 [新增软件](#新增软件2026-10-31)、[新增逆向与云盘工具](#新增逆向与云盘工具2026-11-04)、[CloudDrive2](#clouddrive22026-11-05)、[Bun](#bun2026-11-05)、[Steam](#steam2026-11-07)、[Epic 商城](#epic-商城2026-11-07)、[Godot](#godot2026-11-07)、[Blender](#blender2026-11-07)、[模拟器与编辑器](#模拟器与编辑器2026-11-08)、[WinFsp](#winfsp2026-11-09)、[Pebrel](#新增终端模拟器2026-11-10)）。此前新增 Pi 1.4.0 原生 Windows x64 包（见 [Pi](#pi-原生-cli)）。原 38 包覆盖已盘点的 33 个 Scoop 迁移目标（排除管理器自身）和 5 个 mise 工具入口；本轮再登记 Orca、Tabbit、钉钉、微信、企业微信、Listary、ToDesk、向日葵共 8 包。新增 8 包均通过隔离安装、默认选择与命令入口校验，主程序版本和 Windows 签名状态检查通过；另验证两款远控软件的配置留存模型。证据见 [桌面软件验证](verification/desktop-apps-20261029.json)。原 19→38 包扩充的 30 项检查见 [历史覆盖记录](verification/coverage-20261029.json)。本页前三阶段的旧数量与待办保留为历史记录，当前范围以第四、第五阶段、Pi 原生 CLI 与新增软件章节为准。

## Android 开发环境

Windows x64 开发可按项目选择 `temurin17`、`temurin21` 或 `temurin25`。三个包都提供 `java`、`javac` 和 `JAVA_HOME`，同一环境只启用一个。`android-studio` 保留自带的 JBR，并提供开始菜单快捷方式。

- `android-cli` 提供 `sdkmanager`、`avdmanager`、`apkanalyzer` 等工具。`sdkmanager` 优先使用显式的 `--sdk_root`，其次读取 `ANDROID_HOME`、`ANDROID_SDK_ROOT`，默认使用 `%LOCALAPPDATA%\Android\Sdk`。请在 Android Studio 中选择相同目录，按项目需要安装 SDK Platform、Build-Tools、模拟器及系统镜像。
- `android-platform-tools` 单独提供 `adb` 和 `fastboot`。`scrcpy` 使用随包文件，不另外注册 `adb`。
- `android-ndk` 固定 Flutter 3.50 要求的 `28.2.13676358`（归档 `android-ndk-r28c-windows.zip`），提供 `ndk-build`。Google 只发布 SHA-1，版本行的 SHA-256 由源维护者按归档大小和 SHA-1 复核后记录；上游 `repository2-3.xml` 已有更新的 NDK 主线，但本包只匹配 `28.2` 线，升级需随 Flutter 的 `ndkVersion` 人工评审。Gradle 只从 SDK 目录读取 NDK，因此需把版本目录链接到 `%ANDROID_HOME%\ndk\28.2.13676358`，且指向版本目录而非 `current`。
- `gradle`、`kotlin`、`bundletool` 需要可用的 Java。已有 Gradle Wrapper 的项目优先运行 `gradlew.bat`。`flutter` 提供 `flutter` 和 `dart`，需要 Git，可用 `flutter doctor` 检查环境。原生项目可搭配已有的 `ninja` 和 `cmake`。

## 目录

- `index.json`：软件、已登记版本与清单路径索引；每个包条目带 `category` 字段。
- `packages/<category>/<name>/package.json`：Windows x64 模板包清单；分类目录（`runtime`／`ai`／`dev`／`editors`／`desktop`／`games`／`system`）与 index 的 `category` 字段强制一致。同包多个版本共用文件，版本表保存逐版本摘要与配方引用。
- 模板源需要新版客户端；原 schema 1 完整清单仍可由新版客户端读取。迁移说明见 [模板包清单](#模板包清单)。
- 新增包用 `node scripts/add.mjs probe <name> <发布页或资产URL> [--category <分类>]` 探测格式并生成草稿，再用 `apply --dry-run`／`--yes` 校验发布（apply 要求草稿或参数提供分类，清单写入 `packages/<category>/<name>/package.json`）；流程见 [新增一个包](automation/README.md#新增一个包)。
- **Burn 捆绑包格式需要 piko 0.4.14 或更新版本**：`clouddrive2@1.1.3.3` 使用 `format: "burn"` 加 `payload`，0.4.13 及更早客户端会以 `Unsupported or missing download format/URL` 拒绝该清单（其余包不受影响）。
- **Bootstrap 源码安装与自更新委托需要配套新版客户端**：`hermes` 使用 `bootstrap.timeoutMinutes`（可声明至 240 分钟的执行预算）、`bootstrap.args` 的 `{version}`／`{upstream}` 插值与 `selfUpdate` 声明；旧客户端会把它们当作未知字段拒绝或以默认 15 分钟预算中断安装。`-ExecutionPolicy Bypass` 仅限当前 bootstrap 进程，不修改持久执行策略。
- [TortoiseSVN 升级与 DLL 占用处理](guides/tortoise-svn.md)：版本化 Shell 配方、旧版本延后清理，以及旧 Scoop 安装的一次性撤销边界。修订 `1.15.0.29830-piko.1` 保留原载荷，后续上游更新自动继承新配方；历史阶段说明中的旧配方行为不适用于此修订。
- [向日葵快捷方式打开安装器的修复](guides/sunlogin.md)：`16.8.0.33445-piko.1` 将快捷方式及 `sunlogin`／`awesun` 命令改为提取后的 `flutter/AweSun.exe`，保留载荷及配置声明，不安装服务或驱动。
- [CloudDrive2 快捷方式打开黑窗口](guides/clouddrive2-shortcut.md)：`1.1.3.3` 改打 WinUI 桌面版（GUI 子系统 `CloudDrive.exe`），只解包捆绑链里的应用 MSI；旧服务版 `1.1.3` 保留。
- [Godot 装完没有快捷方式](guides/godot-shortcut.md)：`4.7.2-piko.1` 补上指向 GUI 主程序（非 `_console.exe`）的开始菜单入口，载荷与命令表不变；含已有安装的收据修复流程。
- [Lertaro 后台服务与数据目录](guides/lertaro-service.md)：当前配方使用真实版本目录和显式管理员脚本，保留 `Data` 备份、迁移与所有权台账；历史 `current` 联接方案已撤销，不能只改成普通 SCM 声明。

原始两份清单复制自客户端的 `examples/source/`：Node 26.12.1、ripgrep 15.2.0。现已增加 Lua 5.5.0、z.lua 1.8.26、Starship 1.27.0、fzf 0.74.5、PSFzf 2.7.12、sudo 0.2020.01.26、Snipaste 2.11.3；已在第六阶段加入 GitHub Actions 上游更新配置；推送并启用仓库权限后运行，正式 HTTPS 托管仍未部署。后续清单在此维护，客户端示例不自动同步。

## 模板包清单

版本表是已审核的历史锚点，而不是每次上游发版的发布前提。可选维护工具可追加经过完整验证的快照；布局或执行配方变化仍需要人工审核独立 recipe。

- 模板文件使用 `schemaVersion: 2`；`index.json` 仍为 schema 1。顶层 `upstream` 描述发现、信任与布局约束；`recipes`／`versions` 保留精确历史安装含义。
- 仅替换声明式下载和路径字段中的 `{version}`，不替换配置正文、Shell／执行脚本及 `{root}`、`{persist}` 等既有占位符。多下载分别保存 SHA-256。
- 迁移逐版本核对完整展开结果及 `manifestHash`，所有历史版本与原清单完全一致；旧包文件由 Git 历史保留。更新仍下载并检查载荷摘要、大小和布局，不能仅替换 URL 就发布。
- **先升级客户端，再刷新或发布此源。** 新客户端兼容旧完整清单；旧客户端不能解析模板包。当前改动未自动替换本机 Piko。
- `npm run compact:check` 预览完整清单转换，`npm run compact` 执行无损合并；已迁移文件再次运行不产生变化。普通自动更新不会再新增同包版本文件。

### 声明式 Windows 服务

新版客户端支持 distribution 的 `services` 数组，供**确实可由包内原生 `.exe` 直接注册**的普通 LocalSystem／own-process 服务使用。每项包含 `name`、`displayName`、包内相对 `binPath`（`.exe`）及 `startType: "auto" | "demand" | "disabled"`；可选 `description`、`args: string[]`、服务依赖 `depends: string[]`、`startAfterInstall` 和 `stopBeforeUninstall`。禁用服务不能声明自动启动；同名（不分大小写）、自身／循环依赖、不安全路径和未知字段均拒绝。

服务指向校验过的真实版本目录，而非 `current` 联接；参数由客户端按 Windows 规则逐项引用，不作为 Shell 脚本。模板只插值 `binPath` 中的版本，`args` 保持字面值，不展开 `{root}`／`{persist}`。系统写操作要求用户手动打开管理员终端，不自动 UAC，也不接管缺少自身收据的同名服务。`piko service list` 和 `piko service <source>/<package>@<version> status|start|stop|restart` 提供生命周期管理；卸载根据收据逆序撤销。

添加服务语义须追加新 recipe 和新版本／修订，不能改写已有发布版本的展开内容与摘要（单人源里按维护者指示的就地修订是已知豁免，见 WinFsp 与 Lertaro 的先例记录）。Lertaro 仍有不可省略的真实数据迁移脚本；WinFsp 仍是厂商 MSI／内核驱动，两者都不伪造 `services` 声明——WinFsp 自 2026-11-19 起改由显式 `admin` 配方管理驱动安装（见 WinFsp 节），具体边界见 Lertaro 指南。


## 分类与版本保留

85 个包按用途分为 7 类，物理目录与索引 `category` 字段一一对应，`check.mjs` 强制两者一致，不允许未分类的平铺路径：

| 分类 | 目录 | 数量 | 包 |
| --- | --- | --- | --- |
| runtime | `packages/runtime/` | 7 | node、go、lua、bun、rustup、uv、pixi |
| ai | `packages/ai/` | 17 | claude-code、opencode、codex、pi、oh-my-pi、orca、hermes、lody、lobehub、aionui、cockpit-tools、t3-code、llama、dsh、dsh-desktop、alma、paseo |
| dev | `packages/dev/` | 24 | git、gh、lazygit、cmake、ninja、xmake、ripgrep、fzf、z.lua、starship、psfzf、sudo、nushell、inno-setup、innounp、ffmpeg、aria2、7zip、llvm、tortoise-svn、x64dbg、pnpm、just、bws |
| editors | `packages/editors/` | 3 | vscode、sublime-text、obsidian |
| desktop | `packages/desktop/` | 29 | warp-terminal、wps-office、tabby、wave-terminal、pebrel、lertaro、beyondcompare-zh-cn、snipaste、localsend、dbgate、dingtalk、wechat、wecom、qqnt、listary、todesk、sunlogin、baidu-netdisk、clouddrive2、flclash、libreoffice、tabbit、chromium、ghost-downloader、motrix、recordly、openscreen、argus、arke |
| games | `packages/games/` | 10 | steam、epic-games-launcher、retroarch、ares、mgba、medusa、shadps4、godot、blender、unity-hub |
| system | `packages/system/` | 2 | firacode-nf、hack-nf-mono |

**版本保留策略（2026-11-10 起）**：每个包保留最近 **8 个版本组**。一个版本组 = 基础版本及其全部 `-piko.N` 修订（同一载荷换入口的修订不与基础版本拆散）；组序按登记顺序（索引 `versions` 的插入顺序，更新器只在末尾追加）。落出窗口的最旧版本组会被裁剪：

- `update.mjs --write` 追加新版本后立即裁剪回 8 组，自动更新不会让源无限增长；`auto-merge` 的期望树校验按同一规则构造，追加与裁剪作为一次已验证变更合并。
- `npm run prune:check` 预览、`npm run prune` 手动执行裁剪（用于策略启用前的存量清理；本轮已裁掉 orca 1.4.243／245／246 与 oh-my-pi 18.13.2／18.14.1，134→129 版）。
- `check.mjs` 强制每包不超过 8 组（超窗报错要求 prune）；`--base` 对比时放行"基线状态下已落出保留窗口"或"因本次追加新组而被挤出窗口"的版本删除，窗口内版本的既有保护（不可删除、不可改写）不变。
- 被裁版本仅从索引与模板版本表移除并清理无引用 recipe；已安装客户端不受影响，但该版本此后无法重新安装，需要旧版本时从 Git 历史找回。

**网络受限载荷**：发现版本但下载失败时只报告 blocked，保留已有索引与历史清单；绝不登记全零摘要或要求用户绕过校验。后续成功下载、验证摘要／签名与布局后，才可生成可选历史快照。已发布历史行没有摘要补全例外。

## Shell 与配置支持（需要新版客户端）

- z.lua、Starship、PSFzf 在清单中提供 `shell.powershell`。客户端安装时不执行，用户在 `use` 后用 `integrate --shell pwsh --dry-run` 预览，再用 `--approve-shell --binding <真实摘要>` 接入 Profile。
- Lua 的 Tools ZIP 已含运行所需 DLL；不叠加会产生同名 DLL 的开发库 ZIP。下载 SHA-256 已重新计算，并与 Scoop 原 SHA-1 逐字节核对。
- z.lua 显式使用受管理 Lua，初始化时检测已有 `z` 避免静默覆盖。Starship 会接管所选 Shell 的提示符，应人工核对原初始化；不自动删除 Scoop／手工 Profile 内容。
- PSFzf 初始化显式导入包内模块，只在导入期间将受管理 fzf 目录置于 PATH 首部，随后还原；保留用户已有同名模块，不静默强行替换。未额外声明用户按键绑定，模块自身行为需纳入初始化审核。
- Snipaste 以持久化配置种子和 `configTemplates` 重定向配置，`history` 仍为目录；已验证包解压和布局，GUI 保存配置与重启升级行为尚未验收。
- sudo 使用 PowerShell 脚本入口，不在安装时执行，不改变执行策略。该版本实际提权／UAC 交互尚未验收。
- 隔离根目录的编译 CLI 已验证 Lua／z.lua、Starship、PSFzf 在 PowerShell 5.1／7 中初始化，`z` 实际改变当前目录，PSFzf 使用 Piko fzf。未接管本机 Scoop 或日常 Profile。
- LocalSend 的文件硬链接保存行为未验收，尚未发布清单；字体与系统集成仍属后续阶段。

## 安装载荷扩展（第二阶段）

已增加 7-Zip 26.05、LLVM 23.1.4、Beyond Compare 中文版 5.2.6.32774、Obsidian 1.14.5、Tabby 1.0.238 清单；总计 14 个软件。参考本机 Scoop 布局，但不执行其安装脚本。

- `7zip`／`llvm` 用 `msi` 只解包：lessmsi 仅查询数据库表，CAB 由固定完整 7-Zip 经标准输出提取；不调用 msiexec、安装动作或注册表。
- Beyond Compare 用确切 `files` 映射选 x64 `,2` 副本；未选文件不安装，未执行任何补丁／授权工具、Shell 扩展或 GUI。抽取成功不代替合法许可证与便携运行验收。
- Obsidian／Tabby 用 `nsis` + `nested` 选择 `$PLUGINSDIR/app-64.7z`，不执行外层 EXE，不复制用户 APPDATA／vault／登录状态。Tabby 的 `data` 目录单独持久化。
- LLVM 使用 1 GiB 下载／4 GiB 展开配额（默认仍为 512 MiB／2 GiB）；只有少量主要命令公开，`LIBCLANG_PATH`／`LLVM_LIB_DIR` 仅注入受管理程序，不注册全局环境，不自动安装 MSVC／SDK。
- 隔离实际安装已完成。7-Zip 原生命令、clang 版本输出通过；关键载荷文件摘要与同版原安装一致。GUI 使用、文件关联、快捷方式、TortoiseSVN Shell 扩展、后续配置迁移仍未验收。
- 外部 CAB／MSI 安装动作、任意 NSIS、自解压安装器执行、字体／服务／驱动等不在这次扩展中。

当前脚本与文件持久化使用 state schema >=5；桌面／引导／管理员集成使用 schema 6，不要用旧 EXE 打开升级后的状态。正式字段说明、权限风险及撤销命令见客户端 README。

## 桌面、字体和引导（第三阶段）

- 新增 `firacode-nf`、`hack-nf-mono`、`rustup`、`flclash`、`tortoise-svn`，共 19 个包。字体名单精确列出，与下载 ZIP 摘要核对；rustup 默认只引导管理器，不安装工具链或接管原 CARGO_HOME。
- 7zip／Snipaste／Obsidian／Tabby／Beyond Compare／FlClash／TortoiseSVN 提供当前用户快捷方式声明；LLVM 提供显式用户环境和 PATH；7zip 提供独立右键命令，Obsidian 提供 `.md` Open With，不强抢默认应用。
- 安装不执行外部集成。`integrate --desktop --dry-run` 预览后用 `--yes --binding` 应用；`bootstrap` 用独立 `--approve-exec`，`system` 用独立 `--approve-admin` 且必须自行提升终端。不降低执行策略，不自动装驱动／重启系统。
- 真实字体的复制、专用 HKCU 测试注册和临时 GDI 加载／卸载通过；真实 rustup 在临时根目录引导及 shim 版本运行通过；TortoiseSVN 本体解包和 svn 命令通过。
- FlClash 服务与 TortoiseSVN COM／overlay 提供源侧拥有记录、冲突拒绝与撤销配方。未在宿主执行提升权限步骤，尚不能视为实际服务／Shell 扩展／TUN 工作流已验收。
- 配方不接管本机 Scoop 的同名服务或注册值，需先由原安装方撤销。LocalSend 保存行为、Snipaste GUI 保存、sudo UAC、其他本机安装软件及 Appx 完整迁移仍待独立验收。

## 本机清单补齐（第四阶段）

新增版本按本机当前使用版本固定，不把 `latest` 解释成自动发现上游新版：

| 分类                 | 新增包与版本                                                                     |
| -------------------- | -------------------------------------------------------------------------------- |
| 开发／构建           | git 2.56.0.4、gh 2.103.3、lazygit 0.66.2、cmake 4.4.5、ninja 1.13.2、xmake 3.1.2 |
| 下载／媒体／安装工具 | aria2 1.37.0-1、ffmpeg 9.0.2、inno-setup 7.1.0、innounp 2.71.2                   |
| 桌面软件             | dbgate 7.3.2、localsend 1.18.2、sublime-text 4-4215、wave-terminal 0.14.5        |
| 运行时／CLI          | go 1.27.3、uv 0.13.5、pixi 0.83.0、oh-my-pi 18.13.2、codex 0.164.0               |

- 使用官方发布资源和 SHA-256。GitHub 提供摘要时逐项比对，其他分发重新从官方 HTTPS 下载核对。lazygit 使用发布页的确切小写 windows 文件名；LocalSend 同版本资源与旧本机缓存不同，采用当前官方摘要重新下载，不沿用旧缓存。
- PortableGit 直接解出完整载荷，不执行自解压 EXE 或 post-install.bat；Git 配置仍按上游原生用户位置保存，不复制旧 Scoop 版本目录。gh／lazygit 声明对受管理 Git 默认命令的依赖。
- LocalSend 使用 settings.json 硬链接持久化。上游 v1.18.2 的写入实现为原文件写入；本轮验证了同类写入的文件身份、卸载／重装保留。应用若改为原子替换，客户端仍检测分叉并拒绝破坏性操作。**本轮没有启动 GUI，实际设置页面保存仍需验收。**
- Sublime Text 持久化 Data；uv 的缓存、Python 与工具目录、pixi 的 home 保存在各自 persist。不自动迁移旧用户数据、环境或凭据。DbGate／Wave 沿用其原生用户配置路径，Piko 不拥有这些外部数据。
- xmake 提供 xmake 和保留退出码的 xrepo PowerShell 子进程入口；需要改变当前 Shell 的 xrepo env shell／quit 仍须上游当前会话 hook，子进程入口对此明确拒绝。
- codex 使用官方完整 Windows 原生包，保留 bin、codex-resources、codex-path 等完整布局；不是只复制一个 EXE。它对应本机原 npm:@openai/codex 的 CLI，可选择原生安装或 npm 安装，但同名命令不能同时归属两个包。未登录、未调用模型、未安装管理员 sandbox 服务。
- 普通安装不选默认；用户桌面环境、快捷方式和右键菜单仍需单独 integrate 预览／确认，不从 Scoop 清单执行安装脚本。
- 隔离验证包含 Git init/status、CMake＋Ninja 自定义目标、Go 编译运行、FFmpeg 生成音频、Codex 版本／帮助和 LocalSend 数据保留。GUI／真实管理员服务与数据迁移不据此视为完成。

验证使用本轮新版客户端。为大型 solid 归档复用有界 stdout 批处理，保留路径、类型、配额和精确输出长度校验；旧版逐文件解压 PortableGit 很慢，建议先更新客户端。第六阶段已补齐独立的上游更新流水线配置，正式 HTTPS 托管仍需单独部署。

## 额外桌面软件（第五阶段）

| 包名     | 清单版本        | 命令／入口                                             |
| -------- | --------------- | ------------------------------------------------------ |
| orca     | 1.4.243         | `orca` 指向官方原生 CLI；`orca-gui` 和快捷方式启动 GUI |
| tabbit   | 1.19.25.0       | `tabbit`                                               |
| dingtalk | 8.2.5.260113006 | `dingtalk`                                             |
| wechat   | 4.2.0.9         | `wechat`、`weixin`                                     |
| wecom    | 5.0.13.6005     | `wecom`、`wxwork`                                      |
| listary  | 6.3.5.94        | `listary`                                              |
| todesk   | 4.9.8.0         | `todesk`                                               |
| sunlogin | 16.8.0.33445-piko.1 | `sunlogin`、`awesun`（`flutter/AweSun.exe`）         |

- 全部使用官方分发站点或官方发布仓库的载荷，并固定 SHA-256。Orca 对照发布资源的官方 SHA-256；向日葵另比对官方 API 的 MD5，最终仍以 SHA-256 作为 Piko 校验值。其他载荷由官方 HTTPS 获取并独立计算摘要；提取后的 8 款主程序均检查 Windows 签名状态为 Valid。
- 优先匹配实际程序版本，不能只信卸载注册表：Listary 真实版本为完整四段版本，钉钉原注册表版本落后于其实际程序。微信、向日葵旧版官方载荷无法可靠获取，本次固定可核验的官方新版；添加清单不会升级既有安装。
- Orca 仅提取明确的 NSIS 内层包，保留完整资源布局；CLI 使用 `resources/bin/orca.exe`，避免误把 GUI 当 CLI。Tabbit 依次选择 `updater.7z`、精确 GUID 路径的 `mini_installer.exe`、`chrome.7z`，最终只发布 `Chrome-bin` 应用布局，不执行更新器或安装器。
- 钉钉使用官方完整 updater ZIP 的程序载荷，不运行 updater、提权助手或安装动作。企业微信以 NSIS `files` 精确声明程序文件，排除安装插件和卸载器；微信只提取明确的 `install.7z`。不自动注册应用协议、微盘驱动或其他系统集成。
- Listary 使用 Inno 只解包。ToDesk 只选择 `app64.7z`。向日葵以 `pe` 精确提取 `.rsrc/2052/SUN_SKIN/111` 中的 ZIP 资源。原清单误将外层 `AweSun.exe` 安装器作为入口；修订 `16.8.0.33445-piko.1` 将快捷方式及两条命令改为 `flutter/AweSun.exe`，外层文件仅保留为原始载荷／辅助程序，不自动执行其安装／服务逻辑。历史载荷／签名检查不代表启动入口正确。
- ToDesk／向日葵的 `config.ini` 使用硬链接持久化，日志与声明的数据目录独立保留。已验证模拟原位写入、文件身份及卸载／重装保留；真实 GUI 保存、原子替换行为、设备身份迁移和跨版本兼容仍未认证，分叉时客户端继续拒绝破坏性操作。其他程序沿用原生用户数据位置，不自动复制聊天记录、浏览器资料、账户或凭据。
- 所有快捷方式仍需单独 `integrate --desktop` 预览与确认；不改默认浏览器，不创建远控服务、无人值守、启动项、虚拟屏／音频／USB 驱动。本轮没有启动 GUI 或接管现有服务，后续真实业务与系统集成验收须分别进行。
- 需要本轮新版客户端，尤其是企业微信的显式 NSIS 文件映射、Tabbit 的大中间层和向日葵的 PE 资源选择。中间层最多 2 GiB 且计入共享预算，最终应用文件仍限 512 MiB；源清单使用有上限的 4 GiB 展开预算。
- 初次在活动工作区内验证 Orca 时遇到 Windows EPERM 目录发布错误，未视为通过；保留失败现场后，在独立临时根完成全部验证。验证脚本只为元数据读取显式导入 Windows PowerShell 自身的 Security 模块，没有修改宿主模块配置，也没有管理或安装 PowerShell。

客户端最终全量回归 **165 项测试、1,660 次断言、0 失败**，类型、构建、格式、示例源及本源 46 包校验通过；构建与清单摘要记录在 `../piko/docs/verification/desktop-apps-20261029.json`。

PowerShell 7 不在本轮管理范围；WPS Office、安妮Office、Perplexity 未加入。上游版本发现已由下节的独立源流水线配置覆盖；应用自更新器和跨版本数据迁移未据此认证。

## Pi 原生 CLI

- 新增 `pi` **1.4.0**，来自官方 `earendil-works/pi` 的 `pi-windows-x64.zip`；SHA-256 与发布资源摘要及 `SHA256SUMS` 核对。完整保留主题、WASM、Windows 原生辅助模块、文档与示例，不只复制 `pi.exe`。
- 使用独立原生发行包，无需 Node/npm，不执行官方安装脚本。`pi` 与 `oh-my-pi`（`omp`）是不同包；若已有 npm 安装提供 `pi` 命令，须先显式处理命令归属，不静默覆盖。
- 配置、凭据、会话和扩展沿用 Pi 原生用户目录 `~/.pi/agent/`；不复制、迁移或接管现有数据，不在清单中强制改写该目录。Windows Bash 工具需要 Git Bash 或自行配置 `shellPath`，本包不修改 PATH、PowerShell Profile 或用户 Shell 配置。
- 自动更新仅匹配官方稳定版的 Windows x64 ZIP，并检查主题、WASM 和原生模块等必要资源。通过 Piko 管理版本，不运行官方安装器或自更新流程。
- 隔离验证通过官方双重摘要、211 个文件的布局校验、Piko 安装后不选默认、`use @latest`、原生及 shim 的版本／帮助输出。未启动交互会话、登录或调用模型；既有外部 Pi 启动器保持不变。证据见 [Pi 验证记录](verification/pi-20261031.json)。

已有 `main` 源时：

```sh
piko source refresh main
piko install main/pi@1.4.0
piko use main/pi@latest
piko which pi
pi --version
```

若已有独立安装的 Pi，先用 `Get-Command -All pi` 检查 PATH 遮蔽；`piko which pi` 显示受管理入口，不代表当前 Shell 已优先使用该入口。本清单不删除旧启动器、不自动调整宿主 PATH。

## 新增软件（2026-10-31）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `claude-code` | 2.1.316 | `claude`，官方 Windows 原生单文件，无需 npm |
| `opencode` | 1.19.5 | `opencode`，官方 x64 baseline ZIP，避免强制 AVX2 |
| `codex` | 0.166.0 | `codex`，保留完整原生包与旧版 0.164.0 |
| `qqnt` | 9.9.36.53644 | `qq`、`qqnt`，仅提取 PE 中明确的应用 7z 载荷 |
| `nvidia-app` | 11.0.9.565 | **仅 `nvidia-app-setup` 官方安装器入口，非便携应用** |
| `nushell` | 0.116.1 | `nu`，保留官方插件与 less，但不抢占 `less` 命令 |
| `lertaro` | 5.12.2 | `lertaro`、`lff`，官方便携 ZIP，持久化 `Data` |

- 已从官方渠道实际下载七个载荷并计算 SHA-256；Claude Code 对照官方版本清单，GitHub 发布包对照官方资源摘要，QQNT／NVIDIA 安装器校验 Windows Authenticode 为 `Valid`。布局检查覆盖所有命令、快捷方式及必要资源。七项隔离安装、命令选择及入口解析通过，四款 CLI 的原生和 shim 版本输出通过；Lertaro 的持久化目录在卸载／重装后保留测试数据。源检查、历史清单保护、106 项回归测试通过；证据见 [新增软件验证](verification/software-additions-20261031.json)。尚未据此认证 GUI、模型登录、服务／驱动安装或真实用户数据迁移。
- Claude Code 设置进程环境 `DISABLE_UPDATES=1`，OpenCode 设置 `OPENCODE_DISABLE_AUTOUPDATE=1`，由 Piko 管理版本；不改写已有配置、会话或凭据。Claude Code 的 Bash 功能仍需 Git Bash，不自动更改宿主 PATH／Profile。
- QQNT 已追加 **9.9.36.53644**，保留 9.9.33.52230。**先升级 Piko 至 0.4.1**：客户端和源更新器在下载前调用官网免登录 `GetSign`，签名仅留内存，清单／状态仍保存固定无签名资源身份和 SHA-256；支持内置及 aria2 分段，不采用第三方中转。空缓存真实安装、摘要、完整资源布局与命令解析通过，未启动 GUI、注册扩展／服务或迁移账户数据。见 [实现与升级顺序](guides/qqnt.md)、[原生安装证据](verification/qqnt-native-install-20261102.json)。
- NVIDIA App（**2026-11-20 下架**）：官方安装器实为 7z SFX，解出的完整载荷中 `NVIDIA App.exe` 在安装上下文之外确定性崩溃（ucrtbase 0xc0000409，实测两次同偏移），便携模型不可行；静默卸载参数亦无官方证据，遂整体下架（维护者决定）。原模型只下载、校验、保存官方完整安装器；`piko install` 不安装系统应用，`nvidia-app-setup` 仅在用户主动调用时打开安装向导。没有 `nvidia-app` 伪便携入口、自动 UAC、管理员配方、服务／驱动／启动项操作；Piko 卸载此包也不会撤销用户另行完成的 NVIDIA 系统安装。
- Lertaro 需要外部 **x64 .NET 10 Desktop Runtime**，本包不自动安装运行库，也不运行随包安装脚本。`Data` 在首次启动前由 Piko 持久化创建，避免便携程序自动沿用既有系统安装的数据。**上游 GUI 首次启动可能请求 UAC、注册或重装 `Lertaro.Service`；便携不等于无系统副作用。** `5.13.1-piko.1` 起提供显式的 `piko system lertaro` 集成：把服务注册锚定到 `current` 目录联接，而不是会被回收的版本目录；不预览审批就不会执行，也不接管指向本包之外的服务，见 [Lertaro 后台服务](guides/lertaro-service.md)。真实 GUI 保存与跨版本数据迁移仍未验收。
- Nushell 不改默认登录 Shell、不注入 Profile、不自动注册插件；配置仍使用上游原生用户位置。新版客户端可能在安装时自动登记 QQ／Lertaro 的 Start Menu 入口；旧版客户端或额外桌面集成须按 `integrate --desktop` 预览确认。安装不自动选择默认 CLI 命令。

## 新增逆向与云盘工具（2026-11-04）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `x64dbg` | 2026.05.27 | `x64dbg`、`x32dbg`，官方 GitHub 快照 ZIP，保留 release 完整布局与 pluginsdk |
| `baidu-netdisk` | 8.9.7.101 | `baidunetdisk`，官方 issuepcdn 完整 NSIS 安装器只解包 |

- x64dbg 的 SHA-256 与 GitHub 发布资源官方 digest 一致；ZIP 全量解出，不执行任何安装动作。配置为各调试器 exe 同目录的 `release/x64/x64dbg.ini`／`release/x32/x32dbg.ini`（上游确认便携模型），以硬链接持久化；快捷方式等桌面集成仍需单独 `integrate --desktop` 预览确认。
- 百度网盘安装器校验 Windows Authenticode 为 `Valid`（PE FileVersion 8.9.7.101），SHA-256 与独立 Scoop bucket 发布值逐字节一致。按 NSIS 显式 `files` 映射解出 972 个程序文件（含 UTF-8 中文资源名），仅排除 `$PLUGINSDIR` 与 `uninst.exe`；不执行安装器，不注册 `BaiduNetdiskService`／壳扩展／Appx 组件，安装目录 `users` 目录硬链接持久化，其余配置沿用原生用户目录，不迁移既有账户或下载数据。
- 自动更新：x64dbg 匹配官方 stable 快照 ZIP 资产；百度网盘以官网 `pan.baidu.com/disk/cmsdata?do=client` 的 `guanjia.url` 为版本来源，载荷固定 `issuepcdn` 官方直链并重新校验签名与布局。未来版本载荷增删由 `layout: "baidu"` 重建显式映射（wecom 同款机制），布局校验失败只保留旧版。
- 两包均通过 `checkLayout` 隔离校验（220／972 个文件、0 个未知大小），自动发现规则实测命中当前版本；`npm run check` 与 116 项测试通过。未启动 GUI、未登录、未触发网盘服务或驱动安装，真实 GUI 运行与数据迁移不据此视为验收。

## WinFsp（2026-11-09，2026-11-19 修订，**2026-11-20 下架**）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `winfsp` | 2.1.25156 | 无命令入口；`piko system winfsp --approve-admin` 在管理员终端安装官方 MSI 驱动 |

- 版本与载荷取自 <https://winfsp.dev/rel/> 上的 **WinFsp Installer** 按钮（`winfsp-2.1.25156.msi`，2,191,360 字节）。SHA-256 `073a70e0…db9f7a` 与 GitHub release 官方资产 digest 逐字节一致；Authenticode 为 `Valid`（`CN=NAVIMATICS LLC`，DigiCert Global G3 Code Signing ECC）。MSI `ProductVersion` 就是 `2.1.25156`。
- **不解包、不做便携安装。** WinFsp 是内核态文件系统驱动加 `WinFsp.Launcher` 服务，解出 MSI 里的文件并不会让驱动可用；所以清单用 `format: "file"` 原样保存 `winfsp.msi`，安装动作与系统改动全部留给官方安装器。
- **2026-11-19 修订（按维护者指示就地改写已发布的 `2.1.25156` 配方；单人源，无 `-piko.N` 修订版）：** 原先的 `winfsp-setup` 交互安装入口删除——它会把驱动装进系统却不留任何 Piko 收据，卸载无从知晓。取而代之的是一等 `admin` 配方（`required: true`）：`piko-admin.ps1` 在用户**手动打开的管理员终端**里以 `msiexec /i /qn /norestart` 静默执行保存的官方 MSI，`msiexec /x` 同理卸载；Piko 自身仍不弹 UAC、不自动提权。卸载时客户端按收据自动执行已批准的 `admin.remove`，驱动与 `WinFsp.Launcher` 一并移除。
- `piko-admin.ps1` 的期望版本读自 MSI 自身的 `ProductVersion`（Windows Installer COM），脚本不内嵌版本号，未来上游新构建可自动继承配方。已注册的 WinFsp 版本与保存的 MSI 不一致时拒绝安装或卸载，绝不收养外部驱动；安装后校验注册表卸载项、`Services\WinFsp` 驱动键与 `WinFsp.Launcher` 服务，卸载后反向校验三者确已消失。
- 就地修订的代价是 `check.mjs --base` 的追加式基线会拒绝本次改动，属已知豁免（同 Lertaro `5.13.1.1` 先例）；`check.mjs`（无基线）与全部回归测试仍必须通过。
- 自动更新从 `winfsp.dev/rel/` 的下载按钮匹配 `winfsp-<build>.msi`：tag 用的是系列号（`v2.1`），资产名与 MSI 版本用的是构建号（`2.1.25156`），两者必须分开重建，否则下一次构建会拼出错误的下载地址。页面上同时出现的 `nfs-win` 与 `sshfs-win` 是两个独立项目，不属于本包。新配方不含版本字面量，`update.mjs` 的 `nextManifest` 推导无人工审查项。
- 一等 `services` 只表达普通包内原生可执行文件的 SCM 注册，不能替代 MSI 的内核驱动部署与厂商安装动作；本包不添加伪服务声明。
- 验证：`checkLayout` 隔离校验 1 个文件、2,191,360 字节、签名 `Valid`（2026-11-09）；`node scripts/check.mjs` 与 `node scripts/update.mjs --check --packages winfsp` 返回 `current`（2026-11-19）。真实管理员安装于 2026-11-19 在维护者本机实测（`msiexec /i` 静默安装、`WinFsp.Launcher` RUNNING、FSD 实例键 `WinFsp+<stamp>`、收据 completed；卸载仅预览未执行），证据与失败-协调全程见 [WinFsp 验证记录](verification/winfsp-20261119.json)。

## CloudDrive2（2026-11-05，2026-11-08 修订）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `clouddrive2` | 1.1.3.3 | `clouddrive`，官网签名的 WinUI 桌面版 Burn 捆绑包只解包应用 MSI |

- **1.1.3.3 起改为桌面版应用。** 原 `1.1.3` 打的是官网同一页面上的「核心服务」安装包 `CloudDrive2Setup-X64-1.1.3.exe`，它的 `clouddrive.exe` 是控制台程序（PE `Subsystem=3`），要靠终端启动、只提供 WebUI，快捷方式双击会开一个黑窗口，这就是报告的问题。现在打的 `app-v1.1.3-24` 频道里的 `CloudDrive2-1.1.3-3-windows-x64.exe` 是 WinUI 桌面客户端，`CloudDrive.exe` 为 GUI 子系统（`Subsystem=2`），双击即出窗口。
- 载荷是 WiX Burn 捆绑包（180,618,616 字节，SHA-256 `5be3f546…a776db`，与 GitHub 官方 release digest 逐字节一致）。捆绑链里既有 WinFsp 驱动 MSI 又有应用 MSI；清单用 `payload: "CloudDriveApp"` 只选应用 MSI，再用 `stripPrefix: "PFiles64/CloudDrive"` 剥掉 MSI 的安装前缀，显式 `files` 映射出 **752 个文件**（`CloudDrive.exe`、`cloudapi.dll`、`wwwroot` 等，排除两个 `.pdb`）。**不安装 WinFsp 驱动、不写 `Program Files`、不注册服务**。
- `desktop.shortcuts` 指向 `CloudDrive.exe`（GUI），`bin.clouddrive` 同样指向它；`1.1.3` 的 `piko-service.ps1` 管理员服务脚本、`shawl.exe` 与 WebUI 载荷随该产品一并退出新版本，旧版本行原样保留可精确安装。
- 状态位置沿用官方原生路径：`%LOCALAPPDATA%\CloudDrive.WinUI`（sqlite、`config.toml`、日志）与 `%USERPROFILE%\Waytech\CloudDrive2`（服务端共享数据），清单**不声明** `persist`／`configTemplates`，Piko 不拥有、不迁移这份外部数据。
- 自动更新的版本来源仍是官网 `download.html`，但改为匹配桌面版频道：一条正则同时抓 `app-v<app>-<build>` 的 tag 与 `CloudDrive2-<app>-<build>-windows-x64.exe` 的资产名，`versionTemplate: "{assetver}.{appbuild}"` 把两者合成 `1.1.3.3`——只用资产名会漏掉同一 `1.1.3-3` 资产的不同 bundle build。URL 模板同时重建 tag 与文件名，`required: ["CloudDrive.exe"]` 与签名校验仍把住入口。
- 验证：`checkLayout` 用同版本官方载荷隔离校验（752 个文件、526,032,129 字节、0 个未知大小、Authenticode 为 `Valid`，PE `FileVersion 1.1.3.3`）；`node scripts/update.mjs --check --packages clouddrive2` 返回 `current`。隔离 Piko 安装后从生成的 `Piko Apps\CloudDrive2.lnk` 启动，进程路径为版本目录下的 `CloudDrive.exe`，窗口标题 `CloudDrive`、显示登录页，无控制台窗口。旧 `1.1.3` 服务的 WebUI 行为、WinFsp 挂载、登录与真实数据迁移**未验收**；证据见 [CloudDrive2 验证记录](verification/clouddrive2-20261108.json) 与 [快捷方式修订说明](guides/clouddrive2-shortcut.md)。

## Bun（2026-11-05）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `bun` | 1.4.4 | `bun`，官方 `oven-sh/bun` 的 `bun-windows-x64.zip` 单文件发行包 |

- 载荷为 `bun-v1.4.4` 的 `bun-windows-x64.zip`，SHA-256 与 GitHub 发布资源官方 digest 逐字节一致；解出单个 `bun.exe`（115,281,496 字节，Authenticode `Valid`，PE `FileVersion 1.4.4.0`），`stripPrefix bun-windows-x64`，不执行任何安装脚本。另有 `-baseline` 变体（无 AVX2 CPU 用）未登记，需要时另建独立配方。
- **只提供 `bun` 命令，不提供 `bunx`**：bun 依赖 argv[0] 分发 bunx，而 Piko shim 以目标路径启动 `bun.exe`（argv[0] 是 bun.exe），实测首参未知包报 `Script not found`；临时 `bunx.exe` 副本可正常工作，但清单无法复制文件。需要执行器语义时使用 `bun x <pkg>`。
- 状态模型：客户端把 `BUN_` 前缀环境变量列入保护名单（管理器自身基于 Bun 运行），清单无法像 uv 那样把 `BUN_INSTALL`／`BUN_INSTALL_CACHE_DIR` 重定向到 persist。全局安装与包缓存沿用原生 `~/.bun`，Piko 不拥有该目录、不迁移既有数据；隔离验证前后本机既有 `~/.bun`（138 项条目）指纹未变。清单不声明 `persist`／`env`。
- 隔离验证：`checkLayout` 通过（1 个文件、115,281,496 字节、0 个未知大小）；隔离 `PIKO_HOME` 安装后经 `__shim` 原生分发实测 `bun --version`、`bun -e`、`bun x --version` 均为 1.4.4；卸载／重装循环通过，不选默认命令。`update.mjs --check --packages bun` 在带 `GITHUB_TOKEN` 时返回 `current`（匿名 GitHub API 限流只会把该包标为 blocked，不会误报成功；发布资产 digest 仍强制核对）。
- **未验收**：真实项目构建／测试负载、`bun add -g` 与既有 `~/.bun` 的长期共存、`bun upgrade` 自更新行为。证据见 [Bun 验证记录](verification/bun-20261105.json)。

## Steam（2026-11-07）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `steam` | 1769731672 | `steam`，官方 CDN 国际版引导包 `steam_win32.zip`（单文件 `steam.exe`） |

- 版本号取官方引导清单 `steam_client_win32` 的 `win32` 通道时间戳（1769731672 = 2026-01-30T00:07:52Z）。该清单经 cloudflare／akamai／eccdnx 三个官方 CDN 主机核对逐字节一致，为 `steam_win32` 固定内容寻址文件名与 `sha2` 摘要，且与国际版 `steamrow` 变体的哈希后缀、摘要一致；本包固定该 ZIP（2,307,664 字节，SHA-256 `1369615c…`）与清单摘要逐字节一致，不执行官方 `SteamSetup.exe`。安装器（NSIS）内置 2024-05 的旧 `Steam.exe`、`SteamService.exe` 与引导文案，仅作参照：CDN 引导 ZIP 即安装器首启下载的同一引导载荷，且更新。
- 解出单个 `steam.exe`（4,718,744 字节，Authenticode `Valid`，`CN=Valve Corp.`）。其 PE 资源同时含 `10.41.26.25` 与 `1.0.0.2` 两个 FileVersion，故不用 PE 版本做版本源。`checkLayout` 通过（1 个文件、4,718,744 字节展开、0 个未知大小）；签名规则新增载荷路径形式（`"signature": "steam.exe"`），对未签名容器内声明的已签名主程序校验，而不是容器本身。
- 首次运行由 `steam.exe` 自举下载完整客户端（与官方安装器首启行为一致，约 200 MB），本包不预置也不运行该流程（与 rustup 只引导管理器同模型）。`steamapps`／`config`／`userdata` 三个用户数据目录在首次启动前由 Piko 持久化创建，卸载／重装已验证保留测试数据；安装根目录的 `ssfn*` Steam Guard 令牌、`HKCU\Software\Valve\Steam` 注册表与 Steam 服务（`SteamService.exe`，本包不含）不由本包接管。Steam 会在安装目录内自更新，Piko 检测分叉时拒绝破坏性操作，需按客户端流程处理。
- 自动更新解析官方引导清单：仅当国际版引导 ZIP 的内容哈希变化时，才以新通道时间戳登记新版本（通道时间戳随任意包更新前进，不据此制造同载荷的新版本）；`steamrow` 与顶层载荷哈希／摘要不一致、`IsBootstrapperPackage` 缺失或时间戳异常时保留旧版；`steamchina` 渠道不打包。
- 隔离验证：本地 HTTP 源副本 + 独立 `PIKO_HOME`（piko 0.4.8）安装 1769731672，`steam.exe` 与官方载荷逐字节一致，未选默认命令，`piko use` 后 `which steam` 解析到受管理入口，卸载／重装持久化标记保留。`npm run check`（59 包／95 版本）通过；131 项测试 130 项通过，1 项失败为既有的 tortoise-recipe 真实 `.ps1` 用例受本机执行策略限制，与本包无关（暂存本改动前后失败一致）。未启动 GUI、未触发引导下载、未登录或迁移账户数据。证据见 [Steam 验证记录](verification/steam-20261107.json)。

## Epic 商城（2026-11-07）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `epic-games-launcher` | 20.3.3 | `epic`，官方 WiX MSI 按显式 `files` 映射只解包 |

- 载荷取自 Epic 官方稳定端点 `launcher-public-service-prod06.ol.epicgames.com/launcher/api/installer/download/EpicGamesLauncherInstaller.exe` 的 303 重定向目标（2026-09-24 发布的 `EpicInstaller-20.3.3.msi`，264,237,056 字节）。MSI 的 SHA-256 与 winget 发布值逐字节一致；同端点的 `.exe` 引导载荷另行核对了 Epic 官方 Linux 引导清单（`linux-manifest-Prod-20.3.3.txt`）发布的 `egl_installer_sha512`。MSI 与解出的 `EpicGamesLauncher.exe`（43,809,208 字节）Authenticode 均为 `Valid`（`CN=Epic Games Inc.`），exe `FileVersion 20.3.3-0+UE5`（MSI ProductVersion 为 1.3.210.0，版本以官方分发的 CDN 构建号 20.3.3 为准）。
- 按 MSI 显式 `files` 映射解出 **4,450 个** `Epic Games/Launcher/**` 程序文件（572,175,748 字节展开，1 GiB 展开配额）；**排除** `DirectXRedist`（DXSETUP 运行时安装器）、`GameInputRedist.msi`、目标为系统目录的 VC++ 2010/2012/2013 运行库 DLL（`Win/System*`、`System*`）与目标为 ProgramData 的 EMS 配置。不调用 msiexec、不执行安装器、不写系统目录或注册表；系统运行库缺失时由用户自行安装，便携不等于无系统副作用（EGL 首次运行可能自行请求安装 Epic Online Services 或 DirectX 组件）。
- 配置与数据沿用 EGL 原生位置（`%LocalAppData%\EpicGamesLauncher`、`%ProgramData%\Epic`、用户自选的游戏库目录），本源不声明 `persist`、不迁移既有账户、游戏或凭据；EGL 会在安装目录内自更新，Piko 检测分叉时拒绝破坏性操作。
- 自动更新以官方稳定重定向端点发现版本（重定向至 `EpicInstaller-<version>.exe`），载荷固定为同版本官方 `.msi` 直链；无 MSI 的未来构建只会验证失败并保留旧版。`layout: "epic"` 按同款过滤重建显式映射，载荷增删时映射校验失败仅保留旧版，需人工确认后更新配方。
- **先升级客户端至包含 MSI 复合文档修复的版本**：0.4.8 及更早客户端在列举 MSI 复合文档时拒绝无尺寸存储（语言转换 `1025`／`1026`），导致任何含内嵌转换的 MSI（含本包）安装报 `Missing container entry size`。客户端 `../piko` 已修复（无尺寸存储按目录条目列出、不可提取），本包隔离安装用修复后客户端完成：4,450 个文件、排除项确认缺失、不选默认命令、`piko use` 后 `which epic` 解析到受管理入口。证据见 [Epic 验证记录](verification/epic-games-launcher-20261107.json)。未启动 GUI、未登录、未安装 EOS／DirectX 或迁移游戏库。

## Godot（2026-11-07）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `godot` | 4.7.2-piko.1 | `godot`、`godot-console`，官方 `godotengine/godot` 的 `Godot_v4.7.2-stable_win64.exe.zip` |

- 载荷为稳定 tag `4.7.2-stable`（2026-08-18 发布）的 `Godot_v4.7.2-stable_win64.exe.zip`（86,013,866 字节），SHA-256 与 GitHub 发布资产官方 digest 逐字节一致（独立下载与更新器下载两次核对）。ZIP 内两个可执行文件均在归档根部，无需 `stripPrefix`；主程序与 `_console.exe` 均为 Authenticode `Valid`（`CN=Prehensile Tales B.V.`），PE `FileVersion 4.7.2` 与清单版本一致，并纳入 `verifyPEVersion` 在每次更新时强制核对。
- 命令模型：`godot` 指向主程序，`godot-console` 指向上游随包的 `_console.exe` 转发器（4.3 起上游不再单独发布 `_console.exe.zip`，控制台包装并入同一归档）；两个命令在原生与 Piko shim 下 `--version` 均输出 `4.7.2.stable.official.ed1daf0bf`。约 1.2 GB 的 export templates `.tpz` 为独立官方资产，不打包。
- **`4.7.2-piko.1`：补上开始菜单入口。** 原 `4.7.2` 清单没有 `desktop` 声明，安装后既无桌面也无开始菜单快捷方式，GUI 编辑器只能靠 `godot` 命令拉起。修订仅新增 `shortcuts: [{name: "Godot", path: "Godot_v4.7.2-stable_win64.exe"}]`：目标必须是 GUI 子系统的主程序（PE `Subsystem=2`），不能选 `_console.exe`（`Subsystem=3`，会先弹出控制台窗口）；`name` 只是标签，不参与模板替换。载荷、URL、SHA-256、命令表与持久化声明全部不变，属于只改入口的修订。
- 修订把上游版本写死在 URL、`bin` 和快捷方式路径里（`Godot_v4.7.2-stable_win64.exe`），因为上游不存在 `-piko.N` 资产。更新器为此增加一条规则：从 `-piko.N` 修订派生的候选先按基础上游版本替换，再按完整修订版本替换，避免下一个上游版本继承 `4.7.2` 的载荷名。
- 状态模型：不声明 `persist`／`env`；编辑器设置与 `app_userdata` 沿用 `%APPDATA%\Godot\` 原生位置，项目及其 `.godot` 目录由用户自定，Piko 不拥有、不迁移。
- 隔离验证：`checkLayout` 通过（2 个文件、181,057,040 字节、0 个未知大小）；隔离 `PIKO_HOME`（piko 0.4.9）安装后载荷与归档条目逐字节一致、不选默认命令、`use` 后 `which` 解析受管理入口、卸载清空载荷、重装循环通过。匿名 GitHub API 限流仅把 `update --check` 标为 blocked（bun 同款已知行为，不误报成功），发现语义已对照 live `releases/latest` 响应逐项核对。修订的快捷方式用 piko 0.4.11 在隔离 `PIKO_HOME` 中生成并实际启动 GUI 验证。
- **未验收**：编辑器 GUI 工作流（仅验证到项目管理器窗口出现）、导出模板安装与跨平台导出、win32／arm64／mono 变体。证据见 [Godot 验证记录](verification/godot-20261107.json)、[快捷方式修订记录](guides/godot-shortcut.md)。

## Blender（2026-11-07）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `blender` | 5.2.3 | `blender`，官方 `download.blender.org` 便携 ZIP `blender-5.2.3-windows-x64.zip` |

- 版本与载荷取自官方 `release/Blender5.2/` 目录清单（5.2.3 LTS，2026-10-22 发布）及其随附 `blender-5.2.3.sha256`，SHA-256 三方一致（官方清单值、独立下载重算、清单登记值）；405,839,452 字节 ZIP 使用显式 395 MiB 下载／2 GiB 展开配额，`stripPrefix blender-{version}-windows-x64`。
- 布局：6,524 个文件、945,021,611 字节全量解出，完整保留版本化 `5.2/` 数据与脚本、`blender.shared/` 编解码与渲染 DLL、`blender.crt/` VC 运行库及捆绑 CPython（`required` 断言 `blender-launcher.exe` 与 `5.2/python/bin/python.exe` 存在）。`blender.exe` 与 `blender-launcher.exe` Authenticode `Valid`（`CN=Blender Foundation`），签名规则按 steam 同款形式对容器内已签名的 `blender.exe` 校验。
- 命令模型：仅注册 `blender`；`blender.exe` 为 CONSOLE 子系统二进制，`blender --version` 原生与 shim 均输出 `Blender 5.2.3 LTS`（构建 `e13b728c6880`）。`blender-launcher.exe`（更新感知启动器，语义未验收）与 `blender_debug_*.cmd` 等调试脚本保留为载荷文件、不注册命令。PE `FileVersion` 仅含主次版本 `5.2`，故不使用 `verifyPEVersion`，版本锚定官方目录清单与 `.sha256` 文件。
- 状态模型：不声明 `persist`／`env`；用户偏好、启动文件与已装插件沿用 `%APPDATA%\Blender Foundation\Blender\` 原生位置，Piko 不拥有、不迁移。
- 自动更新：regex provider 解析官方目录清单并按发现版本渲染 `Blender{major}.{minor}/blender-{version}-windows-x64.zip` 直链，`update --check` 实测返回 `current`；**大版本／次版本目录升级（如 Blender6.0）需手动更新规则 URL**，目录不匹配时发现失败仅 blocked，不会误报。`.msi`／`.msix`／windows-arm64 变体不打包。
- 隔离验证：`checkLayout` 通过（6,524 个文件、0 个未知大小；405 MB 载荷的首次重复下载超过更新器 HTTP 超时，改用已核对本地副本完成布局校验，隔离安装路径由客户端重新完整下载成功）；隔离 `PIKO_HOME`（piko 0.4.9）安装后 6,524 个载荷文件、不选默认命令、`use` 后 `which` 解析受管理入口、卸载清空载荷、重装＋shim 通过。
- **未验收**：编辑器 GUI 与渲染后端（Cycles／OptiX 等）、插件安装、launcher 语义、既有 Blender 安装的数据迁移。证据见 [Blender 验证记录](verification/blender-20261107.json)。

## 模拟器与编辑器（2026-11-08）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `retroarch` | 1.22.2 | `retroarch`，官方 buildbot 稳定版 `RetroArch.7z` |
| `ares` | 148 | `ares`，官方 GitHub `ares-windows-x64.zip` |
| `mgba` | 0.10.5 | `mgba`、`mgba-sdl`，官方 `mGBA-0.10.5-win64.7z` |
| `medusa` | a2 | `medusa`，官方 `medusa-a2-win64.7z`（mGBA 作者的 NDS 预览版） |
| `shadps4` | 0.21.0 | `shadps4`，官方 `shadps4-win64-sdl-0.21.0.zip` |
| `vscode` | 1.145.2 | `code`、`code-gui`，官方 `win32-x64-archive` 便携 ZIP |

- 六个载荷均从官方渠道下载并独立重算 SHA-256；`checkLayout` 全量解出核对：RetroArch 14,808 个文件／541,900,046 字节、ares 4,971／110,831,256、mGBA 67／50,791,622、medusa 32／36,211,211、shadPS4 1／60,364,288、VS Code 3,280／1,087,039,357，未知大小文件均为 0。
- **RetroArch** 的 `saves`／`states`／`screenshots`／`system` 等目录由程序按 `:\saves` 这类相对应用程序目录的写法解析（`frontend/drivers/platform_win32.c`），因此这些目录必须是指向 `persist` 的联接，否则升级到新版本目录会丢存档、状态、BIOS 与已下载核心；同时用 `configTemplates` 生成 `retroarch.cfg`，把 `savefile_directory` 等七项指向 `persist`。`config_file_write()` 会先在同目录写 `.tmp` 再改名覆盖（`libretro-common/file/config_file_io.c`），所以该配置是普通文件而非硬链接，避免 Piko 检出链接漂移。随包分发的 `info/` 核心元数据**不纳入** `persist`，否则旧版本文件会遮蔽新版本自带的元数据。
- **ares** 从可执行文件目录读取 `settings.bml`，写入方式为 `fopen("wb+")` 原地截断，因此使用 `hardlink`；`Systems/` 存放用户自行 dump 的固件，一并纳入 `persist`。
- **mGBA** 分发包内含空的 `portable.ini`，配置因此落在程序目录。`config.ini` 由 `ConfigurationWrite()` 以 `O_TRUNC` 原地写，可用 `hardlink`；**`qt.ini` 是 QSettings 输出，经临时文件重命名落盘，硬链接会立刻失效，因此不纳入 `persist`**。`savestates`／`screenshots`／`cheats` 三个目录按目录联接持久化。
- **medusa** 只有预发布标签（`medusa-a1`／`a2`，2017），官方稳定渠道不存在；`a2` 是最后一个 Windows x64 预览版，版本与载荷固定，自动发现改从 `mgba.io/downloads.html` 读取 `medusa-<tag>-win64.7z`。解包目录名内嵌构建日期（`medusa-medusa-2017-04-26-win64`），跨版本无法模板化，故 `stripPrefix` 为字面值。
- **shadPS4** 只发布 SDL CLI 内核，无参数运行时仅弹提示框，因此快捷方式带 `-b` 进入 Big Picture；程序把可执行文件旁的 `user` 目录当作便携根，`persist: ["user"]` 一次性覆盖设置、密钥、补丁与逐游戏配置。官方 Qt 启动器是独立仓库的另一个包，本轮未登记。
- **VS Code** 用便携 ZIP：`bin/` 内只有 `code.cmd`，而 Piko 原生命令只能指向 `.exe`／`.com`，所以 `code` 是转发到该批处理的 PowerShell 入口，`code-gui` 直接启动 `Code.exe`。便携模式由 `data` 目录触发，`persist: ["data"]` 覆盖设置、扩展与工作区状态；ZIP 版不支持自动更新，版本由 Piko 管理。
- 全部六个包都不执行安装器、不注册服务／驱动、不写系统目录；快捷方式等桌面集成仍需单独 `integrate --desktop` 预览确认。
- **未验收**：六个模拟器的 GUI 运行与手柄／BIOS／ROM 路径配置、RetroArch 在线下载核心与着色器、shadPS4 固件 `sys_modules` 与游戏启动、VS Code 扩展安装与真实工作区。证据见 [模拟器验证记录](verification/emulators-20261108.json)。

## 新增终端模拟器（2026-11-10）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `pebrel` | 2.4.0 | `pebrel`，官方 GitHub 便携 ZIP，解压即用 |

- Pebrel（前身 Nebula）是 Rust＋GPUI 的 GPU 加速终端，带 SSH／SFTP、分屏与 AI CLI 工作流。载荷取官方 `Pebrel-v2.4.0-windows-x64.zip`，根级布局保留 `pebrel.exe`、`pebrel.com` 控制台宿主与 `runtime/`（conpty、OpenConsole、pebrel-hook）捆绑目录，不执行安装器、不装字体或系统集成。
- SHA-256 三方核对：GitHub 发布资源 digest、发布页 `SHA256SUMS` 与本地重算一致。`pebrel.com`／`pebrel.exe` 直接运行 `--version` 均输出 `Pebrel 2.4.0 (40ec26b5)`，PE FileVersion 与发布版本一致。签名状态如实记录：`pebrel.exe`／`pebrel.com`／`pebrel-hook.exe` 为 NotSigned（上游未签名），`OpenConsole.exe`／`conpty.dll` 为 Valid；证据见 [Pebrel 验证记录](verification/pebrel-20261110.json)。
- 配置沿用原生用户目录 `%APPDATA%\Pebrel`（`pebrel.lua`），不声明 persist，与 Wave 的原生配置模式一致；不迁移既有 Nebula 安装或数据。
- 自动更新匹配官方稳定版 `windows-x64.zip` 资产，`required` 强制校验主程序、控制台宿主与 runtime 捆绑文件；实测 `update.mjs --check --packages pebrel` 下载、摘要与布局校验通过，当前版本状态 `current`。
- `npm run check` 通过；`npm test` 115 项通过、1 项失败，失败为本机 `D:/piko/apps/git/2.56.0.4/etc/gitconfig` 解析错误的预先存在环境问题（无 pebrel 改动的基线同样失败），与本次新增无关。未启动 GUI、未登录、未验证 SSH／AI 集成。

## 新增 Warp 终端与 WPS Office（2026-11-21）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `warp-terminal` | 0.2026.11.18.08.17.stable_04 | `warp`，Inno Setup 6.7.0 的 `{app}` 树 |
| `wps-office` | 12.1.0.29670 | `wps`／`et`／`wpp`／`wpsoffice`，7z# 签名扫描解出的三层私有引导器载荷 |

- Warp 官方下载端点（`app.warp.dev/download?package=exe_x86_64`）是 JS 跳转，无任何可机读版本源；包用一等 `redirect` provider 跟随跳转、从最终 URL 提取 `0.2026.11.18.08.17.stable_04`，再以同源模板重建 `releases.warp.dev/stable/v{version}/WarpSetup.exe`。实测 `update.mjs --check --packages warp-terminal` 经真实跳转返回 `current`。
- 载荷 SHA-256 `b902f7be…b66fa` 与 Scoop Extras 独立发布的哈希逐字节一致（双源核对）。`WarpSetup.exe` 为 Inno Setup 6.7.0，7-Zip 26.06 无法列出，布局证据同 FlClash 走客户端同款已验证 `innounp`：**154 个文件、415,119,410 字节**，`{app}` 根含 `warp.exe`（含 conpty／OpenConsole 运行时与捆绑 harness skills）。在 7-Zip 支持该 Inno 版本前，后续上游版本需手动收录。
- **WPS Office（个人版）**：官方安装器是三层私有引导器（外层 NSIS → `$_11_/$EXEFILE` → 真实载荷藏在 PE 裸偏移，7-Zip 普通模式只能看到 35MB 的 kpacketui 安装 UI）。包用一等 `7z#` 签名扫描嵌套步骤（Scoop 社区清单的 `-t#` 手法）物化内嵌档案，再以**双下载 overlay** 合并两层：下载一解出 `4.7z` 应用树（`office6/wps.exe`／`et.exe`／`wpp.exe`／`wpsoffice.exe`／`ksomisc.exe` 全在，`clitool` 原样保留）；下载二以 `overlay: true` 把 `2.7z` 的 `CONTROL` 运行时层（真实插件路径的 `qt.conf`、api-ms 转发器、kpacketui）覆盖进同一棵树——没有这层合并 `wps.exe` 秒退，合并后完整进程树常驻（实测 185MB 工作集）。同载荷同摘要的两个下载命中同一产物缓存，不重复下载。布局全量核对 **2766 个文件、2,526,367,319 字节、0 未知大小**。来源页为官方 `platformUrlsv2` JSON：捕获组 `assetver` 以反向引用与 `productVcode` 绑定（`build` 是渲染保留键，不可用作组名），`urlTemplate` 用构建号重建下载地址。上游 12.1.0.29670 经更新器验证 `current`。**需要客户端 ≥0.4.33**（`7z#` 与 overlay 下载）。WPS 自带更新器在受管目录内的行为未验证，发生自更新漂移时按收据重装。
- `bin.warp` 与开始菜单快捷方式指向 `warp.exe`；用户数据沿用原生 `%LOCALAPPDATA%\warp`，不声明 persist。解包不运行安装器、不注册服务；与 FlClash 同理，后续上游更新由自动更新器如实 blocked，需手动收录。未验收：GUI／AI 工作流、账号登录。
## ToDesk／FlClash 上游适配（2026-11-20）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `todesk` | 5.3.4.0 | `todesk`，NSIS Setup 中的 `app64.7z`（规则修复后由更新器自动收录） |
| `flclash` | 0.9.5 | `flclash`，稳定版 Inno Setup 6.7.0 的 `{app}` 树（仓库迁移后由更新器自动收录） |

- **ToDesk 官网改版**：`download.html` 的 `win_link` 现指向新产品 **ToDesk_DaaS**（并带 `win_link_gray` 变体），经典客户端链接移入双重转义（`\\u002F`）的发布数组，与 mac／android／Lite／linux 混排。新 `versionRegex` 锚定 `irrigation` 路径并容忍 `\\u002F`／`\u002F`／`/` 三种分隔，恰好唯一命中 `ToDesk_5.3.4.0.exe`；载荷仍取 `update.todesk.com` 的 `ToDesk_Setup_{version}_x64.exe`（200 实测），`update.mjs --write` 自动完成下载、NSIS＋`app64.7z` 布局与签名验证并收录 5.3.4.0，状态 `current`。回归夹具改为新版页面结构，断言忽略 DaaS、Lite、xp 与 gray。
- **FlClash 上游分发变更**：0.9.4 稳定版不再发布便携 ZIP（移入 dev 预发布渠道），Windows 稳定资产只剩 `FlClash-<v>-windows-amd64-setup.exe`（Inno Setup 6.7.0，43,132,829 字节，SHA-256 `77f84fdf…ac68a`）。新配方改 `format: "inno"`（无显式 files map，解 `{app}` 树），`bin`／`desktop`／`persist`／admin 服务配方原样继承；`assetRegex` 改指 setup 资产，0.9.2/0.9.3 历史 ZIP 版本行原样保留。
- 7-Zip 26.06 无法列出 Inno 6.7.0 安装器，源侧 `checkLayout` 的 7z 路径对该格式不可用；布局证据改由客户端同款已验证 `innounp` 给出：**60 个文件、165,045,123 字节、最大单文件 71,059,968**，`{app}` 树含 `FlClash.exe`、`FlClashCore.exe` 与 `FlClashHelperService.exe`（admin 脚本的服务目标）。在 7-Zip 支持该 Inno 版本之前，FlClash 后续上游更新需手动收录（自动更新器会如实 blocked，不误报成功）。**2026-11-30 更正**：源侧 `checkLayout` 对 `format: "inno"` 走固定 `innounp` 2.71.3 列表并逐项校验 `{app}` 树，`update.mjs --check`／`--write` 对 0.9.5 均通过，该限制不再成立。
- **2026-11-30 仓库迁移与 0.9.5 收录**：上游仓库由 `chen08209/FlClash` 转入 `concord-net` 组织（GitHub 对旧 API 路径 301 到同一 repository id），全部资产的 `browser_download_url` 改到 `concord-net/FlClash` 之下，旧规则在源侧与客户端都触发「Release asset escaped its official repository」。规则 `repo` 改指 `concord-net/FlClash`；0.9.2–0.9.4 已发布配方的 URL 保持 `chen08209`（已发布清单不可改写，GitHub 对旧下载链接永久重定向），0.9.5 由 `update.mjs --write` 自动收录为新配方 `r4cfcc904d6b1b9d3`（与 0.9.4 的配方只差 URL 模板）：安装器 43,310,941 字节、SHA-256 `ca4b2f19…2a63`，innounp 列表展开 165,730,593 字节、0 未知大小，本机安装树 60 个文件（与 0.9.4 同构）。
- **规则变更后的客户端状态**：客户端把 `policy = sha256([upstream 规则, latest 配方 id])` 写进每份已解析的精确清单；曾在旧规则下解析过 0.9.5 的客户端（本机 2026-11-27 已解析并安装）再执行 `piko update` 会报「Upstream rule or recipe changed for an already resolved version; publish a new version」——按提示把 0.9.5 发布为正式版本后，同版本分支会拿旧缓存与发布清单逐字节比对，URL 不同则报「Installed version has different manifest content」。`piko cache clean` 只清理 artifacts／npm-input。实测仅删除该版本的 `cache/resolved/<sha256>.json` 后，安装阶段仍因收据 `manifestHash`（`state.installs` 与 `.piko-install.json`）与迁移后的清单不同而报同一错误；客户端现按「同版本同载荷重签」处理：版本与载荷 SHA-256、bin／persist／desktop／admin／services 等安装面逐字节相同、仅下载 URL 变化时，重写精确清单与安装收据并跳过下载（`samePayload`／`samePayloadInstall`）。2026-12-02 恢复旧解析缓存后 `bun src/cli.ts update main/flclash` 返回 `Default: flclash@0.9.5`，三处 `manifestHash` 一致，随后旧客户端 `piko update main/flclash` 报 `current`；已安装文件、选择与 `verified` 不变。
- **下架 winfsp 与 nvidia-app（维护者决定，2026-11-20）**：nvidia-app 曾尝试改为 7z SFS 解包配方，实测 `NVIDIA App.exe` 在安装上下文外确定性崩溃（ucrtbase 0xc0000409）后回滚并整体下架；winfsp 一并下架。两包从 index 与 `packages/` 目录移除，相关测试删除或改为 Lertaro 单包断言。下架不回收已安装客户端的本地副本与收据；已装 winfsp 驱动的机器在管理员终端 `piko uninstall main/winfsp` 即按收据执行 `msiexec /x` 卸载驱动。`check.mjs --base` 对删除已发布版本按预期拒绝，属单人源维护者豁免。
- `node scripts/check.mjs` 通过（68 包／160 版本，下架后）；`npm test` 更新夹具后全绿。2026-11-30 收录 0.9.5 后 `npm run check` 78 包／172 版本，`npm test` 209/209。未验收：FlClash 0.9.4 的 TUN／服务工作流，以及 ToDesk 5.3.4.0 的真实 GUI。

## Hermes Agent 源码安装与 PM 同源工具（2026-11-23）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `hermes` | 0.2026.11.14-232e27fe | `hermes`／`hermes-acp`，官方安装器发布的 launcher |
| `chromium` | 158.0.8127.36 | `chromium`，Chrome for Testing Stable |
| `pnpm` | 12.21.0 | `pnpm`，官方 `pnpm-win32-x64.zip` |
| `just` | 1.59.0 | `just`，官方 x86_64-pc-windows-msvc ZIP |
| `bws` | 2.0.0／2.1.0 | `bws`，Bitwarden Secrets CLI |

- **`hermes` 是首个 bootstrap 源码安装型包**：Nous Research 的 Hermes Agent 在 Windows 上没有静态二进制发行——官方安装器 `install.ps1` 负责 git clone、PM 环境（Python 3.14、Node、ripgrep、FFmpeg、Chromium、cua-driver 等全部自管、哈希验证）与 launcher 发布。包载荷即该安装器（repo `scripts/install.ps1`，与官网端点逐字节一致），`github-file` provider 锚定 commit，版本随安装器文件演化（同 rustup-init 语义：包版本 = 安装器版本，Agent 代码版本由安装时的 stable channel 决定）。
- **布局**：bootstrap 以 `-NonInteractive -HermesHome {persist}/home` 把 checkout、venv、PM 工具仓与用户数据全部落在 `persist/hermes/home`；`HERMES_HOME` 环境变量同步声明给命令与桌面集成。outputs 校验 `home/bin/hermes.exe` 与 `home/bin/hermes-acp.exe` 两个 distlib launcher。`timeoutMinutes: 120`（首装含 clone 与全套 PM 依赖下载）。
- **安装／更新／卸载**：`piko install` → `piko bootstrap main/hermes`（审批预览，安装器脚本 92KB 在 256KB 上限内）→ `piko use`。更新两条路：`piko update main/hermes` 走 `selfUpdate` 委托（调用持久化 launcher 的 `hermes update`，git checkout 前进、依赖重建，piko 不重新下载）；或新安装器 commit 出现时按正常版本行重跑 bootstrap（安装器对已有 checkout 只前进不降级）。卸载删包目录；`persist/hermes/home` 默认保留（会话、技能、记忆与 API 配置），`--purge` 才删除。
- **已知边界**：安装器会把 `home\bin` 写入用户 PATH（hermes 官方预期行为，与新控制台生效；piko shims 优先不受影响），piko 不追踪该条目，purge 后需手动清理。bootstrap 阶段的全部下载（git、uv、Python、Chromium 等）由 hermes 自带 SHA-256 清单验证，piko 按审批模型不重复验证。**桌面版不单独成包**：官方 Windows 桌面分发只有 Microsoft Store MSIX 与 7.9MB Hermes-Setup 引导器（无静态载荷，Store 应用不在源模型内）；装好 CLI 后 `hermes desktop` 即从同一 checkout 构建并启动原生桌面应用（更新随 `hermes update` 重建）。
- **其余四件是 Hermes PM `pm/lock.json` 同源的独立工具**（hermes 自带 PM 环境不依赖它们，这里只是把同版本工具补进源）：`chromium` 用 Chrome for Testing 官方 `last-known-good-versions` JSON 发现 Stable 版本、googleapis 官方存储直链（`trust: https`）；`pnpm`／`just`／`bws` 均为 GitHub Release 静态资产；收录后自动更新器已真实收录 `bws` 2.1.0（`--write` 状态 `updated`）。PM 依赖中的 python（python-build-standalone）与 `runtime/uv` 的定位重叠，未收录（见维护者决定）；llamacpp／whispercpp／cua-driver 为 hermes 专用推理与驱动组件，通用性不足，未收录。
- 修复了维护工具三处缺陷：`add.mjs probe` 对 tar.gz／tar.xz 只按 tar 列表导致解包失败（现在与 `checkLayout` 同样两步展开）；probe 资产选择在 aarch64+x86_64 并存时优先命中 ARM64（just 首版已按官方 SHA256SUMS 修正为 x86_64 载荷，双源核对）；`apply` 漏透传 `file` 字段。`net.mjs` 载荷下载超时从 120 秒提高到 30 分钟（元数据请求不变），大载荷不再因慢速网络误报。
- 客户端配套（见顶部版本要求）：bootstrap `timeoutMinutes`、`args` 版本插值、`selfUpdate` 委托与 256KB 脚本预览上限；端到端测试 `tests/hermes-bootstrap.test.ts` 覆盖 install → 审批预览 → 执行 → outputs 落盘全链路。未验收：真实 clone＋PM 首装时长与断网重试、`hermes update` 委托在真实 checkout 上的行为、桌面构建。

## 新增下载工具（2026-11-24）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `ghost-downloader` | 4.5.11 | `ghost-downloader`（GUI）／`ghd`（上游官方 CLI），Inno Setup 6.7.0 的 `{app}` 树（显式 208 项映射） |
| `motrix` | 2.4.5 | `motrix`，官方 `Motrix-2.4.5-win.zip` 解压即用 |

- **Ghost Downloader 的便携 ZIP 不能用**：`Ghost-Downloader-v<版本>-Windows-x86_64.zip` 由 `7z a -tzip -m0=LZMA` 生成，206 个条目全是 ZIP 方法 14（LZMA）。源侧 `checkLayout` 经 7-Zip 能列出并通过，但客户端 0.4.36 用 yauzl 解 ZIP，只认 Store／Deflate，隔离安装实测报 `unsupported compression method: 14`。因此改收官方 **Inno Setup 安装器**（`…-Windows-x86_64-Setup.exe`），与 FlClash／Warp 同模型：只解 `{app}` 树，不运行安装器。规则为 `trust: publisher`＋`signature: true`（Orca 同款）：安装器、`Ghost-Downloader-3.exe`、`bin/ghd.exe` 的 Authenticode 均为 `Valid`（SignPath Foundation），`updater.exe`、`hpatchz.exe` 状态亦为 `Valid`。
- **为什么要显式映射**：上游 iss 的 `[Files]` 把主程序列了两次（显式一行加 `dist/*` 通配），Inno 6.7.0 元数据因此出现 `Ghost-Downloader-3,1.exe`／`,2.exe` 两个重复条目，客户端对重复变体要求显式 `files`。实测两条目各 64,471,896 字节、SHA-256 相同，且与 ZIP 内 `Ghost-Downloader-3.exe` 逐字节一致；映射把 `,1` 还原为 `Ghost-Downloader-3.exe`、丢弃 `,2`，其余 207 项一一对应。**代价**：上游增删或改名任一 `{app}` 文件，自动更新与客户端更新都会如实 `blocked`，需人工更新 recipe。该上游发版频繁，这会经常发生（2026-12-10 的 4.6.6 即首次发生，见 [Ghost Downloader 4.6.6](#ghost-downloader-4662026-12-10)）；客户端支持 ZIP 方法 14 后可切回 ZIP 载荷并去掉映射（2026-12-10 已完成，见 [Ghost Downloader 4.6.6](#ghost-downloader-4662026-12-10)）。
- 布局：208 个文件、169,628,042 字节、0 个未知大小，与 ZIP 展开完全一致（等价于对两个官方渠道做了一次逐字节交叉核对）。`ghd` 指向 `bin/ghd.exe`：上游 CLI 启动器从自身位置上溯两级定位 `Ghost-Downloader-3.exe` 并经本地 socket 转发，无运行实例时后台拉起主程序。数据沿用原生 `%LOCALAPPDATA%\GhostDownloader`，不声明 persist（上游 Portable 模式仅在程序旁已存在 `GhostDownloader` 目录时才启用，两种官方分发包都不带）。`updater.exe`／`hpatchz.exe` 随包保留但不运行；应用内自更新会改写受管目录，按收据重装即可。
- **Motrix**：载荷取官方 x64 便携 ZIP（Deflate／Store，根级平铺 `Motrix.exe`），229 个文件、422,888,802 字节、0 个未知大小；`required` 强制校验捆绑的下载引擎 `resources/extra/win32/x64/aria2c.exe`。`assetRegex` 精确匹配 `-win.zip`，不会误收 `-win-arm64.zip` 或 Linux 的 `-x64.zip`。上游未签名（`Motrix.exe`、`aria2c.exe` 等均 `NotSigned`），按其余 GitHub Release ZIP 包的既定策略使用 `trust: https` 并比对发布摘要。数据沿用原生 `%APPDATA%\Motrix`，不声明 persist（上游便携模式需在 `Motrix.exe` 旁预建 `data` 目录才启用，ZIP 不含）。`motrix-native-host.exe`（浏览器扩展原生消息主机）随包保留，未注册。
- 隔离验证（本地 HTTP 源副本＋独立 `PIKO_HOME`，piko 0.4.36）：两包 `install`→`use`→`which`→`list` 全部通过（`VERIFIED yes`），`which ghost-downloader`／`ghd`／`motrix` 解析到受管入口；安装树与官方载荷逐文件一致（208／208、229／229，仅多出 `.piko-install.json` 收据）。`update.mjs --check` 两包均为 `current`；`npm run check` 77 包／170 版本；`npm test` 206 项中 205 项通过，1 项失败为既有的 tortoise-recipe 真实 `.ps1` 用例受本机执行策略限制（改动前后一致）。证据见 [下载工具验证记录](verification/downloaders-20261124.json)。
- 未验收：两款 GUI 与真实下载、`ghd` CLI 经 shim 的实际行为（任一调用都会后台拉起主程序）、应用内自更新、桌面快捷方式 `integrate --desktop`、卸载／升级／保留窗口裁剪、既有非 piko 安装的数据迁移；Inno 安装器自身的注册表、协议关联与 PATH 写入均不创建。

## Unity Hub（2026-11-28）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `unity-hub` | 4.0.2 | `unityhub`（GUI）／`unity`（随包 Unity CLI），官方 MSIX 转换壳内嵌的 `UnityHub.msix` 原样展开（477 个文件） |

- **Hub 4 在 Windows 上只有 MSIX 一种分发**：`UnityHubSetup-<版本>-x64-msix-converter.exe` 是带签名的 NSIS 提权外壳，唯一的动作是用 PowerShell 跑 `Add-AppxPackage`／`Add-AppxProvisionedPackage`。本包不执行它，只取壳内 `$9/UnityHub.msix` 当普通 ZIP 展开（437 Deflate＋40 Store，客户端可解），与 Tabby 的 NSIS＋nested 同模型。外层按 `signature: true` 要求 Authenticode `Valid`（Unity Technologies SF 的 EV 证书），壳内主程序、`unity.exe`、许可客户端为同一证书；`verifyPEVersion` 核对解出的主程序 PE 版本等于发现版本。
- **发现**：`regex` 读官方更新源 `hub/prod/latest.yml` 的 `path:` 行，版本与 x64 转换壳文件名绑定，arm64 条目不匹配；`urlTemplate` 固定 `hub/prod/{version}/{file}`。`trust: https`——该规则不比对 feed 里的 SHA-512，本次已手工核对与下载一致。
- **`pinOrigin`（2026-11-30）需要配套新版客户端**：Unity CDN 在部分网络把 `hub/prod/latest.yml` 307 到 `public-cdn.cloud.unitychina.cn`，其中国版 feed（3.3.7、`path: UnityHubSetup.exe`）既无版本目录也无 `-x64-msix-converter` 后缀，旧规则只会报「No upstream release satisfies the requested version/channel」。规则新增可选键 `pinOrigin: true`：凡从声明 `url` 的 origin 发起的元数据请求一律拒绝跨主机跳转，报「Redirect escaped pinned origin <A> -> <B>」；同主机跳转与其它 origin 的 feed 不受影响（blender、libreoffice、sourceforge 这类镜像 feed 不能默认开启）。**0.4.37 及更早客户端会以「Unknown upstream rule key: pinOrigin」拒绝整个包文档**，须先发布含该键的客户端（规则校验、`followRedirects` 同源检查、`discover` 透传）并升级，再刷新源。
- **条目名**：MSIX 的 zip 条目名是 URI 编码，主程序落盘为 `app/Unity%20Hub.exe`（`nested` 只支持 `stripPrefix`、不能改名；`stripPrefix: app` 又会因根目录的 `AppxManifest.xml`、`Assets` 等被闸门拒绝），所以整包原样展开，多出的 28 个包元数据文件为惰性文件。静态排查：主程序里的 `Unity Hub.exe` 只出现在版本资源，定位自身用 `current_exe()`；`unity.exe` 靠注册表与常见安装路径找 Hub。
- **没有的东西**：脱离 MSIX 包标识后，`unityhub://` 协议、`unityhub.exe` 执行别名、启动任务与系统级自动更新这些清单声明不会随文件安装；数据沿用 `%APPDATA%\UnityHub`／`%LOCALAPPDATA%\UnityHub`，不声明 persist。未选 Hub 3.22.6（最后一个 3.x，自带更新会把用户迁到 4.x 转换壳）与 `admin` 配方（需提权，注册后 piko 无法撤销）。
- **编辑器不经 Hub 直装暂不可行**：官方 Release API 的 `UnitySetup64-<版本>.exe` 直链按 changeset 固定并带 MD5，但 2020.3 起为 2.62–4.2 GiB，超过源与客户端共同写死的 2 GiB 下载上限（仅 2019.4.41f2 及更早放得下）；放开上限需要两边同步修改并先发客户端。
- 工具配套：`add.mjs` 现在把 7-Zip 能按 NSIS 列出的 PE 识别为 `nsis`（此前一律 `pe`），`apply` 透传草稿的 `nested` 与 `maxExpandedBytes`。
- 隔离验证（本地回环 HTTP 源副本＋独立 `PIKO_HOME`，piko 0.4.37）：`install`→`use`→`which`→`list` 通过（`VERIFIED yes`），`which unityhub`／`unity` 解析到受管入口；安装树与 `UnityHub.msix` 展开逐文件一致（477／477，仅多出收据）。**教训**：`install`／`use` 把 `Piko Apps\Unity Hub.lnk` 写进了真实开始菜单（与 `PIKO_HOME` 无关），隔离验证未先卸载就删除了临时根，留下悬空快捷方式；它被手动删除前，之后的真实安装因客户端「不覆盖无主同名文件」的规则跳过了快捷方式创建，需 `piko reset unity-hub` 重建。流程补充见 [新增一个包](automation/README.md#新增一个包) 第 4 步。`update.mjs --check` 为 `current`；`npm run check` 78 包／171 版本；`npm test` 208 项中 207 项通过，1 项失败为既有的 tortoise-recipe 用例受本机执行策略限制（改动前后一致）。证据见 [Unity Hub 验证记录](verification/unity-hub-20261128.json)。
- 未验收：解包后 Hub 的 GUI 启动与自注册 `unityhub://`、经 Hub 安装编辑器与登录授权、`unity` CLI 经 shim 的行为、应用内更新（预计会自行下载下一个转换壳并要求提权）、桌面快捷方式 `integrate --desktop`、卸载／升级／保留窗口裁剪。

## Lody（2026-12-02）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `lody` | 0.118.1 | `lody`（GUI），electron-builder NSIS 安装器内嵌的 `$PLUGINSDIR/app-64.7z` 原样展开（655 个文件） |

- **Lody 是什么**：LodyAI 的桌面／移动端「随时随地运行 Code Agent」客户端（官网 `lody.ai`，GitHub `LodyAI/Lody`）。桌面端是 Electron 应用，内嵌一份 Node 实现的 agent CLI（`resources/app.asar.unpacked/resources/cli/`，`package.json` 只有 `"main": "index.js"`，需要 Electron 运行时，不是独立 `.exe`），因此不作为命令暴露。与 Orca 同模型：只取 NSIS 内层 `app-64.7z`（LZMA2＋BCJ2，655 个非固实块），不运行安装器、卸载器或 `resources/elevate.exe`。
- **发现**：`regex` 读官方 electron-updater 源 `updates.lody.ai/production/latest.yml` 的 `path:` 行，版本与 x64 安装器文件名绑定（`path:\s*Lody-(?<version>[0-9]+\.[0-9]+\.[0-9]+)-x64-setup\.exe`），带预发布后缀的文件名（如 `-beta.1`）不匹配；`urlTemplate` 固定 `production/Lody-{version}-x64-setup.exe`。官网下载页的 `Lody-latest-x64-setup.exe` 只是同一对象的别名，不作为清单 URL。
- **`trust: https`**：安装器、`lody.exe`、`resources/elevate.exe` 的 Authenticode 均为 `NotSigned`，不满足 `publisher` 的签名前提；`regex` 规则不比对 feed 摘要，本次已手工核对 `latest.yml` 的 base64 SHA-512（`okazrA4P…Tw==`）与 `size: 178477098` 均与下载一致。`verifyPEVersion` 核对解出的 `lody.exe` FileVersion `0.118.1` 等于发现版本；`required` 强制 `lody.exe`、`resources/app.asar`、`resources/app-update.yml`。`updates.lody.ai` 经 Cloudflare 直接 200，无跨主机跳转，未启用 `pinOrigin`。
- **布局**：655 个文件、展开 816,053,212 字节（含 177,702,935 字节的中间层 `app-64.7z`）、0 个未知大小；最大文件 `lody.exe` 246,955,520 字节，低于 512 MiB 单文件上限；`maxBytes` 187,695,104。数据沿用 Electron 原生用户目录，不声明 persist。`resources/app-update.yml`（`provider: generic`，指向同一 feed）随包保留，应用内自更新会下载下一个 setup.exe 并要求提权，按收据重装即可。
- 隔离验证（本地回环 HTTP 源副本＋独立 `PIKO_HOME`，piko 0.4.38）：`install`→`use`→`which`→`list` 通过（`VERIFIED yes`），`which lody` 解析到受管入口 `apps\lody\0.118.1\lody.exe`；安装树与 `app-64.7z` 的 7-Zip 展开逐文件一致（655／655，仅多出 `.piko-install.json` 收据），`lody.exe` SHA-256 `e76ff18c095aba97b62c4aba18220f1fa3b773a41374d580765e00bee918ef68`。**教训再次发生**：`install`／`use` 把 `Piko Apps\Lody.lnk` 写进了真实开始菜单；清理时 `rm -rf` 因 HTTP 服务工作目录 busy 中途失败却已删掉 `iso-home`，收据随之消失，`piko uninstall` 无从回收（且 `use` 之后它是 default，需先 `unuse`），悬空快捷方式被手动删除。另两个坑：`use` 之后同一 shell 里的 `rg`／`fd`／`7z` 都是 piko 管理的 shim，会因临时 `PIKO_HOME` 报「No default provider」，隔离验证的命令里不要混用；清理临时根前先 `piko unuse` 再 `piko uninstall`，确认 `.lnk` 已回收后再删目录。流程补充见 [新增一个包](automation/README.md#新增一个包) 第 4 步。`update.mjs --check` 为 `current`；`npm run check` 79 包／173 版本；`npm test` 211 项中 210 项通过（含为 `lody` 补入 `tests/software-additions.test.mjs` 的 2 项：静态清单断言与 `latest.yml` 发现规则，预发布文件名不匹配），1 项失败为既有的 tortoise-recipe 用例受本机执行策略限制（改动前后一致）。证据见 [Lody 验证记录](verification/lody-20261202.json)。
- 未验收：GUI 启动与登录、内嵌 CLI 的实际行为、端到端加密恢复保险库、应用内自更新、桌面快捷方式 `integrate --desktop`、卸载／升级／保留窗口裁剪、从既有安装迁移、macOS／Linux／移动端载荷。

## LobeHub 与 AionUi（2026-12-02）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `lobehub` | 2.3.6 | `lobehub`（GUI），electron-builder NSIS 安装器内嵌的 `$PLUGINSDIR/app-64.7z` 原样展开（39 个文件） |
| `aionui` | 2.2.2 | `aionui`（GUI），electron-builder NSIS 安装器内嵌的 `$PLUGINSDIR/app-64.7z` 原样展开（2512 个文件） |

- **是什么**：LobeHub（原 LobeChat，`lobehub/lobehub`，Apache-2.0 加附加条款的 LobeHub Community License）是开源 AI 聊天／Agent 工作台的桌面版。桌面端只是壳：`resources/app.asar`＋`resources/core.asar`（双 asar）承载界面与 agent 逻辑，`resources/bin/auv.exe`（auv-cli 0.0.43）是 Computer Use helper，`resources/sandbox-runtime/` 含 `srt-win.exe` 与 seccomp 沙箱运行时，全部作为惰性文件保留，不暴露为命令。AionUi（`iOfficeAI/AionUi`，Apache-2.0）是开源 Cowork 桌面应用，内置 `resources/bundled-aioncore/win32-x64/aioncore.exe`（AionCore v0.2.2，Rust 构建，无版本资源）及其托管的 Node 24 运行时——它是主进程拉起的内部 agent 引擎，不是面向用户的 CLI，同样不作为命令暴露。两包与 Orca／Lody 同模型：只取 NSIS 内层 7z，不运行安装器、卸载器、`elevate.exe` 或安装器自带的 PowerShell 脚本（AionUi 外层有 `verify-bundled-aioncore-install.ps1`、`aionui-report-installer-failure.ps1`）。
- **发现**：`lobehub` 用 `github-release` 读 `lobehub/lobehub`（tag `^v\d+\.\d+\.\d+$`，asset `^LobeHub-[\d.]+-setup\.exe$`；dmg／AppImage／deb／rpm／snap 与 `v0.0.0-nightly.*` 预发布不匹配），GitHub asset digest 作上游摘要。`aionui` 的 GitHub Release 自某版起**不再附带安装器**（v2.2.2 assets=0，发布说明指向官网），改用 `regex` 读官方 CDN `static.aionui.com/releases/latest.yml` 的 `path:` 行（electron-updater 标准格式；其自定义 provider 只是把文件解析到 `{version}/` 子目录），`urlTemplate` 固定 `releases/{version}/AionUi-{version}-win-x64.exe`；同目录另有 `latest-win-arm64.yml`，`-win-x64` 后缀保证不误收 arm64。两站均经 Cloudflare 直接 200，未启用 `pinOrigin`。
- **`trust: https`**：两包的安装器、主程序、`elevate.exe`（及 lobehub 的 `auv.exe`）Authenticode 均为 `NotSigned`，不满足 `publisher` 的签名前提（与 Motrix 同策略：GitHub digest／feed 摘要仍比对）。`lobehub` 的 SHA-256 与 GitHub asset digest 一致；`aionui` 的 `regex` 规则不比对 feed 摘要，本次已手工核对 `latest.yml` 的 base64 SHA-512（`PcTk98kN…P2lw==`）与下载一致。`verifyPEVersion` 核对 `LobeHub.exe` FileVersion `2.3.6`、`AionUi.exe` FileVersion `2.2.2` 等于发现版本；`required` 分别强制 `LobeHub.exe`／`resources/app.asar`／`resources/core.asar`／`resources/app-update.yml` 与 `AionUi.exe`／`resources/app.asar`／`resources/app-update.yml`／`resources/bundled-aioncore/win32-x64/aioncore.exe`。
- **布局**：lobehub 39 个文件、展开 681,899,128 字节（含中间层），最大文件 `LobeHub.exe` 245,843,968，`maxBytes` 166,723,584；aionui 2512 个文件、展开 1,090,013,122 字节（含中间层与捆绑的 Node 24），最大文件 `AionUi.exe` 204,521,984，`maxBytes` 188,743,680；两包 0 个未知大小、`reviewSensitive: false`，均在默认 2 GiB 预算内、单文件低于 512 MiB。数据沿用原生用户目录，不声明 persist。两包 `resources/app-update.yml` 均为 electron-updater 配置（lobehub 指向 `cdn-desktop-releases.lobehub.com/stable`，aionui 仍写 `provider: github` 但运行时由自定义 CDN feed 覆盖）；应用内自更新会下载下一个安装器并要求提权，按收据重装即可。
- 隔离验证（本地回环 HTTP 源副本＋独立 `PIKO_HOME`，piko 0.4.38；静态服务改用单进程 node 脚本而非 uv-shim 的 python，便于精确回收）：两包 `install`→`use`→`which`→`list` 通过（`VERIFIED yes`），`which` 解析到 `apps\lobehub\2.3.6\LobeHub.exe`／`apps\aionui\2.2.2\AionUi.exe`；安装树与 `app-64.7z` 的 7-Zip 展开逐文件一致（39／39、2512／2512，仅多出收据），主程序 SHA-256 `faae2ae9622fc244037d89b8b2ea1240aec4e7d23c15fed7a6bf88a39f260bcd`／`16360a60802c14b1842289362704b4c4731fe4db57fda3aad4346945c1dec6dc`。这次按修正后的流程回收：先 `piko unuse` 再 `piko uninstall`，客户端按收据删除了 `Piko Apps\LobeHub.lnk`／`AionUi.lnk`，确认无残留后才删除临时根。`update.mjs --check` 两包均 `current`；`npm run check` 81 包／175 版本；`npm test` 216 项中 215 项通过（含为两包补入的 5 项用例），1 项失败为既有的 tortoise-recipe 用例受本机执行策略限制（改动前后一致）。证据见 [LobeHub 与 AionUi 验证记录](verification/lobehub-aionui-20261202.json)。
- 未验收：两包的 GUI 启动与登录／模型配置、LobeHub 的 Computer Use（`auv.exe`）与沙箱运行时、AionUi 的 AionCore 引擎实际行为、应用内自更新、桌面快捷方式 `integrate --desktop`、卸载／升级／保留窗口裁剪、从既有安装迁移、macOS／Linux 载荷。

## Cockpit Tools（2026-12-03）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `cockpit-tools` | 1.5.5 | `cockpit-tools`（GUI），官方 Tauri NSIS 安装器的 24 个平铺应用条目按显式 `files` 映射解包 |

- **是什么**：Cockpit Tools（`jlcodes99/cockpit-tools`）是通用 AI IDE 账号管理工具（Antigravity／Codex／GitHub Copilot／Windsurf／Kiro／Cursor／Gemini-cli／CodeBuddy 等的多账号切换、配额监控、自动唤醒与多开实例管理）。桌面端是 Tauri v2 应用：前端与 Rust 引擎全部嵌在单个 `cockpit-tools.exe`（176,974,336 字节）里，安装器根级另有 `tauri.conf.json` `bundle.resources` 声明的 `scripts/claude-desktop-auth-helper.cjs`（Claude Desktop 授权助手，`claude_account_desktop_auth.rs` 调用）、`native-menu-icons/`（18 个图标）与 `licenses/`（4 个许可文本），运行时经 `resource_dir()` 从 exe 同级解析。
- **为什么不用 portable.zip**：同版本还发布了 `Cockpit.Tools_1.5.5_x64-portable.zip`（Deflate，只有 exe、`resources/icon.ico`、README.txt）。上游 `scripts/release/build_windows_portable.cjs` 想从 `target/release/resources/` 收集资源，但 `tauri build` 在 Windows 上不会把 `bundle.resources` 落到那里，所以 portable **缺少上述三类资源**，Claude Desktop 授权等功能不可用，属不完整程序，按「只发布完整程序」原则弃用。`x64_en-US.msi` 内容与 NSIS 一致，但大 17 MiB 且 WiX File 表把每个资源列了两遍（lessmsi 解出 `.duplicate1`），取 Tauri 默认的 NSIS 渠道（`installMode: currentUser`，也是 Tauri updater 的目标）。
- **发现**：`github-release` 读 `jlcodes99/cockpit-tools`（tag `^v\d+\.\d+\.\d+$`，asset `^Cockpit\.Tools_[\d.]+_x64-setup\.exe$`；`arm64-setup.exe`、`_en-US.msi`、`-portable.zip`、`cockpit-cli_*_linux_*.tar.gz`、`latest*.json`／`.sig` 更新器 feed 与 `SHA256SUMS.txt` 均不匹配），GitHub asset digest 作上游摘要。
- **`trust: https`**：`cockpit-tools.exe` Authenticode 为 `NotSigned`（`.sig` 是 Tauri updater 的 minisign 签名，不是 Authenticode），不满足 `publisher` 的签名前提（与 LobeHub 同策略：GitHub digest 仍比对）。SHA-256 `3c5b20a2…7473c5307b` 与 GitHub asset digest 逐字节一致。`verifyPEVersion` 核对解出的 `cockpit-tools.exe` FileVersion `1.5.5` 等于发现版本；`required` 强制 `scripts/claude-desktop-auth-helper.cjs` 与 `native-menu-icons/codex.svg`（exe 由 bin 自动纳入）。
- **布局**：显式身份映射 24 个条目，排除 `$PLUGINSDIR/*`（6 个 NSIS 插件与向导位图）与 `uninstall.exe`（NSIS 列表无大小）；无 `nested`、无 `stripPrefix`；展开 178,745,566 字节、0 个未知大小、`reviewSensitive: false`，`maxBytes` 50,331,648。映射不含版本字面量，更新只换 URL 与摘要。**代价**：上游改名或删除任一映射条目时自动更新如实 `blocked`（需人工更新 recipe）；新增条目在映射审核前不会被安装。不运行安装器、卸载器或 `installer-hooks.nsh`（它只清理历史快捷方式名），不写安装器自己的开始菜单项与卸载注册表。数据沿用 Tauri 原生 `app_data_dir`（`%APPDATA%\com.jlcodes.cockpit-tools`，可用 `COCKPIT_TOOLS_DATA_DIR` 覆盖），不声明 persist。
- **载荷观察**：同版本三种官方产物的 `cockpit-tools.exe` 大小相同但 SHA-256 各不相同（NSIS `49f73d1f…`、MSI `b323e6ef…`、portable `a89d5a78…`），是 release 工作流各 job 独立 `tauri build` 的非确定性构建；本包只固定 NSIS 产物的摘要。
- 隔离验证（本地回环 HTTP 源副本＋独立 `PIKO_HOME`，piko 0.4.39）：`install`→`use`→`which`→`list` 通过（`VERIFIED yes`），`which cockpit-tools` 解析到 `apps\cockpit-tools\1.5.5\cockpit-tools.exe`；安装树与 NSIS 应用条目的 7-Zip 展开逐文件一致（24／24，仅多出 `.piko-install.json` 收据），主程序 SHA-256 `49f73d1f8862c93af52f5908797d2f4ec939576519035a77ac547815d7c23a23`。按修正后的流程回收：先 `piko unuse` 再 `piko uninstall`，客户端按收据删除了 `Piko Apps\Cockpit Tools.lnk`，确认无残留后停服务、删临时根。`PIKO_HOME` 逐命令传入未导出，同 shell 的 piko shim 不受影响。`update.mjs --check` 为 `current`；`npm run check` 82 包／176 版本；`npm test` 219 项中 218 项通过（含为 `cockpit-tools` 补入 `tests/software-additions.test.mjs` 的 3 项：静态清单断言、合成 release 的发现与 `nextManifest`、拒绝缺失／重复 x64 setup／外来 URL／预发布 tag），1 项失败为既有的 tortoise-recipe 用例受本机执行策略限制（改动前后一致）。证据见 [Cockpit Tools 验证记录](verification/cockpit-tools-20261203.json)。
- 未验收：GUI 启动与任一 IDE 的账号切换／配额／唤醒／多开流程、Claude Desktop 授权（依赖随包的 `.cjs`）、托盘菜单图标渲染、应用内 Tauri updater 自更新、桌面快捷方式 `integrate --desktop`、卸载／升级／保留窗口裁剪、从既有安装迁移、MSI／portable／arm64／macOS／Linux／`cockpit-cli` 载荷。

## 新增录屏工具（2026-12-04）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `recordly` | 1.4.0 | `recordly`（GUI），electron-builder NSIS 安装器的内层 `app-64.7z` 展开＋同 URL 的第二条下载补上 7z 之外的壁纸 mp4 |
| `openscreen` | 2.4.0 | `openscreen`（GUI），electron-builder NSIS 安装器的内层 `app-64.7z` 展开 |

- **是什么**：两款开源录屏与演示视频编辑器。Recordly（`webadderallorg/Recordly`，AGPL-3.0，Electron）主打自动缩放、光标润色与摄像头气泡，内置 whisper 转写与 ffmpeg 导出；OpenScreen（`getopenscreen/openscreen`，MIT，Electron）主打 GPU 加速录制、时间线编辑与 AI 代理一句话出片。Windows 载荷都是 electron-builder NSIS 安装器（release 里带 `latest.yml` 与 `.blockmap`），主程序 `Recordly.exe`／`Openscreen.exe` 的 PE FileVersion 分别为 1.4.0／2.4.0，Company 为 webadderall／Etienne Lescot。
- **OpenScreen 的布局**：与 Lody／LobeHub 同模型——`nested` 取 `$PLUGINSDIR/app-64.7z` 展开（149 个文件、597,092,561 字节），排除 `$PLUGINSDIR/*` 插件、向导位图与 `$R0/Uninstall Openscreen.exe`；应用树含 `resources/app.asar`、`resources/app-update.yml`、`resources/electron/native/bin/win32-x64/`（`wgc-capture.exe`、`ffmpeg-shared.exe`、`avcodec-62.dll`、`whisper-stt-server.exe` 等 24 个原生件）及 cursors／fonts／wallpapers／mediapipe 资源。布局全量核对 **149 个文件、775,560,244 字节、0 个未知大小**。
- **Recordly 的布局（组合下载）**：electron-builder 把 3,581,722 字节的 `resources/assets/wallpapers/wispysky.mp4` 留在了 7z **之外**的 NSIS 顶层条目，`app.asar` 的壁纸列表引用它；`nested` 链是一层套一层，取不到这条，单下载草稿的 `apply --dry-run` 被 `required` 拦下（`Required application entry missing`）。因此沿用 WPS Office 的双下载模型：下载一 `nested` 取 `app-64.7z`（224 个文件、589,972,729 字节，含 `app.asar.unpacked` 里的 whisper／ffmpeg／ffprobe／uiohook 原生件），下载二对同一 URL／同摘要的 NSIS 顶层按显式 `files` 只选这一个 mp4。两棵树无路径重叠，**不声明 `overlay`**（不请求 WPS 那种覆盖权限）；`required` 列表固定该 mp4，上游改名或删除时更新如实 `blocked` 而不是发布缺壁纸的树。NSIS 实心 data block 不暴露该条目大小（7-Zip 列表里只有 `app-64.7z` 有大小），`checkLayout` 记 `unknownSizeFiles: 1`，客户端按落盘字节强制限额，隔离安装实测字节数正确。`add.mjs apply` 只建模单下载，Recordly 的包文档经 `appendManifest` 生成以取得与其它包一致的 recipe id（模板展开往返一致）。
- **发现**：均为 `github-release`。`recordly` 读 `webadderallorg/Recordly`（tag `^v\d+\.\d+\.\d+$`，asset `^Recordly-windows-x64\.exe$`——资产名不带版本，版本来自 tag；`Recordly-x64.zip`／`.dmg`、`arm64.dmg`、Linux AppImage、`latest*.yml`、`.blockmap`、`SHA256SUMS.txt` 均不匹配；v2.0.0-beta.* 预发布被稳定渠道与 tag 正则排除）。`openscreen` 读 `getopenscreen/openscreen`（tag 同上，asset `^Openscreen\.Setup\.[\d.]+-x64\.exe$`；`-arm64.exe`、Linux AppImage／deb／pacman／rpm、macOS dmg／zip、`latest*.yml`、`.blockmap` 均不匹配）。GitHub asset digest 作上游摘要：SHA-256 `08f20baf…7b66b20`／`0dd637c7…3c73562` 与独立重算一致，Recordly 另与 `SHA256SUMS.txt` 逐字节相同，两包安装器的 sha512 也与各自 `latest.yml` 相符（这两份 feed 规则不读，仅作交叉核对）。`nextManifest` 对同 URL 的多条下载统一换 URL 与摘要。
- **`trust: https`**：两主程序及随包 `resources/elevate.exe`、卸载器均为 `NotSigned`，不满足 `publisher` 前提（与 Lody／LobeHub 同策略，GitHub digest 仍比对）；`verifyPEVersion` 核对解出主程序 FileVersion 等于发现版本。**需要客户端 ≥0.4.33**（组合下载，WPS 同款）。
- 隔离验证（本地回环 HTTP 源副本＋独立 `PIKO_HOME`，piko 0.4.39）：两包 `install`→`use`→`which`→`list` 通过（`VERIFIED yes`），`which` 解析到 `apps\recordly\1.4.0\Recordly.exe`／`apps\openscreen\2.4.0\Openscreen.exe`；安装树与官方展开逐文件一致（225／225＝7z 的 224＋mp4、149／149，仅多出 `.piko-install.json` 收据），主程序 SHA-256 `9ee08853a9a5b5e9955be9c7d376014d4d58254853948b2d45aed9a069cfef27`／`55577781ced10b641eb11f5a9db26bbace49dd18858401580e37cbf9992b5002`。按修正后的流程回收：先 `piko unuse` 再 `piko uninstall`，客户端按收据删除了 `Piko Apps\Recordly.lnk`／`OpenScreen.lnk`，确认无残留后停服务、删临时根。`update.mjs --check` 两包均 `current`；`npm run check` 84 包／178 版本；`npm test` 225 项中 224 项通过（含为两包补入 `tests/software-additions.test.mjs` 的 6 项：静态清单断言、合成 release 的发现与 `nextManifest`（Recordly 两条下载同步换 URL）、拒绝缺失／重复 x64 资产／外来 URL／预发布 tag），1 项失败为既有的 tortoise-recipe 用例受本机执行策略限制（改动前后一致）。证据见 [录屏工具验证记录](verification/recorders-20261204.json)。
- 未验收：两款 GUI 的启动与录制／编辑／导出流程、Recordly 的 whisper 转写与 NVIDIA CUDA 合成器、OpenScreen 的原生捕获与 AI 代理技能、应用内 electron-updater 自更新（`app-update.yml` 指向 GitHub；`piko update` 替换受管树）、桌面快捷方式 `integrate --desktop`、卸载／升级／保留窗口裁剪、从既有安装迁移、arm64／macOS／Linux 载荷。

## llama.cpp（2026-12-08）

- 包名为 `llama`，首个版本为 `b13056`。收录上游 Windows x64 Vulkan ZIP，附带 CPU 后端。下载时比对 GitHub Release 资产的 SHA-256。
- `llama`、`llama-cli`、`llama-server`、`llama-mtmd-cli`、`llama-bench` 和 `llama-quantize` 通过 Piko 提供。模型缓存可用 `HF_HUB_CACHE` 指定目录，`LLAMA_CACHE` 优先级更高。
- 上游 Windows ZIP 跟随 `b<number>` 构建。维护源时可运行 `node scripts/update.mjs --check --packages llama` 检查新构建，或用 `--write` 收录通过校验的构建。待源发布后，刷新源并安装、选择对应的 `@b<number>` 版本。

## T3 Code（2026-12-04）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `t3-code` | 0.1.13 | `t3-code`（GUI），electron-builder NSIS 安装器的内层 `app-64.7z` 展开 |

- **是什么**：Ping.gg（T3）开源的编程代理桌面客户端（`pingdotgg/t3code`，Electron）——把本机已装好的 Codex、Claude Code、Cursor CLI 等代理收进同一个界面，桌面端驱动随包的 `resources/server.asar` 编排服务，并可从手机端远程接管。Windows 载荷是 electron-builder NSIS 安装器（release 里带 `latest.yml` 与 `.blockmap`），主程序 `T3 Code (Beta).exe` 的 PE FileVersion 为 0.1.13、Company 为 T3 Tools、Product 为 `T3 Code (Beta)`。
- **布局**：与 Lody／LobeHub／OpenScreen 同模型——`nested` 取 `$PLUGINSDIR/app-64.7z` 展开（66 个文件、908,651,520 字节），排除 `$PLUGINSDIR/*` 插件与 `$R0/Uninstall T3 Code (Beta).exe`；应用树含 `resources/app.asar`、`resources/server.asar`（272 MB）、`resources/app-update.yml`、`resources/elevate.exe`、`resources/wsl-runtime.tar.gz`（WSL 用的 Linux 服务端运行时，与发布里的 `t3-0.1.13-linux-x64.tar.gz` 逐字节相同）及 whisper.cpp（transcribe-cpp）、node-pty/conpty、keyring、passkeys、Cursor SDK（`rg.exe`、`cursorsandbox.exe`）等原生件，全部作为惰性文件保留、不暴露为命令。布局全量核对 **66 个文件、0 个未知大小**。Windows 版 `t3` CLI 是独立的 `t3-<版本>-win32-x64.zip` 发行，不在包内。
- **签名与信任**：安装器、主程序、`elevate.exe`、资源监控器、`rg.exe`、`OpenConsole.exe` 与卸载器的 Authenticode 状态均为 `Valid`、签名者 `CN=T3 Tools Inc`、带时间戳，`app-update.yml` 也声明 `publisherName: T3 Tools Inc`——因此与 lody／lobehub／openscreen 的 `trust: https` 不同，本包保留 `signature: true` 签名闸门并走 **`trust: publisher`**（GitHub asset digest 仍逐次比对）；`verifyPEVersion` 核对解出主程序 FileVersion 等于发现版本。
- **发现**：`github-release` 读 `pingdotgg/t3code`（tag `^v\d+\.\d+\.\d+$`，asset `^T3-Code-[\d.]+-x64\.exe$`——`-arm64.exe`、x64／arm64 的 zip 与 dmg、deb／AppImage、`t3-*` CLI 压缩包、`latest*.yml`、`.blockmap`、`SHA256SUMS` 均不匹配；同仓库每日多次发布的 `v0.1.14-nightly.*` 预发布被稳定渠道与 tag 正则排除）。GitHub asset digest 作上游摘要：SHA-256 `244f6992…ba68594` 与独立重算一致，安装器 sha512 也与 `latest.yml` 相符（feed 规则不读，仅作交叉核对；`SHA256SUMS` 只覆盖 CLI 压缩包）。
- 隔离验证（本地回环 HTTP 源副本＋独立 `PIKO_HOME`，piko 0.4.39）：`install`→`use`→`which`→`list` 通过（`VERIFIED yes`），`which t3-code` 解析到 `apps\t3-code\0.1.13\T3 Code (Beta).exe`；安装树与官方展开逐文件一致（66／66，仅多出 `.piko-install.json` 收据），主程序 SHA-256 `069433a52fd1697b9a0bece66574f47e215bd9361f0d830756f819dd58b35006`。按修正后的流程回收：先 `piko unuse` 再 `piko uninstall`，客户端按收据删除了 `Piko Apps\T3 Code.lnk`，确认无残留后停服务、删临时根。`update.mjs --check` 为 `current`；`npm run check` 85 包／179 版本；`npm test` 228 项中 227 项通过（含为 `t3-code` 补入 `tests/software-additions.test.mjs` 的 3 项：静态清单断言、合成 release 的发现与 `nextManifest`、拒绝缺失／重复 x64 setup／外来 URL／nightly tag），1 项失败为既有的 tortoise-recipe 用例受本机执行策略限制（改动前后一致）。证据见 [T3 Code 验证记录](verification/t3-code-20261204.json)。
- 未验收：GUI 启动与代理配置／会话／内置浏览器／WSL 运行时、听写与 whisper.cpp 转写、passkeys／keyring 等原生模块、应用内 electron-updater 自更新（`app-update.yml` 指向 GitHub；`piko update` 替换受管树）、桌面快捷方式 `integrate --desktop`、卸载／升级／保留窗口裁剪、从既有安装（winget／Scoop／官方安装器）迁移、arm64／portable zip／macOS／Linux 载荷与 `t3` CLI。

## Ghost Downloader 4.6.6（2026-12-10）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `ghost-downloader` | 4.6.6 | `ghost-downloader`（GUI）／`ghd`（上游官方 CLI），官方 x86_64 便携 ZIP 直接展开（根级平铺，无 `stripPrefix`、无显式映射）；保留 4.5.11 的 Inno 配方 |

- **为什么没有自动收录**：上游自 4.6（2026-11-25）起两周内连发 7 个稳定版，4.6.6 的 `{app}` 树相对 4.5.11 **少了 2 个文件、多了 4 个**。显式映射是逐项白名单，`update.mjs --check` 如实报 `blocked: Explicit mapping entry disappeared`；客户端 0.4.39 对不带版本号的 `piko install main/ghost-downloader` 同样在发现上游 4.6.6 后中止，只是提示更简略：`piko: Explicit Inno mapping entry is missing`（不带 `@版本` 时客户端直接发现上游并套用最新 recipe，不会回退到已登记的 4.5.11）。这正是 [新增下载工具](#新增下载工具2026-11-24) 预告的代价，而且会随上游每一次增删文件重演。
- **这次改收 ZIP 而不是再修一次映射**：官方便携 ZIP 是 `7z a -tzip -m0=LZMA` 生成的（210 个文件里 209 个是 ZIP 方法 14），此前客户端经 yauzl 只认 Store／Deflate，才改收 Inno。客户端现已补上：yauzl 仍负责读取并逐条校验中央目录（路径、链接、加密、大小与配额规则不变），方法 14 等它解不了的条目改由**已校验的 7-Zip 辅助程序**按已验证长度分批解出；7-Zip 只在**下载到的 ZIP 确实需要**时才准备（`zipNeedsSevenZip`），普通 Store／Deflate ZIP 的安装、离线与"不引入辅助程序"行为完全不变。**因此本配方需要客户端 ≥0.4.40**；0.4.39 及更早版本安装 4.6.6 会报 `unsupported compression method: 14`，仍可改用 `piko install main/ghost-downloader@4.5.11`（Inno 配方）。
- **配方与规则变化**：新 recipe `rb27211bc3c04cc8f`＝`format: "zip"`＋与 4.5.11 相同的 `bin`／`desktop.shortcuts`，无 `files`；`upstream.assetRegex` 改为只认 `Ghost-Downloader-v<版本>-Windows-x86_64.zip`（arm64 zip、两个 Inno Setup、Linux／macOS 载荷与 hdiff 补丁都不匹配）；`signature` 由 `true` 改为 `"Ghost-Downloader-3.exe"`——ZIP 自身没有 Authenticode 签名，改为校验从中解出的主程序（与 blender／steam 同款）；`trust: publisher` 不变，GitHub asset digest 仍逐次比对。4.5.11 的 recipe、版本行与展开结果原样保留（`check.mjs --base <上一提交>` 确认已发布清单不变）；此后 `nextManifest` 原样沿用这份无映射配方，上游再增删应用文件也不会 blocked。
- **载荷核对**：ZIP 39,760,020 字节，SHA-256 `20e0793e…7b568` 与 GitHub asset digest 相同；248 个条目＝210 个文件＋38 个目录，映射外展开 **210 个文件、137,922,853 字节、0 个未知大小**，与同版本 Inno 的 `{app}` 树 **210／210 逐字节一致**（见下一条），主程序 SHA-256 `5727b70c…e66ba83`。`Ghost-Downloader-3.exe`（FileVersion 4.6.6.0）、`bin/ghd.exe`、`updater.exe`、`hpatchz.exe` 与新增的 `app/platform/_sysio.pyd` 的 Authenticode 均为 `Valid`（SignPath Foundation，证书 notAfter 2027-09-08）。`maxBytes` 为新配方的紧致值 46 MiB。
- **顺带核对的 Inno 映射差异**（4.6.6 相对 4.5.11 的 `{app}` 树）：少 `PySide6/QtSvgWidgets.pyd`、`qt6svgwidgets.dll`，多 `app/platform/_sysio.pyd`、`features/m3u8_pack/manifest.py`、`features/m3u8_pack/proxy.py`、`qfluentwidgets/_rc/resource.rcc`；其余 206 项不变，`Ghost-Downloader-3,1.exe`／`,2.exe` 仍是逐字节相同的主程序副本（同为 `5727b70c…e66ba83`）。安装器 `…-Windows-x86_64-Setup.exe` 38,434,584 字节、SHA-256 `2233c778…fb9aa3` 与 digest 一致。Inno 路线没有发布：`update.mjs` 与 `add.mjs` 都不覆盖"已有包换布局"，若只修映射，下次上游改动又会 blocked。
- 隔离验证（本地回环 HTTP 源副本＋独立 `PIKO_HOME`；客户端为带本改动的 0.4.39 开发构建 `dist\piko.exe`，主根 `shims` 移出 PATH 以绕开下述 gh 问题）：
  - **A，源已登记 4.6.6 ZIP 配方**：不带版本号的 `install`→`use`→`which`→`list` 通过（`VERIFIED yes`，34 秒；此前 Inno 逐文件解包约 3.5 分钟），`which ghost-downloader`／`ghd` 解析到 `apps\ghost-downloader\4.6.6\Ghost-Downloader-3.exe`／`bin\ghd.exe`；安装树与官方便携 ZIP **210／210** 逐字节一致，仅多出 `.piko-install.json` 收据；`apps\piko\helpers\7zip\26.05` 在解包时才按需引导。
  - **B，上游准备路径**：以真实规则直接调用 `prepareUpstreamManifest` 处理真实的 4.6.6 ZIP——下载并比对 GitHub digest、按需引导 7za、解出 LZMA 条目、校验解出主程序的 Authenticode 为 `Valid`、核对必需文件——22 秒返回与已登记配方字段一致的清单（`format: zip`、无 `files`、同一 URL／SHA-256，`bin`／`desktop` 相同），且只准备了 `7zip` 辅助程序。（源仍停在 4.5.11 时不能靠改规则"提前"用上 ZIP：发现到的新版本沿用已登记的最新配方，格式必须与规则一致。）
  - **C，已发布的 0.4.39 客户端对同一源**：`piko install iso/ghost-downloader` 报 `piko: unsupported compression method: 14`，未安装任何内容——这就是"需要客户端 ≥0.4.40"的依据。
  - **D，惰性**：同一新客户端安装普通 ZIP 包（`ripgrep`，仅 Store／Deflate）通过，且 `apps/piko/helpers` 目录不存在。
  - **客户端测试**：`tests/distributions.test.ts` 新增"ZIP 方法 14 由已校验的 7-Zip 辅助程序解码、且仅按需准备"（用真实 7za 现场生成三文件 LZMA ZIP：`zipNeedsSevenZip` 探测、无辅助程序时给出明确错误且不写任何文件、`stripPrefix`＋`into` 展开逐字节一致、经编译的 `dist/piko.exe` 安装后辅助程序目录才出现；普通 ZIP 安装后不出现），`tests/upstream-payload.test.ts` 新增"上游准备路径按需准备 7-Zip"（含离线时按缓存未命中拒绝）。`bun run typecheck`／`format:check`／`build` 通过；全量 `bun test` 483 项中 479 通过，3 项失败在改动前的干净基线上同样失败（inno／service 的编译 CLI 用例与 QQ layout 用例，均为本机全量并行时的 5 秒超时）。
  - 回收：隔离根内 `uninstall` 按收据删除了 `Piko Apps\Ghost Downloader.lnk`，确认无残留后删临时根、停服务。
  - `update.mjs --check` 为 `current`；`npm run check` 86 包／181 版本（`--base <上一提交>` 确认已发布清单不变）；`npm test` 232 项全部通过，含为 ghost-downloader 重写的 3 项：ZIP 配方与 4.5.11 不可变断言、合成 release 的发现与 `nextManifest` 沿用无映射配方、拒绝缺失／重复 x86_64 zip／外来 URL。证据见 [Ghost Downloader 4.6.6 验证记录](verification/ghost-downloader-20261210.json)。
- **顺带发现的客户端问题（未改）**：隔离根里 `piko info` 曾报 `GitHub metadata query through gh failed … No anonymous fallback was attempted`。原因是 `src/github-metadata.ts` 的 `githubCli()` 只按**当前构建**的 `nativeShimSha256` 跳过 PATH 上的 Piko shim，而 `src/shims.ts` 的 `compatibleLaunchers` 还承认两个历史 launcher（本机 `shims\*.exe` 即 `3d6d5bb9…`）。于是主根的 `shims\gh.exe` 被当成外部 gh 执行，在隔离根里找不到 `gh` 而失败。日常主根不受影响（受管 gh 已安装）；隔离验证时把主根 `shims` 移出 PATH 并直接调用 `apps\piko\piko.exe` 即可。
- 未验收：同 [新增下载工具](#新增下载工具2026-11-24)——未启动 GUI 与 `ghd`，未验收应用内自更新（`updater.exe`／`hpatchz.exe` 原样随包、从不运行）、桌面 `integrate --desktop`、升级与保留窗口裁剪；Inno 安装器自身的注册表、协议关联与 PATH 写入均不创建；上游尚无比 4.6.6 更新的版本，"发现新版本→按 ZIP 配方准备"只有合成 release 的源侧测试与对真实 4.6.6 ZIP 直接调用 `prepareUpstreamManifest` 作证。本修订发布到 `main` 源并升级客户端后，`piko source refresh main` 即可安装 4.6.6。

## Argus 与 Arke（2026-12-19）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `argus` | 0.9.1 | `argus`（GUI），官方 Windows x64 便携 EXE `Argus_{version}_x64.exe`，单文件 `format: file`，`trust: https` |
| `arke` | 0.14.0 | `arke`（GUI），官方 Windows x64 便携 EXE `arke-{version}.exe`，单文件 `format: file`，`trust: https` |

- 两者均为 Rust + GPUI 开源桌面工具（AGPL-3.0）：Argus 为 Windows 任务管理器，Arke 为文件资源管理器。上游同时发布安装器与便携 EXE，这里只收录 GitHub Release 的 x64 便携 EXE，不运行安装器或卸载程序。
- 下载后比对上游客方摘要文件 `SHA256SUMS.txt`／`.sha256`（与 GitHub 资产摘要一致）；`bin` 与 `desktop.shortcuts` 指向解出的主程序，`upstream.verifyPEVersion` 核对 PE 文件版本与发布版本一致。
- 资产正则排除 ARM64 与 `-setup` 安装器，只匹配同版本的 x64 便携 EXE。

## Alma（2026-12-26）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `alma` | 0.4.3084 | `alma`（GUI），官方 Windows x64 便携 ZIP `alma-{version}-win-x64.zip`，`stripPrefix: "Alma"`，`trust: https` |

- **是什么**：yetone 推出的 AI agent harness 与 herdr 图形客户端（[alma.now](https://alma.now/)，发行仓库 `yetone/alma-releases`）。安装包内置 `Alma.exe`、`alma-screen.exe` 与 `alma-server` 运行时。
- **为什么选便携 ZIP 而不是 NSIS 安装器**：同版本的 `alma-0.4.3084-win-x64.exe` 是平铺式 NSIS 安装器（不含 `$PLUGINSDIR/app-64.7z`），内含 5,937 个散落文件（含 `alma-server/lib/node_modules/**` 与带哈希文件名的 `alma-server/resources/web/alma.<hash>.wasm.gz`），若用 NSIS 需维护易在每次发版时失效的显式文件映射。官方便携 ZIP 为标准 `Deflate`/`Store` 压缩（客户端无需 7-Zip 辅助程序），`stripPrefix: "Alma"` 展开 5,937 个文件、738,044,975 字节，与 NSIS 应用树 5,937/5,937 逐路径逐大小一致，主程序 `Alma.exe` SHA-256 完全相同（`bb6cc9bf…fa1cb29`）。
- **签名与校验**：官方 EXE 与安装器均未做 Authenticode 签名（`NotSigned`），因此使用 `trust: https`，并开启 `verifyPEVersion` 核对 `Alma.exe` 的 PE 文件版本与发布版本一致；`required` 校验 `Alma.exe`、`alma-screen.exe`、`alma-server/VERSION`、`alma-server/go/alma-server.exe`、`alma-server/runtime/alma-server.exe`、`alma-server/lib/server.mjs` 和 `app-update.yml`。GitHub 资产摘要与本地重算 SHA-256 及 `latest.yml` 中 SHA-512 一致。
- **发现与边界**：`github-release` 读 `yetone/alma-releases`（tag `^v\d+\.\d+\.\d+$`，排除同仓库的 `android-v*` 标签；asset `^alma-[\d.]+-win-x64\.zip$`，排除 `.exe`、`.blockmap`、macOS/Linux 包及 `alma-server-*-linux-*.tar.gz`）。仅暴露 `alma`（`Alma.exe`）与开始菜单快捷方式 `Alma`，不把随包的 `bun.exe`、`uv.exe`、`alma-server.exe`、`alma-screen.exe`、`rtk.exe`、`lark-cli.exe`、`OpenConsole.exe` 或 POSIX 脚本 `cli/alma` 暴露为命令。证据见 [Alma 验证记录](verification/alma-20261226.json)。

## Paseo（2026-12-30）

| 包名 | 版本 | 入口 |
| --- | --- | --- |
| `paseo` | 0.23.2 | `paseo`（CLI，经 `piko-paseo.ps1` 调用随包 `resources/bin/paseo.cmd`）、`paseo-gui`（GUI，`Paseo.exe`），官方 Windows x64 便携 ZIP `Paseo-Setup-{version}-x64.zip`，`trust: https` |

- **是什么**：开源的 AI coding agent 编排与开发环境（Apache-2.0，[paseo.sh](https://paseo.sh/)，仓库 `getpaseo/paseo`）。桌面端内置后台 daemon、Web/桌面 UI 与 `@getpaseo/cli`（经 `Paseo.exe` 的 `ELECTRON_RUN_AS_NODE=1` 运行，无需外部 Node）。
- **为什么选便携 ZIP 而不是 NSIS 安装器**：同版本的 `Paseo-Setup-0.23.2-x64.exe` 是 electron-builder NSIS 安装器，内层 `$PLUGINSDIR/app-64.7z` 与官方便携 ZIP `Paseo-Setup-0.23.2-x64.zip` 对比为 **448/448 逐路径逐大小完全一致**（仅少了 NSIS 自更新提权辅助程序 `resources/elevate.exe`），主程序 `Paseo.exe` SHA-256 完全相同（`b7ea27d9…aabe1`）。便携 ZIP 为标准 `Deflate`/`Store` 压缩（客户端无需 7-Zip 辅助程序），近 10 个以上稳定版（`v0.21.5`～`v0.23.2`）持续发布。
- **签名与校验**：官方安装器与主程序均为 Authenticode `NotSigned`，因此采用 `trust: https`，开启 `verifyPEVersion` 核对 `Paseo.exe` 的 PE 文件版本与发布版本一致；`required` 校验 `Paseo.exe`、`resources/app.asar`、`resources/app.asar.unpacked/dist/daemon/node-entrypoint-runner.js`、`resources/bin/paseo.cmd` 与 `resources/app-update.yml`。GitHub 资产摘要、`SHA256SUMS-desktop-windows.txt` 与本地下载三方 SHA-256 一致。
- **发现与边界**：`github-release` 读 `getpaseo/paseo`（tag `^v\d+\.\d+\.\d+$`，排除 `*-nightly.*` 预发布；asset `^Paseo-Setup-[\d.]+-x64\.zip$`，排除 `Paseo-*-x64.zip`、ARM64、`.exe`、`.blockmap`、macOS/Linux/Android 资产）。暴露 `paseo`、`paseo-gui` 与开始菜单快捷方式 `Paseo`，不把随包的 `esbuild.exe` 或 `OpenConsole.exe` 暴露为命令。证据见 [Paseo 验证记录](verification/paseo-20261230.json)。

## GitHub 自动更新（第六阶段）

- 已为登记的全部包（当前 85 包）提供自动发现策略。`t3-code` 读 `pingdotgg/t3code` 的 GitHub Release，只认 `T3-Code-<版本>-x64.exe`，取内层 `app-64.7z` 展开，并要求安装器 Authenticode 签名为 `Valid`（同仓库每日多次的 `v0.1.14-nightly.*` 预发布被稳定渠道与 tag 正则排除）。`recordly` 读 `webadderallorg/Recordly` 的 GitHub Release，只认不带版本号的 `Recordly-windows-x64.exe`（版本来自 tag），取内层 `app-64.7z` 展开，并以同 URL 的第二条下载按显式映射补上 electron-builder 留在 7z 之外的壁纸 mp4；`openscreen` 读 `getopenscreen/openscreen` 的 GitHub Release，只认 `Openscreen.Setup.<版本>-x64.exe`，取内层 `app-64.7z` 展开。`unity-hub` 读官方更新源 `latest.yml` 里与版本绑定的 x64 转换壳条目，取壳内 MSIX 当 ZIP 展开。`lody` 读 `updates.lody.ai/production/latest.yml` 的 `path:` 行，版本与 x64 NSIS 安装器文件名绑定，取内层 `app-64.7z` 展开。`lobehub` 读 `lobehub/lobehub` 的 GitHub Release，只认 `LobeHub-<版本>-setup.exe`；`aionui` 读官方 CDN `static.aionui.com/releases/latest.yml` 的 `path:` 行并解析到 `{version}/` 子目录（GitHub Release 已不附带安装器），两者均取内层 `app-64.7z` 展开。`cockpit-tools` 读 `jlcodes99/cockpit-tools` 的 GitHub Release，只认 `Cockpit.Tools_<版本>_x64-setup.exe`（Tauri NSIS，平铺条目按显式映射展开，不取缺资源的 portable ZIP）。`innounp` 从上游发布说明发现版本；`dingtalk` 使用社区目录作为版本提示，但载荷固定取国内完整 updater ZIP 并通过现有摘要、PE 版本和布局校验，国际版 `-Release` 后缀不匹配。`qqnt` 自动发现官网新渠道、实时签名后验证原生 PE 版本与资源布局。`steam` 解析官方引导清单，仅在引导载荷哈希变化时登记新版本；`blender` 以官方 `download.blender.org` 目录清单发现版本，大版本目录变更需人工更新规则 URL。
- 手动选择包名运行可选历史快照工具。校验官方摘要、分发签名及载荷布局后，追加历史记录并按保留策略裁剪，再生成 PR；已验证更新通过源整体校验、测试及精确远端文件树比对后自动 squash 合并。单包失败只保留该包历史，不阻止其他成功项；普通客户端更新不依赖该工作流。
- 同版本摘要变化、布局缺项、超出配额或源在验证期间被修改时拒绝覆盖。保留窗口内的版本记录受保护；PR 校验逐版本保护已发布清单的展开内容与安装哈希，不允许模板改动影响历史版本，仅放行按保留策略到期的裁剪。
- `oh-my-pi` 已补入 **18.14.1**，保留 `18.13.2`。2026-10-31 的旧工作流已验证该版本，但同轮 Inno Setup 解包失败阻止整份 PR 合并；本地恢复的是该 PR 中逐字节相同的清单。现已改为只合并成功项，仍保留摘要、历史版本、索引边界和精确文件树校验。见 [诊断证据](verification/oh-my-pi-update-20261031.json) 与 [未合并排查](automation/README.md#已发现新版但主分支版本没变)。
- 脚本只依赖 Node.js 24.6+ 标准库；载荷验证在 Windows x64 运行。`npm run check`、`npm test`、`npm run update:discover` 可在本地检查。
- 配置文件已加入独立 Git 仓库；远端地址、GitHub 权限与 HTTPS 部署需要按实际仓库配置。详见 [自动更新说明](automation/README.md)。

## 本地试用

如已安装 Python，可在本目录运行：

```sh
python -m http.server 8765 --bind 127.0.0.1
```

然后在另一终端添加源：

```sh
piko source add main http://127.0.0.1:8765/
```

正式使用时只发布 `index.json` 与 `packages/` 到 HTTPS 静态目录；本地路径不能直接用于 `source add`。添加真实软件前需确认官方分发地址、版本和 SHA-256，不能将占位下载信息写入清单。

## 本机迁移盘点（仅本地）

`inventory/migration-inventory.md` 和 `inventory/migration-candidates.json` 记录从本机 Scoop、mise、Windows 注册表／Appx 发现的软件及初步迁移分类。迁移候选已按用户要求排除 Qt、微软运行库／SDK／维护更新组件、驱动及硬件配套、Edge 与 Windows 自带应用／扩展，以及 Visual Studio Enterprise 2026、EDFbrowser；原始扫描快照保留。2026-10-29 用户进一步纳入的 Orca、Tabbit、钉钉、微信、企业微信、Listary、ToDesk、向日葵共 8 款已登记清单并通过隔离载荷验证，正式索引为 46 包；完整 GUI、系统集成和实际数据迁移仍待验收。PowerShell 7 明确不处理；WPS Office、安妮Office、Perplexity 本轮未选择，保留待定记录。这不是可安装包清单，也不是 `piko import` 格式；本次范围更新未下载、迁移或卸载软件。

**`inventory/` 含软件列表和机器路径，已加入 `.gitignore`，不得随软件源静态目录公开部署。** 忽略文件不会自动约束静态服务器，请在发布时仅复制 `index.json` 和 `packages/`。
