/**
 * Popup 授权界面逻辑
 * 处理用户授权和状态显示
 */

document.addEventListener('DOMContentLoaded', async () => {
  const authorizeBtn = document.getElementById('authorize-btn');
  const statusDiv = document.getElementById('status');
  const statusText = document.getElementById('status-text');
  const vaultInfo = document.getElementById('vault-info');
  const permissionHelp = document.getElementById('permission-help');

  console.log('[Popup] Popup loaded');

  // 检查当前授权状态
  await checkAuthorizationStatus();

  // 授权按钮点击事件
  authorizeBtn.addEventListener('click', handleAuthorization);

  /**
   * 检查授权状态并更新UI
   */
  async function checkAuthorizationStatus() {
    try {
      console.log('[Popup] Checking authorization status...');

      const handle = await getDirectoryHandle();

      if (!handle) {
        console.log('[Popup] No handle found, showing unauthorized');
        updateUI('unauthorized');
        return;
      }

      // 验证句柄是否仍然有效
      const isValid = await verifyDirectoryHandle(handle, false);

      if (isValid) {
        console.log('[Popup] Handle is valid');

        // 检查权限状态
        try {
          const permission = await handle.queryPermission({ mode: 'readwrite' });
          console.log('[Popup] Current permission status:', permission);

          if (permission === 'prompt') {
            // 权限是 prompt，显示帮助提示
            console.log('[Popup] Permission is prompt, showing help');
            updateUI('authorized', handle.name);
            permissionHelp.style.display = 'block';
          } else if (permission === 'granted') {
            // 权限已授予
            console.log('[Popup] Permission is granted');
            updateUI('authorized', handle.name);
            permissionHelp.style.display = 'none';
          }
        } catch (error) {
          console.error('[Popup] Error checking permission:', error);
          updateUI('authorized', handle.name);
          permissionHelp.style.display = 'none';
        }
      } else {
        // 句柄失效，清除并提示重新授权
        console.log('[Popup] Handle is invalid');
        await clearDirectoryHandle();
        updateUI('error', '目录已移动，请重新授权');
      }
    } catch (error) {
      console.error('[Popup] Error checking authorization:', error);
      updateUI('error', '检查授权状态时出错');
    }
  }

  /**
   * 处理授权流程
   */
  async function handleAuthorization() {
    try {
      authorizeBtn.disabled = true;
      authorizeBtn.textContent = '正在选择目录...';

      console.log('[Popup] Calling showDirectoryPicker...');

      // 调用 File System Access API
      const directoryHandle = await window.showDirectoryPicker({
        mode: 'readwrite',
        startIn: 'documents'
      });

      console.log('[Popup] Directory picked:', directoryHandle.name);

      // 保存目录句柄（不请求权限，让文件系统 API 在使用时处理）
      await saveDirectoryHandle(directoryHandle);

      // 更新UI
      updateUI('authorized', directoryHandle.name);
      permissionHelp.style.display = 'block';

      console.log('[Popup] Authorization successful:', directoryHandle.name);
    } catch (error) {
      // 用户取消授权
      if (error.name === 'AbortError') {
        console.log('[Popup] User cancelled authorization');
        updateUI('unauthorized');
      } else {
        console.error('[Popup] Authorization error:', error);
        updateUI('error', error.message || '授权失败，请重试');
      }
    } finally {
      authorizeBtn.disabled = false;
      authorizeBtn.textContent = '选择 Obsidian 库';
    }
  }

  /**
   * 更新UI显示
   * @param {string} status - 授权状态: 'authorized', 'unauthorized', 'error'
   * @param {string} message - 附加消息
   */
  function updateUI(status, message = '') {
    // 移除所有状态类
    statusDiv.classList.remove('authorized', 'unauthorized', 'error');

    // 添加当前状态类
    statusDiv.classList.add(status);

    // 更新状态文本
    switch (status) {
      case 'authorized':
        statusText.textContent = '已授权';
        vaultInfo.textContent = `📁 ${message}`;
        vaultInfo.style.display = 'block';
        authorizeBtn.textContent = '更换目录';
        break;
      case 'unauthorized':
        statusText.textContent = '未授权';
        vaultInfo.style.display = 'none';
        permissionHelp.style.display = 'none';
        authorizeBtn.textContent = '选择 Obsidian 库';
        break;
      case 'error':
        statusText.textContent = message || '授权失败';
        vaultInfo.style.display = 'none';
        permissionHelp.style.display = 'none';
        authorizeBtn.textContent = '重新授权';
        break;
    }
  }
});
