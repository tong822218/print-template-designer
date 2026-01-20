/**
 * 画布标尺系统
 * 负责标尺刻度生成和滚动同步
 */
import { ref, computed, type Ref } from 'vue'
import { useElementSize } from '@vueuse/core'
import { useAppStore } from '@/stores/app'
import { useCanvasStore } from '@/stores/canvas'
import { useConfig } from '@/composables/useConfig'

/**
 * 标尺刻度项
 */
export interface TickItem {
  pos: number
  isMajor: boolean
  label?: string
}

/**
 * 标尺 Composable
 * @param panelRef 画布面板 DOM 引用
 * @returns 标尺相关函数和状态
 */
export function useCanvasRuler(panelRef: Ref<HTMLElement | undefined>) {
  const appStore = useAppStore()
  const canvasStore = useCanvasStore()
  const { rulerConfig } = useConfig()

  // 获取面板尺寸
  const { width: panelWidth, height: panelHeight } = useElementSize(panelRef)

  /**
   * 标尺起始位置
   * startX/startY 代表画布内容在标尺容器坐标系中的偏移
   */
  const startX = ref(0)
  const startY = ref(0)

  /**
   * 生成标尺刻度
   *
   * 算法说明：
   * - 以画布的左上角为 (0, 0)
   * - startX/startY 代表画布内容在标尺容器坐标系中的偏移
   * - 结合 zoomScale 将"画布坐标"映射到"标尺像素坐标"
   *
   * @param axis 坐标轴（'x' 或 'y'）
   * @returns 刻度数组
   */
  const buildTicks = (axis: 'x' | 'y'): TickItem[] => {
    const zoom = appStore.zoomScale
    const size = axis === 'x' ? canvasStore.canvas.width : canvasStore.canvas.height
    const THICKNESS = rulerConfig.value.thickness
    const rulerSize = Math.max(
      0,
      (axis === 'x' ? panelWidth.value : panelHeight.value) - (appStore.showRuler ? THICKNESS : 0)
    )
    const start = axis === 'x' ? startX.value : startY.value

    // 刻度步长（次要和主要）
    const minorStep = rulerConfig.value.minorStep
    const majorStep = rulerConfig.value.majorStep

    // 计算可见范围的单位
    const minUnit = Math.max(0, Math.floor((0 - start) / zoom / minorStep) * minorStep)
    const maxUnit = Math.min(size, Math.ceil((rulerSize - start) / zoom / minorStep) * minorStep)

    // 生成刻度
    const ticks: TickItem[] = []
    for (let u = minUnit; u <= maxUnit; u += minorStep) {
      const pos = start + u * zoom
      const isMajor = u % majorStep === 0
      ticks.push({
        pos,
        isMajor,
        label: isMajor ? String(u) : undefined,
      })
    }

    return ticks
  }

  /**
   * 水平标尺刻度
   */
  const horizontalTicks = computed(() => buildTicks('x'))

  /**
   * 垂直标尺刻度
   */
  const verticalTicks = computed(() => buildTicks('y'))

  /**
   * 初始化标尺位置
   *
   * 在组件挂载时调用，设置标尺的初始起始位置
   *
   * @param container 画布容器 DOM 元素
   */
  const initializeRulerPosition = (container: HTMLElement) => {
    // 计算画布在容器中的偏移（画布居中后的空白区域）
    const containerWidth = container.clientWidth
    const containerHeight = container.clientHeight
    const canvasWidth = canvasStore.canvas.width * appStore.zoomScale
    const canvasHeight = canvasStore.canvas.height * appStore.zoomScale

    // 画布偏移量（居中时的空白区域）
    const offsetX = Math.max(0, (containerWidth - canvasWidth) / 2)
    const offsetY = Math.max(0, (containerHeight - canvasHeight) / 2)

    // 标尺0点位置 = 画布偏移 - 滚动偏移
    startX.value = offsetX - container.scrollLeft
    startY.value = offsetY - container.scrollTop
  }

  /**
   * 处理滚动事件
   *
   * 当画布滚动时，更新标尺的起始位置
   *
   * 现在画布是居中显示的，需要计算画布在容器中的偏移量
   *
   * @param e 滚动事件
   */
  const handleScroll = (e: Event) => {
    const target = e.currentTarget as HTMLElement

    // 计算画布在容器中的偏移（画布居中后的空白区域）
    const containerWidth = target.clientWidth
    const containerHeight = target.clientHeight
    const canvasWidth = canvasStore.canvas.width * appStore.zoomScale
    const canvasHeight = canvasStore.canvas.height * appStore.zoomScale

    // 画布偏移量（居中时的空白区域）
    const offsetX = Math.max(0, (containerWidth - canvasWidth) / 2)
    const offsetY = Math.max(0, (containerHeight - canvasHeight) / 2)

    // 标尺0点位置 = 画布偏移 - 滚动偏移
    startX.value = offsetX - target.scrollLeft
    startY.value = offsetY - target.scrollTop
  }

  return {
    startX,
    startY,
    horizontalTicks,
    verticalTicks,
    initializeRulerPosition,
    handleScroll,
    THICKNESS: rulerConfig.value.thickness,
  }
}
