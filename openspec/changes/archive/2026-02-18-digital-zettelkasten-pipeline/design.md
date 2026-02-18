## Context

当前 Chrome 扩展生态系统已完全迁移到 Manifest V3，这要求我们使用 Service Worker 替代传统的 Background Pages。File System Access API 是相对较新的 Web API，仅在基于 Chromium 的浏览器（Chrome 86+、Edge 86+）中可用，这为浏览器扩展直接操作本地文件系统提供了可能。

本项目的核心挑战在于：
1. **权限持久化**：File System Access API 要求每次会话都重新授权，但通过 IndexedDB 存储目录句柄可以实现跨会话持久化
2. **Service Worker 限制**：Service Worker 生命周期短暂且不访问 DOM，需要精心设计消息传递机制
3. **跨脚本通信**：Background Script、Content Script 和 Popup 之间需要可靠的通信机制

## Goals / Non-Goals

**Goals:**
- 创建一个零摩擦的网页内容采集管道，让用户无需离开当前页面即可保存到 Obsidian
- 实现自动化的周度文件聚合，便于后续 AI 处理和知识图谱生成
- 提供清晰的视觉反馈，让用户了解操作状态
- 使用现代 Web API（File System Access API）实现文件系统直连，无需服务器中转

**Non-Goals:**
- 不支持跨浏览器（Firefox、Safari 不支持 File System Access API）
- 不实现冲突解决（多人同时写入同一文件）
- 不提供文件同步或版本控制功能
- 不支持自定义文件名或目录结构（固定为 Knowledge_Inbox/YYYY-Www.md）

## Decisions

### 决策 1：使用 File System Access API 而非 Chrome Native Messaging

**选择：** File System Access API (`showDirectoryPicker`, `FileSystemWritableFileStream`)

**原因：**
- **无需本地服务器**：Native Messaging 需要安装本地代理程序，增加部署复杂度
- **浏览器原生支持**：无需额外安装软件，扩展即装即用
- **更好的安全性**：用户明确授权访问特定目录，权限边界清晰
- **开发效率**：纯 Web 技术栈，无需编写 Native Messaging Host

**权衡：**
- **浏览器限制**：仅支持 Chromium 系浏览器（Chrome、Edge），不支持 Firefox、Safari
- **授权会话限制**：目录句柄在浏览器重启后可能失效，需要通过 IndexedDB 持久化缓解

**备选方案：** Chrome Native Messaging
- 需要用户安装本地代理程序（Python、Node.js 等）
- 可以支持所有操作系统和浏览器
- 部署复杂度高，用户体验差

---

### 决策 2：IndexedDB 存储目录句柄

**选择：** 使用 IndexedDB 存储通过 `showDirectoryPicker()` 获取的 `FileSystemDirectoryHandle`

**原因：**
- **跨会话持久化**：目录句柄可以存储并在后续会话中复用
- **异步 API**：与 File System Access API 的异步特性匹配
- **存储容量**：IndexedDB 可以存储大量结构化数据，包括复杂对象

**实现细节：**
```javascript
// 存储目录句柄
const dbRequest = indexedDB.open('ObsidianVaultDB', 1);
dbRequest.onsuccess = (event) => {
  const db = event.target.result;
  const transaction = db.transaction(['vaults'], 'readwrite');
  const store = transaction.objectStore('vaults');
  store.put(directoryHandle, 'primary-vault');
};
```

**权衡：**
- **句柄失效**：如果用户移动或删除了目录，存储的句柄会失效，需要重新授权
- **浏览器清理**：某些浏览器在存储空间不足时可能清理 IndexedDB

---

### 决策 3：Service Worker + Content Script 消息传递架构

**选择：** Background Script（Service Worker）作为中央协调器，Content Script 负责 DOM 操作

**架构图：**
```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│   Popup     │         │   Service    │         │   Content   │
│  (授权 UI)  │◄────────►│   Worker     │◄────────►│   Script    │
│             │  消息    │ (Background) │  消息    │ (DOM 操作)  │
└─────────────┘         └──────────────┘         └─────────────┘
                               │
                               │ File System Access API
                               ▼
                        ┌──────────────┐
                        │   IndexedDB  │
                        │  (持久化存储) │
                        └──────────────┘
```

**职责划分：**
- **Popup**：负责初始授权，显示授权状态
- **Service Worker**：
  - 监听右键菜单事件
  - 协调 Content Script 和存储层
  - 执行文件写入逻辑
  - 管理 IndexedDB
- **Content Script**：
  - 提取选中的 HTML 内容
  - 获取网页元数据（标题、URL）
  - 渲染 Toast 通知

**消息传递示例：**
```javascript
// Content Script 发送采集请求
chrome.runtime.sendMessage({
  type: 'CAPTURE_CONTENT',
  content: selectedHTML,
  metadata: { title, url }
});

// Service Worker 处理请求
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'CAPTURE_CONTENT') {
    handleContentCapture(message.content, message.metadata);
  }
});
```

**原因：**
- **清晰的关注点分离**：每个脚本负责自己的领域
- **符合 Manifest V3 规范**：Service Worker 是标准后台脚本模型
- **可靠性**：Service Worker 在浏览器后台稳定运行，不受页面生命周期影响

---

### 决策 4：Turndown 库进行 HTML 到 Markdown 转换

