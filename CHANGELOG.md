# Changelog

本项目记录值得注意的变更。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，本项目遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [Unreleased]

## [1.0.0] - 2026-11-28

### Changed

- **独立发布**：包名与内部插件 ID 统一为 `@edwardhey/dsh-ponytail`，当前版本为 `1.0.0`。
- **GitHub 直接安装**：发布流程创建 GitHub Release，用户可通过 `github:edwardhey/dsh-ponytail#v1.0.0` 安装，不依赖 npm 账号或 npm registry。
- **元信息归属**：`repository`、`homepage`、`bugs` 指向 edwardhey 的 fork；`author` 与 MIT `LICENSE` 保留原作者 Dietrich Gebert 的信息。

### Added

- **插件市场展示**：新增 `dsh-market/market.json`、中英文市场文案和两张 Ponytail 模式截图；README 顶部同步展示主图，兼容市场自动提取轮播。

### Credits

- Fork 自 [Wenaixi/dsh-ponytail](https://github.com/Wenaixi/dsh-ponytail)。
- 原始项目 [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) 的 MIT 版权与许可声明继续保留。

[Unreleased]: https://github.com/edwardhey/dsh-ponytail/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/edwardhey/dsh-ponytail/releases/tag/v1.0.0
