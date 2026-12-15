# DeepSeek Harness

## Windows x64 桌面版（dsh-desktop）

桌面版和命令行版可以共存。桌面版使用 [DeepSeek 官方更新清单](https://download.deepseek.com/dsh-desk/feeds/win-x64/stable.yml)，本次收录的版本为 `0.3.0-rc.2`。虽然上游将它放在 stable 通道，Piko 仍按版本号识别为预发布版。源发布后可按精确版本安装。

```powershell
piko source refresh main
piko install main/dsh-desktop@0.3.0-rc.2
piko use main/dsh-desktop@0.3.0-rc.2
dsh-desktop
```

Piko 从已签名的 NSIS 安装包中解出内层 `$PLUGINSDIR/app-64.7z`，启动入口为 `DeepSeek Harness.exe`。无需单独安装命令行包或执行 npm 初始化。建议通过 Piko 管理版本，官方安装器的系统集成和应用内更新未验证。

## 命令行版（dsh）

[官方项目](https://github.com/deepseek-ai/deepseek-harness) 目前处于开发预览阶段。软件源收录了 [@deepseek-ai/dsh](https://www.npmjs.com/package/@deepseek-ai/dsh) 的 `0.3.0-rc.2`，请显式指定预发布版本。运行前请阅读[上游安全说明](https://github.com/deepseek-ai/deepseek-harness/blob/master/SAFETY.md)。

源发布后，先用 Piko 选中符合 `^24.22.3 || >=26.13.1` 的 Node.js，确保 `npm.cmd` 可用。执行以下命令安装主包并预览初始化脚本。

```powershell
piko source refresh main
piko install main/dsh@0.3.0-rc.2
piko bootstrap main/dsh@0.3.0-rc.2 --dry-run
```

确认脚本及依赖来源后，将下方的 `HASH` 替换为预览给出的绑定值。

```powershell
piko bootstrap main/dsh@0.3.0-rc.2 --approve-exec --binding HASH
piko use main/dsh@0.3.0-rc.2
dsh web
```

Piko 校验主包的 SHA-256。初始化使用 npm 将本地压缩包及其依赖安装到 `runtime/<版本>` 持久目录，禁用生命周期脚本。传递依赖由 npm 在线解析，未锁定，依赖安装脚本的可选功能可能受限。每个版本需要单独初始化，卸载时持久目录保留。