**选择：** Turndown（轻量级 JavaScript 库）

**原因：**
- **成熟稳定**：在 GitHub 有 10k+ stars，广泛使用
- **可配置**：支持自定义转换规则
- **体积小**：压缩后约 20KB，适合扩展打包
- **无依赖**：纯 JavaScript 实现，无需额外依赖

**集成方式：**
```javascript
import TurndownService from 'turndown';

const turndownService = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced'
});

const markdown = turndownService.turndown(htmlContent);
```

**备选方案：**
- **手工编写转换器**：开发成本高，难以覆盖所有 HTML 情况
- **marked + html-to-markdown**：依赖链更长，体积更大

---

### 决策 5：周度文件聚合（YYYY-Www.md）

**选择：** 按周聚合，文件名格式为 ISO 8601 周数（如 `2026-W08.md`）

**原因：**
- **适合人类工作流**：每周复盘是常见的时间管理策略
- **AI 处理友好**：周度文件便于 AI 插件（如 Smart Connections）批量生成知识图谱
- **文件数量可控**：每年约 52 个文件，易于管理

**ISO 周数计算：**
```javascript
function getISOWeek(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}
```

**文件内容格式：**
```markdown
# 2026-W08 知识碎片

---
- [第一条笔记内容]
**来源**：[网页标题](URL)
**元数据**：2026-02-18 10:30 | #ToSummarize

---
- [第二条笔记内容]
**来源**：[网页标题](URL)
**元数据**：2026-02-18 14:45 | #ToSummarize
```

---

### 决策 6：Toast 通知的轻量级实现

**选择：** 在 Content Script 中动态创建 DOM 元素，使用 CSS Transition 实现动画

**原因：**
- **无需外部依赖**：避免引入 Toast 库（如 toastr、Toastify）
- **完全可控**：自定义样式和行为，适配暗黑/明亮模式
- **性能优秀**：原生 DOM 操作，无额外开销

**实现示例：**
```javascript
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `zettelkasten-toast zettelkasten-toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  // 3 秒后移除
  setTimeout(() => {
    toast.classList.add('zettelkasten-toast-hiding');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}
```

**CSS 动画：**
```css
.zettelkasten-toast {
  position: fixed;
  bottom: 20px;
  right: 20px;
  padding: 12px 20px;
  border-radius: 8px;
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from { transform: translateY(100%); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
```

---

## Risks / Trade-offs

### 风险 1：File System Access API 兼容性

**风险：** 仅支持 Chromium 系浏览器，Firefox 和 Safari 用户无法使用

**缓解措施：**
- 在 Chrome Web Store 发布时明确标注系统要求
- 考虑未来添加降级方案（如下载 .md 文件让用户手动导入）

---

### 风险 2：目录句柄失效

**风险：** 用户移动或删除 Obsidian 库后，存储的目录句柄失效，导致无法写入

**缓解措施：**
- 在每次写入前验证句柄有效性
- 检测到句柄失效时，清除 IndexedDB 并提示用户重新授权
- 在 Popup 中显示当前授权状态（已授权/未授权/句柄失效）

---

### 风险 3：Service Worker 生命周期限制

**风险：** Service Worker 可能在空闲时被浏览器终止，导致长时间操作中断

**缓解措施：**
- 文件写入操作是同步的（在 Service Worker 活跃期间完成），不会被中断
- IndexedDB 读取操作快速且可靠
- 使用 `chrome.storage` API 持久化关键状态

---

### 风险 4：并发写入冲突

**风险：** 用户快速连续采集多条内容时，可能产生并发写入冲突

**缓解措施：**
- File System Access API 的 `createWritable()` 默认会独占文件句柄
- 在文件写入期间，后续请求会排队等待
- 考虑添加写入锁机制（使用 `chrome.storage` 作为分布式锁）

---

## Migration Plan

### 部署步骤

1. **本地开发测试**
   - 在 Chrome 中加载未打包的扩展（`chrome://extensions` → "加载已解压的扩展程序"）
   - 测试授权流程、内容采集、文件写入等核心功能

2. **Chrome Web Store 发布**
   - 准备扩展图标、截图、描述文案
   - 打包扩展为 .zip 文件
   - 提交到 Chrome Web Store 审核

3. **用户文档**
   - 编写安装指南（如何授权、如何使用）
   - 说明浏览器兼容性要求

### 回滚策略

- 如果发现严重 Bug，可以通过 Chrome Web Store 的"更新"功能推送修复版本
- 用户可以随时卸载扩展，不会影响本地 Obsidian 库
- IndexedDB 数据可以手动清除（`chrome://settings/content/siteData`）

---

## Open Questions

1. **是否支持多个 Obsidian 库？**
   - 当前设计仅支持单个主库（`primary-vault`）
   - 如果用户有多个 Obsidian 库，需要扩展数据模型

2. **是否需要支持批量采集？**
   - 当前设计一次采集一条内容
   - 如果用户想采集整页内容，需要额外的 UI 和逻辑

3. **是否需要支持自定义模板？**
   - 当前使用固定的笔记模板
   - 如果用户想自定义字段（如添加标签、分类），需要配置系统

4. **如何处理文件写入失败？**
   - 网络磁盘、权限问题可能导致写入失败
   - 需要明确的错误提示和重试机制
