## ADDED Requirements

### Requirement: 系统将采集的内容追加到周度 Markdown 文件

系统 SHALL 根据当前日期计算 ISO 8601 周数，在 Obsidian 库的 Knowledge_Inbox 目录中创建或追加到对应的周度文件。

#### Scenario: 创建新的周度文件

- **WHEN** 系统首次写入某周的内容（如 2026-W08）
- **AND** Knowledge_Inbox 目录中不存在 `2026-W08.md` 文件
- **THEN** 系统 SHALL 在 Knowledge_Inbox 目录中创建 `2026-W08.md` 文件
- **AND** 系统 SHALL 在文件开头添加标题 `# 2026-W08 知识碎片`

#### Scenario: 追加到已存在的周度文件

- **WHEN** 系统写入某周的内容
- **AND** Knowledge_Inbox 目录中已存在对应的周度文件
- **THEN** 系统 SHALL 在文件末尾追加新的笔记内容
- **AND** 系统 SHALL 在追加前添加一个空行分隔

#### Scenario: 格式化单条笔记

- **WHEN** 系统准备写入一条笔记
- **THEN** 系统 SHALL 按以下格式组织内容：

```markdown
---
- [选中的 Markdown 正文]
**来源**：[网页标题](URL)
**元数据**：2026-02-18 10:30 | #ToSummarize
```

- **AND** 系统 SHALL 使用 ISO 8601 格式记录时间戳（YYYY-MM-DD HH:MM）
- **AND** 系统 SHALL 添加 `#ToSummarize` 标签供 AI 插件识别

#### Scenario: 计算 ISO 8601 周数

- **WHEN** 系统需要确定目标文件名
- **THEN** 系统 SHALL 根据当前日期计算 ISO 8601 周数
- **AND** 系统 SHALL 生成格式为 `YYYY-Www` 的文件名（如 2026-W08）
- **AND** 系统 SHALL 正确处理跨年的周数计算（如 2025-W53, 2026-W01）

#### Scenario: Knowledge_Inbox 目录不存在

- **WHEN** 用户授权的目录中不存在 Knowledge_Inbox 子目录
- **THEN** 系统 SHALL 自动创建 Knowledge_Inbox 目录
- **AND** 系统 SHALL 继续执行文件写入操作
