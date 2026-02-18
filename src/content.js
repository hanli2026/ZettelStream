/**
 * Content Script - 内容采集和用户反馈
 * 负责提取网页内容、转换为 Markdown、显示 Toast 通知
 */

console.log('[Content] Content script loading...');

// 全局变量存储 Turndown 实例
let turndownService = null;

/**
 * 简单的 HTML 到 Markdown 转换器
 * 不依赖外部库，避免 CSP 问题
 */
class SimpleTurndown {
  constructor() {
    this.rules = [
      { pattern: /<h1[^>]*>(.*?)<\/h1>/gi, replacement: '# $1\n\n' },
      { pattern: /<h2[^>]*>(.*?)<\/h2>/gi, replacement: '## $1\n\n' },
      { pattern: /<h3[^>]*>(.*?)<\/h3>/gi, replacement: '### $1\n\n' },
      { pattern: /<h4[^>]*>(.*?)<\/h4>/gi, replacement: '#### $1\n\n' },
      { pattern: /<strong[^>]*>(.*?)<\/strong>/gi, replacement: '**$1**' },
      { pattern: /<b[^>]*>(.*?)<\/b>/gi, replacement: '**$1**' },
      { pattern: /<em[^>]*>(.*?)<\/em>/gi, replacement: '*$1*' },
      { pattern: /<i[^>]*>(.*?)<\/i>/gi, replacement: '*$1*' },
      { pattern: /<code[^>]*>(.*?)<\/code>/gi, replacement: '`$1`' },
      { pattern: /<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, replacement: '[$2]($1)' },
      { pattern: /<p[^>]*>(.*?)<\/p>/gi, replacement: '$1\n\n' },
      { pattern: /<br[^>]*>/gi, replacement: '\n' },
      { pattern: /<li[^>]*>(.*?)<\/li>/gi, replacement: '- $1\n' },
      { pattern: /<\/ul[^>]*>/gi, replacement: '\n' },
      { pattern: /<\/ol[^>]*>/gi, replacement: '\n' },
      { pattern: /<blockquote[^>]*>(.*?)<\/blockquote>/gi, replacement: '> $1\n\n' },
      { pattern: /<div[^>]*>/gi, replacement: '' },
      { pattern: /<\/div[^>]*>/gi, replacement: '\n' },
      { pattern: /<span[^>]*>(.*?)<\/span>/gi, replacement: '$1' },
    ];
  }

  /**
   * 转换 HTML 到 Markdown
   * @param {string} html - HTML 字符串
   * @returns {string} Markdown 字符串
   */
  turndown(html) {
    let markdown = html;

    // 移除脚本和样式
    markdown = markdown.replace(/<script[^>]*>.*?<\/script>/gis, '');
    markdown = markdown.replace(/<style[^>]*>.*?<\/style>/gis, '');

    // 应用转换规则
    for (const rule of this.rules) {
      markdown = markdown.replace(rule.pattern, rule.replacement);
    }

    // 清理多余的空行
    markdown = markdown.replace(/\n{3,}/g, '\n\n');

    // 解码 HTML 实体
    const textArea = document.createElement('textarea');
    textArea.innerHTML = markdown;
    markdown = textArea.value;

    return markdown.trim();
  }
}

/**
 * 初始化 Content Script
 */
function initializeContentScript() {
  try {
    // 初始化转换器
    turndownService = new SimpleTurndown();
    console.log('[Content] ✓ Turndown service initialized');

    // 监听来自 Background Script 的消息
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      console.log('[Content] Received message:', message.type);

      if (message.type === 'EXTRACT_CONTENT') {
        handleContentExtraction()
          .then(result => sendResponse({ success: true, data: result }))
          .catch(error => {
            console.error('[Content] Extraction error:', error);
            sendResponse({ success: false, error: error.message });
          });
        return true; // 保持消息通道开启
      }

      if (message.type === 'SHOW_TOAST') {
        showToast(message.message, message.toastType);
        sendResponse({ success: true });
      }
    });

    console.log('[Content] ✓ Message listener initialized');
    console.log('[Content] Content script initialized');
  } catch (error) {
    console.error('[Content] ✗ Initialization error:', error);
  }
}

/**
 * 处理内容提取
 * @returns {Promise<Object>} 提取的内容对象
 */
async function handleContentExtraction() {
  try {
    // 检查转换器是否已初始化
    if (!turndownService) {
      throw new Error('转换服务未初始化，请刷新页面后重试');
    }

    // 获取用户选中的内容
    const selection = window.getSelection();
    const selectedHTML = selection.toString();

    if (!selectedHTML || selectedHTML.trim() === '') {
      throw new Error('请先选中要保存的文本内容');
    }

    // 获取网页元数据
    const metadata = extractPageMetadata();

    // 转换为 Markdown
    const markdownContent = turndownService.turndown(selectedHTML);

    console.log('[Content] Content extracted:', {
      content: markdownContent.substring(0, 50) + '...',
      metadata
    });

    return {
      content: markdownContent,
      metadata: metadata
    };
  } catch (error) {
    console.error('[Content] Error extracting content:', error);
    throw error;
  }
}

/**
 * 提取网页元数据
 * @returns {Object} 包含标题和 URL 的对象
 */
function extractPageMetadata() {
  const title = document.title || '未知标题';
  const url = window.location.href;

  return {
    title,
    url,
    timestamp: new Date().toISOString()
  };
}

/**
 * 显示 Toast 通知
 * @param {string} message - 通知消息
 * @param {string} type - 通知类型: 'success', 'error'
 */
function showToast(message, type = 'success') {
  // 移除已存在的 Toast
  const existingToast = document.querySelector('.zettelkasten-toast');
  if (existingToast) {
    existingToast.remove();
  }

  // 创建 Toast 元素
  const toast = document.createElement('div');
  toast.className = `zettelkasten-toast zettelkasten-toast-${type}`;
  toast.textContent = message;

  // 添加到页面
  document.body.appendChild(toast);

  // 根据类型设置显示时长
  const duration = type === 'success' ? 3000 : 5000;

  // 自动消失
  setTimeout(() => {
    toast.classList.add('zettelkasten-toast-hiding');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.remove();
      }
    }, 300);
  }, duration);
}

// 开始初始化
initializeContentScript();
