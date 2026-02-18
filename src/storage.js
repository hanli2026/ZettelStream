/**
 * 存储模块 - 使用 chrome.storage.local
 * 用于持久化存储 Obsidian 库的目录句柄
 * 注意：FileSystemDirectoryHandle 无法直接存储在 chrome.storage 中
 * 我们使用 IndexedDB 但确保在不同上下文中正确访问
 */

const DB_NAME = 'ObsidianVaultDB';
const DB_VERSION = 1;
const STORE_NAME = 'vaults';
const PRIMARY_KEY = 'primary-vault';

/**
 * 打开 IndexedDB 数据库
 * @returns {Promise<IDBDatabase>}
 */
async function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error('[Storage] Failed to open database:', request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      const db = request.result;
      console.log('[Storage] Database opened successfully');
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        console.log('[Storage] Creating object store:', STORE_NAME);
        db.createObjectStore(STORE_NAME);
      }
    };
  });
}

/**
 * 保存目录句柄到 IndexedDB
 * @param {FileSystemDirectoryHandle} directoryHandle - 目录句柄
 * @returns {Promise<void>}
 */
async function saveDirectoryHandle(directoryHandle) {
  try {
    console.log('[Storage] Attempting to save directory handle...');

    const db = await openDatabase();
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
      const request = store.put(directoryHandle, PRIMARY_KEY);

      request.onsuccess = () => {
        console.log('[Storage] ✓ Directory handle saved to IndexedDB');
        resolve();
      };

      request.onerror = () => {
        console.error('[Storage] ✗ Failed to save:', request.error);
        console.error('[Storage] Error name:', request.error.name);
        console.error('[Storage] Error message:', request.error.message);
        reject(request.error);
      };
    });
  } catch (error) {
    console.error('[Storage] ✗ Error in saveDirectoryHandle:', error);
    throw error;
  }
}

/**
 * 从 IndexedDB 读取目录句柄
 * @returns {Promise<FileSystemDirectoryHandle|null>}
 */
async function getDirectoryHandle() {
  try {
    console.log('[Storage] Attempting to get directory handle...');

    const db = await openDatabase();
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
      const request = store.get(PRIMARY_KEY);

      request.onsuccess = () => {
        const handle = request.result;
        if (handle) {
          console.log('[Storage] ✓ Directory handle retrieved from IndexedDB');
          console.log('[Storage] Handle type:', handle.constructor.name);
          resolve(handle);
        } else {
          console.log('[Storage] ✗ No directory handle found in IndexedDB');
          resolve(null);
        }
      };

      request.onerror = () => {
        console.error('[Storage] ✗ Failed to get directory handle:', request.error);
        reject(request.error);
      };
    });
  } catch (error) {
    console.error('[Storage] ✗ Error in getDirectoryHandle:', error);
    throw error;
  }
}

/**
 * 验证目录句柄是否仍然有效
 * @param {FileSystemDirectoryHandle} directoryHandle - 目录句柄
 * @param {boolean} requestPermissionIfNeeded - 是否在需要时请求权限（默认 false）
 * @returns {Promise<boolean>}
 */
async function verifyDirectoryHandle(directoryHandle, requestPermissionIfNeeded = false) {
  try {
    console.log('[Storage] Verifying directory handle...');

    // 尝试访问目录的权限状态
    const permission = await directoryHandle.queryPermission({ mode: 'readwrite' });
    console.log('[Storage] Permission status:', permission);

    if (permission === 'granted') {
      console.log('[Storage] ✓ Directory handle is valid and granted');
      return true;
    }

    // Service Worker 中无法请求权限，但在实际使用时浏览器会自动提示
    // 只要句柄存在（prompt 或 granted），就认为有效
    if (permission === 'prompt') {
      console.log('[Storage] ✓ Handle exists (permission will be requested on use)');
      return true;
    }

    console.log('[Storage] ✗ Permission denied');
    return false;
  } catch (error) {
    console.error('[Storage] ✗ Error verifying directory handle:', error);
    return false;
  }
}

/**
 * 清除目录句柄
 * @returns {Promise<void>}
 */
async function clearDirectoryHandle() {
  try {
    console.log('[Storage] Clearing directory handle...');

    const db = await openDatabase();
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
      const request = store.delete(PRIMARY_KEY);

      request.onsuccess = () => {
        console.log('[Storage] ✓ Directory handle cleared successfully');
        resolve();
      };

      request.onerror = () => {
        console.error('[Storage] ✗ Failed to clear directory handle:', request.error);
        reject(request.error);
      };
    });
  } catch (error) {
    console.error('[Storage] ✗ Error clearing directory handle:', error);
    throw error;
  }
}
