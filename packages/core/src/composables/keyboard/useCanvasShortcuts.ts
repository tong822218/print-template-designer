/**
 * 画布键盘快捷键系统
 * 处理各种键盘快捷键操作
 */
import { useCanvasStore } from '@core/stores/canvas'
import { useAppStore } from '@core/stores/app'

/**
 * 键盘快捷键 Composable
 * @returns 快捷键处理函数
 */
export function useCanvasShortcuts() {
  const canvasStore = useCanvasStore()
  const appStore = useAppStore()

  /**
   * 处理键盘快捷键
   *
   * 支持的快捷键：
   * - Ctrl/Cmd + C: 复制
   * - Ctrl/Cmd + V: 粘贴
   * - Ctrl/Cmd + X: 剪切
   * - Ctrl/Cmd + Z: 撤销
   * - Ctrl/Cmd + Shift + Z / Ctrl/Cmd + Y: 重做
   * - Delete / Backspace: 删除
   * - Ctrl/Cmd + Plus: 放大
   * - Ctrl/Cmd + Minus: 缩小
   * - Ctrl/Cmd + 0: 重置缩放为 100%
   * - Ctrl/Cmd + /: 显示帮助
   *
   * @param event 键盘事件
   */
  const handleKeydown = (event: KeyboardEvent) => {
    // 如果正在编辑文本，不触发快捷键
    const isEditing = document.querySelector('.text-element.is-editing')
    if (isEditing) return

    // 检查是否在输入框中
    const target = event.target as HTMLElement
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') {
      return
    }

    // 检测操作系统类型（使用 userAgent 替代已弃用的 platform）
    const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.userAgent)
    const cmdOrCtrl = isMac ? event.metaKey : event.ctrlKey

    // Ctrl/Cmd + C 复制
    if (cmdOrCtrl && event.key === 'c') {
      event.preventDefault()
      canvasStore.copySelectedElements()
      return
    }

    // Ctrl/Cmd + V 粘贴
    if (cmdOrCtrl && event.key === 'v') {
      event.preventDefault()
      canvasStore.pasteElements()
      return
    }

    // Ctrl/Cmd + X 剪切
    if (cmdOrCtrl && event.key === 'x') {
      event.preventDefault()
      canvasStore.copySelectedElements()
      canvasStore.deleteSelected()
      return
    }

    // Ctrl/Cmd + Z 撤销
    if (cmdOrCtrl && !event.shiftKey && event.key === 'z') {
      event.preventDefault()
      ;(canvasStore as any).undo()
      return
    }

    // Ctrl/Cmd + Shift + Z 或 Ctrl/Cmd + Y 重做
    if ((cmdOrCtrl && event.shiftKey && event.key === 'z') || (cmdOrCtrl && event.key === 'y')) {
      event.preventDefault()
      ;(canvasStore as any).redo()
      return
    }

    // Delete 或 Backspace 删除
    if ((event.key === 'Delete' || event.key === 'Backspace') && !cmdOrCtrl) {
      event.preventDefault()
      canvasStore.deleteSelected()
      return
    }

    // Ctrl/Cmd + Plus 放大
    if (cmdOrCtrl && (event.key === '=' || event.key === '+')) {
      event.preventDefault()
      const newZoom = Math.min(200, appStore.zoom + 25)
      appStore.setZoom(newZoom)
      return
    }

    // Ctrl/Cmd + Minus 缩小
    if (cmdOrCtrl && event.key === '-') {
      event.preventDefault()
      const newZoom = Math.max(25, appStore.zoom - 25)
      appStore.setZoom(newZoom)
      return
    }

    // Ctrl/Cmd + 0 重置为 100%
    if (cmdOrCtrl && event.key === '0') {
      event.preventDefault()
      appStore.setZoom(100)
      return
    }

    // Ctrl/Cmd + / 显示帮助
    if (cmdOrCtrl && event.key === '/') {
      event.preventDefault()
      // 触发自定义事件，由 TopToolbar 监听
      window.dispatchEvent(new CustomEvent('show-shortcuts-help'))
      return
    }
  }

  return {
    handleKeydown,
  }
}
