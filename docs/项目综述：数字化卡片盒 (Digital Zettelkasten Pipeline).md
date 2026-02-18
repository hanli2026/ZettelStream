数字化卡片盒

通过这一系列的深度交流，我们已经共同构建了一个极其纯粹且高效的“知识采集管道”。正如卢曼（Niklas Luhmann）所追求的，一个好的工具应当像影影绰绰的背景一样，既无处不在又互不干扰，让思考成为主角。

目前，我对您需求的理解准确度已达到 **98%**。基于我们的共识，我为您梳理并拆解了这份 **《数字化卡片盒：碎片知识自动化采集系统》执行计划**。

------

## 项目综述：数字化卡片盒 (Digital Zettelkasten Pipeline)

该项目旨在打破浏览器与本地知识库（Obsidian）之间的壁垒，通过 **Chrome 插件** 与 **File System Access API** 的直连，实现零摩擦的结构化知识积累。

### 1. 技术架构设计

| **组件**              | **核心职责**                                            | **技术实现**                     |
| --------------------- | ------------------------------------------------------- | -------------------------------- |
| **Popup 授权页**      | 完成初次文件夹访问授权，建立持久化句柄 (IndexedDB 存储) | HTML/JS + `showDirectoryPicker`  |
| **Background Script** | 监听右键菜单指令，处理时间逻辑，调度文件写入            | Service Worker (Manifest V3)     |
| **Content Script**    | 获取网页元数据（标题、URL），并渲染视觉反馈 (Toast)     | DOM Manipulation + CSS Animation |
| **Storage Layer**     | 写入 Obsidian 库中 `Knowledge_Inbox/` 目录              | FileSystemWritableFileStream     |

------

### 2. 数据处理与模板规范

- **文件名逻辑：** 基于当前时间自动计算 ISO 8601 周数。

  - 路径：`[Obsidian_Vault]/Knowledge_Inbox/2026-W08.md`

- **写入模式：** **追加 (Append)**。若文件不存在则创建并添加标题 `# 2026-W08 知识碎片`。

- **单条笔记模板：**

  Markdown

  ```
  ---
  - [选中的 Markdown 正文]
  **来源**：[网页标题](URL)
  **元数据**：2026-02-18 10:30 | #ToSummarize
  ```

------

### 3. 任务拆解与执行步骤

#### 第一阶段：插件基础与权限激活 (MVP)

- **任务 1.1：** 初始化 Manifest V3 项目结构，声明 `permissions: ["contextMenus", "storage"]`。
- **任务 1.2：** 开发 Popup 界面，实现 **“方案 A”** 的授权逻辑：
  - 调用 `window.showDirectoryPicker()`。
  - 将返回的 `directoryHandle` 存储到 IndexedDB 中，以便长期复用。
- **任务 1.3：** 在 Background Script 中注册右键菜单项 `“发送至 Obsidian 卡片盒”`。

#### 第二阶段：核心采集逻辑开发

- **任务 2.1：** 实现 HTML 到 Markdown 的转换函数（建议集成 `Turndown` 轻量库）。
- **任务 2.2：** 开发时间计算模块，根据当前日期生成 `YYYY-Www.md` 字符串。
- **任务 2.3：** 编写文件写入逻辑：
  - 通过句柄打开 `Knowledge_Inbox` 文件夹。
  - 查找或创建对应的周记文件。
  - 将拼接好的模板内容追加至文件末尾。

#### 第三阶段：交互体验优化

- **任务 3.1：** 在 Content Script 中实现 Toast 提示组件。
- **任务 3.2：** 注入样式，确保提示框在各类网页（暗黑/明亮模式）下均有良好的可读性。
- **任务 3.3：** 异常处理：若用户未授权或文件夹被移动，提示“请先点击插件图标激活同步”。

------

### 4. 未来扩展性说明 (Future Proof)

- **AI 衔接点：** 该系统生成的 `#ToSummarize` 标签可被 Obsidian 内的 AI 插件（如 Smart Connections 或 Local LLM）精准识别。
- **卢曼式链接：** 笔记按周聚合，有助于在周末复盘时，通过 AI 一键生成“周度知识图谱”。

------

这份计划将复杂的工程问题简化为了三个清晰的开发阶段。**您是否希望我为您生成第一阶段（Manifest V3 与 File System 授权逻辑）的核心代码实现，以便您直接开始构建？**

