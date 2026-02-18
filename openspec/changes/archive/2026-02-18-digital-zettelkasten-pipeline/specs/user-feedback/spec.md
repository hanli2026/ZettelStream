## ADDED Requirements

### Requirement: 系统通过 Toast 通知提供操作反馈

系统 SHALL 在内容采集和写入过程中提供即时的视觉反馈，让用户了解操作状态和结果。

#### Scenario: 内容采集成功

- **WHEN** 用户成功通过右键菜单采集内容
- **AND** 内容已成功写入 Obsidian 库
- **THEN** 系统 SHALL 在页面右下角显示 Toast 通知
- **AND** 通知内容为"✓ 已保存到 2026-W08.md"
- **AND** Toast 通知 SHALL 在 3 秒后自动消失

#### Scenario: 内容采集失败

- **WHEN** 内容采集过程中发生错误（如网络问题、文件写入失败）
- **THEN** 系统 SHALL 在页面右下角显示 Toast 通知
- **AND** 通知内容为"✗ 保存失败：[错误原因]"
- **AND** Toast 通知 SHALL 在 5 秒后自动消失（比成功通知显示更久）

#### Scenario: 用户未授权

- **WHEN** 未授权的用户尝试采集内容
- **THEN** 系统 SHALL 显示 Toast 通知"请先点击扩展图标授权访问 Obsidian 库"
- **AND** Toast 通知 SHOULD 包含可点击的"立即授权"按钮
- **AND** Toast 通知 SHALL 在 5 秒后自动消失

#### Scenario: Toast 样式适配暗黑模式

- **WHEN** 网页处于暗黑模式
- **THEN** Toast 通知 SHALL 使用浅色背景和深色文字
- **AND** Toast 通知 SHALL 在暗黑背景下保持良好的可读性

#### Scenario: Toast 样式适配明亮模式

- **WHEN** 网页处于明亮模式
- **THEN** Toast 通知 SHALL 使用深色背景和浅色文字
- **AND** Toast 通知 SHALL 在明亮背景下保持良好的可读性

#### Scenario: 多个连续操作

- **WHEN** 用户在短时间内多次采集内容
- **THEN** 系统 SHALL 每次都显示新的 Toast 通知
- **AND** 新通知 SHALL 覆盖旧通知，避免通知堆叠
- **AND** 每个通知 SHALL 独立计时显示
