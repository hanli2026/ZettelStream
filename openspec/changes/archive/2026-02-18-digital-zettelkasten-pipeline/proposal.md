## Why

当前的工作流程中，手动复制网页内容、格式化并粘贴到 Obsidian 会打断阅读心流，造成操作摩擦。知识工作者需要一种零摩擦的方式，直接将网页内容采集到他们的卡片盒系统中，而不需要中断思考过程。

## What Changes

- **BREAKING**: 全新的 Chrome 扩展项目（无现有代码库）
- 创建 Manifest V3 Chrome 扩展，包含弹出式授权界面
- 实现右键菜单集成"发送至 Obsidian 卡片盒"功能
- 使用 IndexedDB 构建持久化存储层，用于保存目录句柄
- 开发 HTML 到 Markdown 的转换管道，集成 Turndown 库
- 创建自动周文件聚合系统（ISO 8601 周格式）
- 实现 Toast 通知系统，提供用户反馈
- 添加授权状态的异常处理机制

## Capabilities

### New Capabilities
- `directory-authorization`: 使用 File System Access API 进行初始 Obsidian 库访问授权，并通过 IndexedDB 持久化存储
- `content-capture`: 通过右键菜单提取网页内容，实现 HTML 到 Markdown 的转换
- `weekly-file-aggregation`: 自动创建并追加到周度 markdown 文件（YYYY-Www.md 格式）
- `user-feedback`: Toast 通知系统，用于操作状态反馈和错误处理

### Modified Capabilities
- (无 - 这是一个全新项目)

## Impact

**新增组件：**
- `manifest.json`: Chrome 扩展配置文件
- `popup.html/js`: 授权界面
- `background.js`: 用于右键菜单和编排的 Service Worker
- `content.js`: DOM 元数据提取和 Toast 渲染
- `storage.js`: IndexedDB 封装，用于目录句柄持久化
- `turndown`: HTML 到 Markdown 转换的外部库依赖

**外部 API：**
- File System Access API (`showDirectoryPicker`, `FileSystemWritableFileStream`)
- Chrome Extensions API (`contextMenus`, `storage`)

**用户系统：**
- 需要带有 `Knowledge_Inbox/` 目录结构的 Obsidian 库
- 浏览器支持：Chrome/Edge（支持 File System Access API 的基于 Chromium 的浏览器）
