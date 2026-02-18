## ADDED Requirements

### Requirement: 用户可以通过右键菜单采集网页内容

系统 SHALL 提供浏览器右键菜单项，允许用户选中网页内容后将其转换为 Markdown 格式并准备发送到 Obsidian。

#### Scenario: 通过右键菜单触发内容采集

- **WHEN** 用户在网页上选中一段文本并右键点击
- **THEN** 系统 SHALL 在上下文菜单中显示"发送至 Obsidian 卡片盒"选项
- **AND** 用户点击该菜单项时 SHALL 触发内容采集流程

#### Scenario: 提取选中的 HTML 内容

- **WHEN** 用户通过右键菜单触发内容采集
- **THEN** 系统 SHALL 获取用户选中的 HTML 片段
- **AND** 系统 SHALL 提取当前网页的标题和完整 URL
- **AND** 系统 SHALL 将选中的 HTML 转换为 Markdown 格式

#### Scenario: 转换 HTML 为 Markdown

- **WHEN** 系统获取到选中的 HTML 内容
- **THEN** 系统 SHALL 使用转换器将 HTML 转换为 Markdown
- **AND** 系统 SHALL 保留基本的文本格式（加粗、斜体、链接）
- **AND** 系统 SHALL 移除不必要的 HTML 标签和属性

#### Scenario: 未授权用户尝试采集内容

- **WHEN** 用户未授权访问 Obsidian 库
- **AND** 用户尝试通过右键菜单采集内容
- **THEN** 系统 SHALL 检测到授权状态为未授权
- **AND** 系统 SHALL 显示 Toast 提示"请先点击扩展图标授权访问 Obsidian 库"
- **AND** 系统 SHALL NOT 执行内容写入操作
