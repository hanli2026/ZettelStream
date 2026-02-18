## ADDED Requirements

### Requirement: 用户可以授权访问 Obsidian 库

系统 SHALL 允许用户通过扩展弹窗授权访问其本地 Obsidian 库，并持久化保存目录句柄以供后续使用。

#### Scenario: 首次授权成功

- **WHEN** 用户点击扩展图标并选择 Obsidian 库目录
- **THEN** 系统 SHALL 调用 `showDirectoryPicker()` API 获取目录句柄
- **AND** 系统 SHALL 将目录句柄存储到 IndexedDB 数据库中
- **AND** 系统 SHALL 显示授权成功提示

#### Scenario: 授权被用户拒绝

- **WHEN** 用户在目录选择对话框中点击"取消"
- **THEN** 系统 SHALL 显示"需要授权才能使用"提示信息
- **AND** 系统 SHALL NOT 存储任何目录句柄

#### Scenario: 持久化句柄已存在

- **WHEN** 用户已成功授权并打开扩展弹窗
- **THEN** 系统 SHALL 从 IndexedDB 读取已存储的目录句柄
- **AND** 系统 SHALL 验证句柄是否仍然有效
- **AND** 系统 SHALL 显示当前授权状态（已授权/未授权）

#### Scenario: 目录句柄失效

- **WHEN** 存储的目录句柄对应的目录已被移动或删除
- **THEN** 系统 SHALL 检测到句柄无效
- **AND** 系统 SHALL 提示用户"目录已移动，请重新授权"
- **AND** 系统 SHALL 清除 IndexedDB 中的无效句柄
