/**
 * 画布标尺系统
 * 负责标尺刻度生成和滚动同步
 */
import { ref, computed, type Ref } from 'vue'
import { useElementSize } from '@vueuse/core'
import { useAppStore } from '@/stores/app'
import { useCanvasStore } from '@/stores/canvas'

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

  // 获取面板尺寸
  const { width: panelWidth, height: panelHeight } = useElementSize(panelRef)

  /**
   * 标尺起始位置
   * startX/startY 代表画布内容在标尺容器坐标系中的偏移
   */
  const startX = ref(0)
  const startY = ref(0)

  /**
   * 标尺厚度（固定值）
   */
  const THICKNESS = 20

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
    const rulerSize = Math.max(
      0,
      (axis === 'x' ? panelWidth.value : panelHeight.value) - (appStore.showRuler ? THICKNESS : 0)
    )
    const start = axis === 'x' ? startX.value : startY.value

    // 刻度步长（次要和主要）
    const minorStep = 10
    const majorStep = 50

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
   * 处理滚动事件
   *
   * 当画布滚动时，更新标尺的起始位置
   *
   * @param e 滚动事件
   */
  const handleScroll = (e: Event) => {
    const target = e.currentTarget as HTMLElement
    // 32 是 canvas-wrapper 的 padding ($spacing-xl)
    startX.value = 32 - target.scrollLeft
    startY.value = 32 - target.scrollTop
  }

  return {
    startX,
    startY,
    horizontalTicks,
    verticalTicks,
    handleScroll,
    THICKNESS,
  }
}
