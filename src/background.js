/**
 * Background Service Worker
 * 负责右键菜单管理、消息协调、文件系统操作
 */

// 导入 storage 模块
importScripts('storage.js');

// 扩展安装时注册右键菜单
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'save-to-obsidian',
    title: '发送至 Obsidian 卡片盒',
    contexts: ['selection']
  });

  console.log('[Background] Extension installed, context menu registered');
});

// 监听右键菜单点击事件
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'save-to-obsidian') {
    await handleContentCapture(tab.id, tab.url);
  }
});

/**
 * 处理内容捕获流程
 * @param {number} tabId - 标签页 ID
 * @param {string} url - 页面 URL
 */
async function handleContentCapture(tabId, url) {
  try {
    console.log('[Background] Starting content capture...');
    console.log('[Background] URL:', url);

    // 检查是否是特殊页面（无法注入 Content Script）
    if (url.startsWith('chrome://') || url.startsWith('chrome-extension://') || url.startsWith('edge://')) {
      console.warn('[Background] Cannot capture content on special pages');
      // 尝试显示提示（可能会失败，但不影响主流程）
      try {
        await chrome.tabs.sendMessage(tabId, {
          type: 'SHOW_TOAST',
          message: '无法在系统页面上使用，请在普通网页上试一试',
          toastType: 'error'
        });
      } catch (e) {
        // 忽略错误
      }
      return;
    }

    // 检查授权状态
    const directoryHandle = await getDirectoryHandle();

    if (!directoryHandle) {
      // 未授权，发送提示到 Content Script
      try {
        await chrome.tabs.sendMessage(tabId, {
          type: 'SHOW_TOAST',
          message: '请先点击扩展图标授权访问 Obsidian 库',
          toastType: 'error'
        });
      } catch (error) {
        console.error('[Background] Failed to send unauthorized message:', error);
      }
      return;
    }

    // 验证句柄有效性（不请求权限，让文件系统 API 在使用时处理）
    const isValid = await verifyDirectoryHandle(directoryHandle, false);

    if (!isValid) {
      // 句柄失效或权限被拒绝
      await clearDirectoryHandle();
      try {
        await chrome.tabs.sendMessage(tabId, {
          type: 'SHOW_TOAST',
          message: '目录已移动，请点击扩展图标重新授权',
          toastType: 'error'
        });
      } catch (error) {
        console.error('[Background] Failed to send invalid handle message:', error);
      }
      return;
    }

    // 从 Content Script 提取内容
    let response;
    try {
      response = await chrome.tabs.sendMessage(tabId, {
        type: 'EXTRACT_CONTENT'
      });
    } catch (error) {
      console.error('[Background] Failed to send message to content script:', error);
      throw new Error('Content script 未响应，请刷新页面后重试');
    }

    if (!response.success) {
      throw new Error(response.error);
    }

    // 写入文件
    const weekNumber = getISOWeek(new Date());
    const fileName = `${weekNumber}.md`;

    await saveToObsidian(directoryHandle, response.data, fileName);

    // 显示成功提示
    try {
      await chrome.tabs.sendMessage(tabId, {
        type: 'SHOW_TOAST',
        message: `✓ 已保存到 ${fileName}`,
        toastType: 'success'
      });
    } catch (error) {
      console.error('[Background] Failed to send success message:', error);
    }

    console.log('[Background] Content saved successfully');
  } catch (error) {
    console.error('[Background] Error in content capture:', error);

    // 显示错误提示
    try {
      await chrome.tabs.sendMessage(tabId, {
        type: 'SHOW_TOAST',
        message: `✗ 保存失败：${error.message}`,
        toastType: 'error'
      });
    } catch (msgError) {
      console.error('[Background] Failed to send error message:', msgError);
      // 如果连错误消息都发不出去，说明 Content Script 没有加载
      console.error('[Background] Please refresh the page and try again');
    }
  }
}

/**
 * 保存内容到 Obsidian
 * @param {FileSystemDirectoryHandle} vaultHandle - Obsidian 库句柄
 * @param {Object} data - 包含内容和元数据的对象
 * @param {string} fileName - 目标文件名
 */
