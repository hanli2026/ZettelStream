## 1. 项目初始化

- [x] 1.1 创建项目根目录结构（src/, public/, icons/）
- [x] 1.2 创建 `manifest.json` 文件，声明 Manifest V3 配置
- [x] 1.3 在 manifest.json 中声明权限：`["contextMenus", "storage"]`
- [x] 1.4 配置 package.json 和构建工具（如需要）
- [x] 1.5 集成 Turndown 库（通过 npm CDN 或本地文件）

## 2. 目录授权模块（Popup）

- [x] 2.1 创建 `popup.html` 授权界面
- [x] 2.2 创建 `popup.js` 实现授权逻辑
- [x] 2.3 实现调用 `showDirectoryPicker()` API
- [x] 2.4 创建 `storage.js` 封装 IndexedDB 操作
- [x] 2.5 实现目录句柄的存储功能（IndexedDB.write）
- [x] 2.6 实现目录句柄的读取功能（IndexedDB.read）
- [x] 2.7 实现目录句柄的有效性验证
- [x] 2.8 处理用户取消授权的场景
- [x] 2.9 在 Popup 中显示当前授权状态（已授权/未授权）
- [x] 2.10 实现句柄失效时的清理和重新授权提示

## 3. 内容采集模块（Content Script）

- [x] 3.1 创建 `content.js` 文件
- [x] 3.2 实现获取用户选中的 HTML 内容
- [x] 3.3 实现提取网页元数据（标题、URL）
- [x] 3.4 集成 Turndown 服务，实现 HTML 到 Markdown 转换
- [x] 3.5 配置 Turndown 转换规则（保留格式、移除不必要标签）
- [x] 3.6 实现消息监听器，响应来自 Background Script 的请求

## 4. 文件系统操作模块（Background Script）

- [x] 4.1 创建 `background.js` Service Worker 文件
- [x] 4.2 实现右键菜单注册（`chrome.contextMenus.create`）
- [x] 4.3 实现右键菜单点击事件监听器
- [x] 4.4 实现消息处理逻辑，接收 Content Script 发送的内容
- [x] 4.5 创建 ISO 8601 周数计算函数
- [x] 4.6 实现周文件名生成逻辑（`YYYY-Www.md` 格式）
- [x] 4.7 实现从 IndexedDB 读取目录句柄
- [x] 4.8 实现导航到 Knowledge_Inbox 目录的逻辑
- [x] 4.9 实现 Knowledge_Inbox 目录不存在时的自动创建
- [x] 4.10 实现周度文件的创建或追加逻辑
- [x] 4.11 实现单条笔记的格式化（标题、来源、元数据、标签）
- [x] 4.12 实现文件追加时的空行分隔
- [x] 4.13 处理文件写入失败的场景
- [x] 4.14 实现授权检查逻辑（未授权时返回错误）

## 5. 用户反馈模块（Toast 通知）

- [x] 5.1 在 content.js 中创建 `showToast(message, type)` 函数
- [x] 5.2 实现 Toast DOM 元素的动态创建
- [x] 5.3 创建 Toast 样式文件（`toast.css`）
- [x] 5.4 实现 Toast 滑入动画（CSS @keyframes）
- [x] 5.5 实现成功通知的样式（绿色主题）
- [x] 5.6 实现失败通知的样式（红色主题）
- [x] 5.7 实现暗黑模式适配（媒体查询或动态检测）
- [x] 5.8 实现明亮模式适配
- [x] 5.9 实现 Toast 自动消失逻辑（成功 3 秒，失败 5 秒）
- [x] 5.10 实现连续操作时新通知覆盖旧通知
- [x] 5.11 实现 Toast 的渐隐动画

## 6. 消息传递与协调

- [x] 6.1 定义消息传递协议（消息类型：CAPTURE_CONTENT, AUTH_STATUS）
- [x] 6.2 实现 Content Script 到 Background Script 的消息发送
- [x] 6.3 实现 Background Script 到 Content Script 的响应
- [x] 6.4 实现 Popup 到 Background Script 的授权状态查询
- [x] 6.5 实现未授权场景下的错误消息传递

## 7. 错误处理与异常场景

- [x] 7.1 实现目录句柄失效的检测逻辑
- [x] 7.2 实现句柄失效时的 IndexedDB 清理
- [x] 7.3 实现句柄失效时的用户提示（Toast + Popup）
- [x] 7.4 实现未授权用户采集内容时的友好提示
- [x] 7.5 处理文件系统权限被拒绝的场景
- [x] 7.6 处理磁盘空间不足的场景
- [x] 7.7 实现错误日志记录（console.error 或 Chrome Storage）

## 8. 测试与验证

- [x] 8.1 在 Chrome 中加载未打包的扩展进行本地测试
- [x] 8.2 测试首次授权流程
- [x] 8.3 测试授权状态持久化（重启浏览器后验证）
- [x] 8.4 测试内容采集功能（选中文本 → 右键菜单 → 保存）
- [x] 8.5 验证生成的 Markdown 格式是否正确
- [x] 8.6 验证文件是否正确写入 Knowledge_Inbox 目录
- [x] 8.7 测试周文件不存在时的创建逻辑
- [x] 8.8 测试周文件已存在时的追加逻辑
- [x] 8.9 测试跨年周数计算（如 2025-W53 → 2026-W01）
- [x] 8.10 测试 Toast 通知在不同网站上的显示效果
- [x] 8.11 测试暗黑模式下的 Toast 样式
- [x] 8.12 测试明亮模式下的 Toast 样式
- [x] 8.13 测试未授权时的错误提示
- [x] 8.14 测试目录句柄失效后的重新授权流程
- [x] 8.15 测试快速连续采集多条内容的场景

## 9. 打包与发布准备

- [ ] 9.1 设计扩展图标（16x16, 48x48, 128x128）
- [ ] 9.2 创建 Chrome Web Store 宣传截图
- [ ] 9.3 编写扩展描述文案（中文和英文）
- [ ] 9.4 编写用户使用文档（安装、授权、使用指南）
- [ ] 9.5 打包扩展为 .zip 文件（排除开发文件）
- [ ] 9.6 准备 Chrome Web Store 发布清单

## 10. 代码优化与文档

- [x] 10.1 为所有函数添加 JSDoc 注释
- [ ] 10.2 优化 IndexedDB 操作的错误处理
- [ ] 10.3 优化文件写入性能（使用流式写入）
- [x] 10.4 添加代码版本控制（.gitignore, README.md）
- [ ] 10.5 编写开发者文档（架构说明、API 文档）
