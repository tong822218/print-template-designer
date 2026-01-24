/**
 * 画布缩放系统
 * 处理滚轮缩放功能
 */
import { useAppStore } from '@core/stores/app'

/**
 * 缩放 Composable
 * @returns 缩放相关函数
 */
export function useCanvasZoom() {
  const appStore = useAppStore()

  /**
   * 处理鼠标滚轮缩放事件
   *
   * 缩放规则：
   * - 必须按住 Ctrl/Cmd 键才触发缩放
   * - 向上滚动（deltaY < 0）：放大 +25%
   * - 向下滚动（deltaY > 0）：缩小 -25%
   * - 缩放范围：25% - 200%
   *
   * @param event 滚轮事件
   */
  const handleWheel = (event: WheelEvent) => {
    // 检测操作系统类型（使用 userAgent 替代已弃用的 platform）
    const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.userAgent)
    const cmdOrCtrl = isMac ? event.metaKey : event.ctrlKey

    // 必须按住 Ctrl/Cmd 键才触发缩放
    if (!cmdOrCtrl) return

    // 阻止默认滚动行为
    event.preventDefault()

    // 计算新的缩放比例（每次±25%）
    const delta = event.deltaY > 0 ? -25 : 25
    const newZoom = Math.max(25, Math.min(200, appStore.zoom + delta))

    // 应用新的缩放比例
    appStore.setZoom(newZoom)
  }

  return {
    handleWheel,
  }
}