async function saveToObsidian(vaultHandle, data, fileName) {
  try {
    console.log('[Background] Starting file save process...');

    // 首先检查权限状态
    const permission = await vaultHandle.queryPermission({ mode: 'readwrite' });
    console.log('[Background] Current permission status:', permission);

    if (permission === 'prompt') {
      console.log('[Background] Permission is prompt, browser will request permission during file access');
      // 不在这里请求权限，让浏览器在文件操作时自动处理
    } else if (permission === 'denied') {
      throw new Error('访问被拒绝，请点击扩展图标重新授权');
    }

    // 获取或创建 Knowledge_Inbox 目录
    let inboxHandle;
    try {
      console.log('[Background] Getting Knowledge_Inbox directory...');
      // 这里会触发权限请求（如果需要）
      inboxHandle = await vaultHandle.getDirectoryHandle('Knowledge_Inbox');
      console.log('[Background] ✓ Knowledge_Inbox directory accessed');
    } catch (error) {
      if (error.name === 'NotFoundError') {
        console.log('[Background] Creating Knowledge_Inbox directory...');
        inboxHandle = await vaultHandle.getDirectoryHandle('Knowledge_Inbox', { create: true });
        console.log('[Background] ✓ Knowledge_Inbox directory created');
      } else if (error.name === 'NotAllowedError') {
        throw new Error('没有文件访问权限。请点击扩展图标，然后点击右键菜单再次尝试。浏览器会弹出权限提示，请点击"允许"。');
      } else {
        throw error;
      }
    }

    // 获取或创建周文件
    let fileHandle;
    let fileContent = '';

    try {
      console.log('[Background] Getting file:', fileName);
      fileHandle = await inboxHandle.getFileHandle(fileName);
      // 文件已存在，读取现有内容
      const existingFile = await fileHandle.getFile();
      fileContent = await existingFile.text();
      console.log('[Background] Existing file loaded, size:', fileContent.length);
    } catch (error) {
      if (error.name === 'NotFoundError') {
        // 文件不存在，创建新文件
        console.log('[Background] Creating new file:', fileName);
        fileHandle = await inboxHandle.getFileHandle(fileName, { create: true });
        fileContent = `# ${fileName.replace('.md', '')} 知识碎片\n\n`;
      } else if (error.name === 'NotAllowedError') {
        throw new Error('没有文件写入权限。请点击扩展图标，然后点击右键菜单再次尝试。浏览器会弹出权限提示，请点击"允许"。');
      } else {
        throw error;
      }
    }

    // 格式化笔记内容
    const noteContent = formatNote(data);
    console.log('[Background] Note content formatted, length:', noteContent.length);

    // 追加内容
    const newContent = fileContent + noteContent + '\n';

    // 写入文件
    console.log('[Background] Writing to file...');
    const writable = await fileHandle.createWritable();
    await writable.write(newContent);
    await writable.close();

    console.log('[Background] ✓ File saved successfully:', fileName);
  } catch (error) {
    console.error('[Background] ✗ Error saving to Obsidian:', error);
    console.error('[Background] Error name:', error.name);
    console.error('[Background] Error message:', error.message);

    if (error.name === 'NotAllowedError') {
      throw new Error('需要文件访问权限。请再试一次，在弹出的权限提示中点击"允许"。');
    }
    throw new Error(`文件写入失败：${error.message}`);
  }
}

/**
 * 格式化笔记内容
 * @param {Object} data - 包含内容和元数据的对象
 * @returns {string} 格式化的笔记内容
 */
function formatNote(data) {
  const { content, metadata } = data;
  const timestamp = formatTimestamp(metadata.timestamp);

  return `---
- ${content}
**来源**：[${metadata.title}](${metadata.url})
**元数据**：${timestamp} | #ToSummarize`;
}

/**
 * 格式化时间戳
 * @param {string} isoString - ISO 8601 时间字符串
 * @returns {string} 格式化的时间戳
 */
function formatTimestamp(isoString) {
  const date = new Date(isoString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

/**
 * 计算 ISO 8601 周数
 * @param {Date} date - 日期对象
 * @returns {string} ISO 周数字符串 (YYYY-Www)
 */
function getISOWeek(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);

  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

console.log('[Background] Service worker initialized');
