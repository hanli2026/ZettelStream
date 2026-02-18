# 数字化卡片盒 - Digital Zettelkasten Pipeline

一个 Chrome 浏览器扩展，实现网页内容到 Obsidian 知识库的零摩擦采集管道。

---

## 🚀 快速开始（3 步上手）

### 第 1 步：安装扩展
1. 打开 Chrome，访问 `chrome://extensions/`
2. 启用"开发者模式"（右上角开关）
3. 点击"加载已解压的扩展程序"
4. 选择项目根目录

### 第 2 步：授权
1. 点击浏览器工具栏中的扩展图标
2. 点击"选择 Obsidian 库"
3. 选择您的 Obsidian 库文件夹
4. **在权限提示中点击"允许"**

### 第 3 步：使用
1. 在任意网页上选中文字
2. 右键点击 → "发送至 Obsidian 卡片盒"
3. 完成！内容已保存到 `Knowledge_Inbox/YYYY-Www.md`

**🎉 就这么简单！** 让您专注于思考，而不是复制粘贴。

---

## 📖 详细说明

### 功能特性

- ✅ 右键菜单快速采集网页内容
- ✅ 自动转换为 Markdown 格式
- ✅ 按周聚合到 `Knowledge_Inbox/YYYY-Www.md` 文件
- ✅ 无需服务器，直接写入本地文件系统
- ✅ 持久化授权，一次授权永久使用
- ✅ Toast 实时反馈

## 安装方法

### 1. 下载扩展

```bash
git clone <repository-url>
cd 浏览器插件
```

### 2. 加载到 Chrome

1. 打开 Chrome 浏览器
2. 访问 `chrome://extensions/`
3. 启用"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择项目根目录

### 3. 授权 Obsidian 库

1. 点击浏览器工具栏中的扩展图标
2. 点击"选择 Obsidian 库"按钮
3. 在弹出的文件选择器中选择您的 Obsidian 库目录
4. 授权完成！

## 使用方法

1. 在任何网页上选中要保存的文本内容
2. 右键点击选中的内容
3. 选择"发送至 Obsidian 卡片盒"
4. 内容会自动保存到 `Knowledge_Inbox/YYYY-Www.md` 文件

## 文件结构

```
浏览器插件/
├── manifest.json          # 扩展配置文件
├── package.json           # 项目配置
├── public/
│   └── popup.html         # 授权弹窗界面
├── src/
│   ├── background.js      # Service Worker（后台脚本）
│   ├── content.js         # Content Script（内容脚本）
│   ├── popup.js           # 弹窗逻辑
│   ├── storage.js         # IndexedDB 封装
│   ├── toast.css          # Toast 通知样式
│   └── turndown.js        # HTML → Markdown 转换库
└── icons/                 # 扩展图标
```

## 技术栈

- **Manifest V3**: 最新的 Chrome 扩展规范
- **File System Access API**: 直接访问本地文件系统
- **IndexedDB**: 持久化存储目录句柄
- **Turndown**: HTML 到 Markdown 转换
- **Service Worker**: 后台任务协调

## 笔记格式

每条保存的笔记会按照以下格式追加到周度文件中：

```markdown
---
- [选中的 Markdown 内容]
**来源**：[网页标题](URL)
**元数据**：2026-02-18 10:30 | #ToSummarize
```

`#ToSummarize` 标签可被 Obsidian AI 插件识别，用于自动化处理。

## 浏览器兼容性

- ✅ Chrome 86+
- ✅ Edge 86+
- ❌ Firefox（不支持 File System Access API）
- ❌ Safari（不支持 File System Access API）

## 开发计划

当前进度：核心功能已实现

- [x] 项目初始化
- [x] 目录授权模块
- [x] 内容采集模块
- [x] 文件系统操作
- [x] Toast 通知系统
- [x] 消息传递机制
- [x] 错误处理
- [ ] 本地测试
- [ ] 扩展图标设计
- [ ] Chrome Web Store 发布

## 许可证

MIT License

## 作者

数字化卡片盒项目组

---

**让思考成为主角，工具如影随形。**
