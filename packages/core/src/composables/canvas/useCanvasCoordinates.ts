/**
 * 画布坐标转换系统
 * 负责屏幕坐标与画布坐标之间的转换
 */
import { type Ref } from 'vue'
import { useAppStore } from '@core/stores/app'
import { useCanvasStore } from '@core/stores/canvas'

/**
 * 坐标转换 Composable
 * @param canvasContainerRef 画布容器 DOM 引用
 * @returns 坐标转换函数集合
 */
export function useCanvasCoordinates(canvasContainerRef: Ref<HTMLElement | undefined>) {
  const appStore = useAppStore()
  const canvasStore = useCanvasStore()

  /**
   * 容器内边距（固定值）
   * 画布在容器中有 32px 的内边距
   */
  const CONTAINER_PADDING = 32

  /**
   * 将鼠标 clientX 转换为画布坐标系中的 X
   *
   * 转换规则：
   * 1. 获取容器的位置信息（getBoundingClientRect）
   * 2. 计算鼠标相对于容器的位置（clientX - rect.left）
   * 3. 加上滚动偏移（scrollLeft）
   * 4. 减去容器内边距（32px）
   * 5. 除以缩放比例（zoomScale）
   * 6. 限制在画布宽度范围内（0 ~ canvas.width）
   *
   * @param clientX 鼠标在视口中的 X 坐标
   * @param clamped 是否限制在画布范围内，默认为 true
   * @returns 画布坐标系中的 X 坐标
   */
  const getCanvasX = (clientX: number, clamped = true): number => {
    const container = canvasContainerRef.value
    if (!container) return 0

    // 获取容器的位置信息
    const rect = container.getBoundingClientRect()

    // 计算鼠标相对于容器的位置
    const xInContainer = clientX - rect.left

    // 加上滚动偏移
    const xInContent = xInContainer + container.scrollLeft

    // 减去内边距并除以缩放比例
    const x = (xInContent - CONTAINER_PADDING) / appStore.zoomScale

    // 如果需要限制，则限制在画布宽度范围内
    if (clamped) {
      return Math.max(0, Math.min(canvasStore.canvas.width, x))
    }

    return x
  }

  /**
   * 将鼠标 clientY 转换为画布坐标系中的 Y
   *
   * 转换规则同 getCanvasX
   *
   * @param clientY 鼠标在视口中的 Y 坐标
   * @param clamped 是否限制在画布范围内，默认为 true
   * @returns 画布坐标系中的 Y 坐标
   */
  const getCanvasY = (clientY: number, clamped = true): number => {
    const container = canvasContainerRef.value
    if (!container) return 0

    // 获取容器的位置信息
    const rect = container.getBoundingClientRect()

    // 计算鼠标相对于容器的位置
    const yInContainer = clientY - rect.top

    // 加上滚动偏移
    const yInContent = yInContainer + container.scrollTop

    // 减去内边距并除以缩放比例
    const y = (yInContent - CONTAINER_PADDING) / appStore.zoomScale

    // 如果需要限制，则限制在画布高度范围内
    if (clamped) {
      return Math.max(0, Math.min(canvasStore.canvas.height, y))
    }

    return y
  }

  /**
   * 将画布坐标 X 转换为视口坐标 clientX
   * 反向转换，用于定位元素等场景
   *
   * @param canvasX 画布坐标系中的 X 坐标
   * @returns 视口中的 clientX 坐标
   */
  const getClientX = (canvasX: number): number => {
    const container = canvasContainerRef.value
    if (!container) return 0

    const rect = container.getBoundingClientRect()

    // 反向计算：画布坐标 * 缩放比例 + 内边距 - 滚动偏移 + 容器位置
    return canvasX * appStore.zoomScale + CONTAINER_PADDING - container.scrollLeft + rect.left
  }

  /**
   * 将画布坐标 Y 转换为视口坐标 clientY
   * 反向转换，用于定位元素等场景
   *
   * @param canvasY 画布坐标系中的 Y 坐标
   * @returns 视口中的 clientY 坐标
   */
  const getClientY = (canvasY: number): number => {
    const container = canvasContainerRef.value
    if (!container) return 0

    const rect = container.getBoundingClientRect()

    // 反向计算：画布坐标 * 缩放比例 + 内边距 - 滚动偏移 + 容器位置
    return canvasY * appStore.zoomScale + CONTAINER_PADDING - container.scrollTop + rect.top
  }

  return {
    getCanvasX,
    getCanvasY,
    getClientX,
    getClientY,
  }
}
