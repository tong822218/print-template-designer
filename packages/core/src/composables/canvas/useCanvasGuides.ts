/**
 * 画布辅助线系统
 * 管理辅助线的添加、删除、拖拽等功能
 */
import { ref, computed } from 'vue'
import { useCanvasStore } from '@core/stores/canvas'
import { useAppStore } from '@core/stores/app'

/**
 * 画布 wrapper 的 padding 值
 * 需要与 CanvasPanel.vue 中的 .canvas-wrapper 的 padding 保持一致
 */
const WRAPPER_PADDING = 32

/**
 * 坐标转换接口
 */
interface Coordinates {
  getCanvasX: (clientX: number, clamped?: boolean) => number
  getCanvasY: (clientY: number, clamped?: boolean) => number
}

/**
 * 拖拽中的辅助线状态
 */
interface DraggingGuide {
  axis: 'x' | 'y'
  index: number
}

/**
 * 辅助线状态
 */
interface Guides {
  h: number[]
  v: number[]
}

/**
 * 辅助线 Composable
 * @param coordinates 坐标转换系统
 * @returns 辅助线相关函数和状态
 */
export function useCanvasGuides(coordinates: Coordinates) {
  const canvasStore = useCanvasStore()
  const appStore = useAppStore()

  /**
   * 辅助线状态
   * 从 canvasStore 读取，支持撤销/重做
   */
  const guides = computed<Guides>({
    get: () => canvasStore.canvas.guides || { h: [], v: [] },
    set: val => canvasStore.updateGuides(val),
  })

  /**
   * 正在拖拽的辅助线
   */
  const draggingGuide = ref<DraggingGuide | null>(null)

  /**
   * 是否已保存拖拽历史记录
   */
  const hasSavedGuideHistory = ref(false)

  /**
   * 添加垂直辅助线
   *
   * @param clientX 鼠标在视口中的 X 坐标
   */
  const addVerticalGuide = (clientX: number) => {
    const x = Math.round(coordinates.getCanvasX(clientX))
    const current = guides.value

    // 避免重复添加相同位置的辅助线
    if (current.v.includes(x)) return

    // 添加新辅助线并排序
    guides.value = {
      h: current.h,
      v: [...current.v, x].sort((a, b) => a - b),
    }
  }

  /**
   * 添加水平辅助线
   *
   * @param clientY 鼠标在视口中的 Y 坐标
   */
  const addHorizontalGuide = (clientY: number) => {
    const y = Math.round(coordinates.getCanvasY(clientY))
    const current = guides.value

    // 避免重复添加相同位置的辅助线
    if (current.h.includes(y)) return

    // 添加新辅助线并排序
    guides.value = {
      h: [...current.h, y].sort((a, b) => a - b),
      v: current.v,
    }
  }

  /**
   * 从标尺区域点击添加辅助线
   *
   * @param axis 坐标轴（'x' 表示水平标尺，添加垂直线；'y' 表示垂直标尺，添加水平线）
   * @param event 鼠标事件
   */
  const handleRulerClick = (axis: 'x' | 'y', event: MouseEvent) => {
    const canvasContainer = document.querySelector('.canvas-container') as HTMLElement
    if (!canvasContainer) return

    // 获取 wrapper 元素
    const wrapper = canvasContainer.firstElementChild as HTMLElement
    if (!wrapper) return

    const zoom = appStore.zoomScale

    // 获取 wrapper 相对于容器的位置（与 useCanvasRuler 中的逻辑一致）
    const wrapperRect = wrapper.getBoundingClientRect()
    const containerRect = canvasContainer.getBoundingClientRect()

    // 画布内容左上角相对于容器的位置
    const canvasLeftInContainer = wrapperRect.left - containerRect.left
    const canvasTopInContainer = wrapperRect.top - containerRect.top

    // 标尺0点位置 = 画布内容在容器中的位置 + wrapper padding - 滚动偏移
    const rulerStartX = canvasLeftInContainer + WRAPPER_PADDING - canvasContainer.scrollLeft
    const rulerStartY = canvasTopInContainer + WRAPPER_PADDING - canvasContainer.scrollTop

    if (axis === 'x') {
      // 点击水平标尺（顶部），添加垂直辅助线
      const ruler = event.currentTarget as HTMLElement
      const rulerRect = ruler.getBoundingClientRect()

      // 计算从标尺左边缘到点击位置的距离
      const clickOffsetInRuler = event.clientX - rulerRect.left

      // 点击位置相对于0刻度的距离
      const clickFromZero = clickOffsetInRuler - rulerStartX

      // 转换为画布坐标（除以缩放比例）
      const canvasX = clickFromZero / zoom

      // 添加辅助线
      const x = Math.round(canvasX)
      const current = guides.value
      if (!current.v.includes(x)) {
        guides.value = {
          h: current.h,
          v: [...current.v, x].sort((a, b) => a - b),
        }
      }
      return
    }

    // 点击垂直标尺（左侧），添加水平辅助线
    const ruler = event.currentTarget as HTMLElement
    const rulerRect = ruler.getBoundingClientRect()

    // 计算从标尺上边缘到点击位置的距离
    const clickOffsetInRuler = event.clientY - rulerRect.top

    // 点击位置相对于0刻度的距离
    const clickFromZero = clickOffsetInRuler - rulerStartY

    // 转换为画布坐标（除以缩放比例）
    const canvasY = clickFromZero / zoom

    // 添加辅助线
    const y = Math.round(canvasY)
    const current = guides.value
    if (!current.h.includes(y)) {
      guides.value = {
        h: [...current.h, y].sort((a, b) => a - b),
        v: current.v,
      }
    }
  }

  /**
   * 开始拖拽辅助线
   *
   * @param axis 坐标轴
   * @param index 辅助线索引
   */
  const startGuideDrag = (axis: 'x' | 'y', index: number) => {
    draggingGuide.value = { axis, index }
    hasSavedGuideHistory.value = false
  }

  /**
   * 更新辅助线位置（拖拽中）
   *
   * @param event 鼠标事件
   */
  const handleGuideDragMove = (event: MouseEvent) => {
    if (!draggingGuide.value) return

    // 拖拽开始时保存历史记录
    if (!hasSavedGuideHistory.value) {
      canvasStore.saveToHistory()
      hasSavedGuideHistory.value = true
    }

    const canvasContainer = document.querySelector('.canvas-container') as HTMLElement
    if (!canvasContainer) return

    // 获取 wrapper 元素
    const wrapper = canvasContainer.firstElementChild as HTMLElement
    if (!wrapper) return

    const zoom = appStore.zoomScale
    const current = guides.value

    // 获取 wrapper 相对于容器的位置（与 useCanvasRuler 中的逻辑一致）
    const wrapperRect = wrapper.getBoundingClientRect()
    const containerRect = canvasContainer.getBoundingClientRect()

    // 画布内容左上角相对于容器的位置
    const canvasLeftInContainer = wrapperRect.left - containerRect.left
    const canvasTopInContainer = wrapperRect.top - containerRect.top

    // 标尺0点位置 = 画布内容在容器中的位置 + wrapper padding - 滚动偏移
    const rulerStartX = canvasLeftInContainer + WRAPPER_PADDING - canvasContainer.scrollLeft
    const rulerStartY = canvasTopInContainer + WRAPPER_PADDING - canvasContainer.scrollTop

    if (draggingGuide.value.axis === 'x') {
      // 更新垂直辅助线位置
      // 获取鼠标在画布容器中的位置
      const xInContainer = event.clientX - containerRect.left

      // 计算相对于标尺0刻度的距离
      const clickFromZero = xInContainer - rulerStartX

      // 转换为画布坐标
      const canvasX = clickFromZero / zoom
      const x = Math.round(canvasX)

      const nextV = [...current.v]
      nextV[draggingGuide.value.index] = x
      canvasStore.updateGuidesWithoutHistory({ h: current.h, v: nextV })
      return
    }

    // 更新水平辅助线位置
    // 获取鼠标在画布容器中的位置
    const yInContainer = event.clientY - containerRect.top

    // 计算相对于标尺0刻度的距离
    const clickFromZero = yInContainer - rulerStartY

    // 转换为画布坐标
    const canvasY = clickFromZero / zoom
    const y = Math.round(canvasY)

    const nextH = [...current.h]
    nextH[draggingGuide.value.index] = y
    canvasStore.updateGuidesWithoutHistory({ h: nextH, v: current.v })
  }

  /**
   * 结束拖拽辅助线
   *
   * 清理超出画布范围的辅助线
   */
  const endGuideDrag = () => {
    if (!draggingGuide.value) {
      hasSavedGuideHistory.value = false
      return
    }

    // 如果有拖拽操作，过滤掉超出画布范围的辅助线
    if (hasSavedGuideHistory.value) {
      const current = guides.value
      const nextH = current.h.filter(y => y >= 0 && y <= canvasStore.canvas.height)
      const nextV = current.v.filter(x => x >= 0 && x <= canvasStore.canvas.width)

      canvasStore.updateGuidesWithoutHistory({
        h: Array.from(new Set(nextH)).sort((a, b) => a - b),
        v: Array.from(new Set(nextV)).sort((a, b) => a - b),
      })
    }

    draggingGuide.value = null
    hasSavedGuideHistory.value = false
  }

  /**
   * 删除辅助线
   *
   * @param axis 坐标轴
   * @param index 辅助线索引
   */
  const removeGuide = (axis: 'x' | 'y', index: number) => {
    const current = guides.value

    if (axis === 'x') {
      const nextV = current.v.filter((_, i) => i !== index)
      guides.value = { h: current.h, v: nextV }
      return
    }

    const nextH = current.h.filter((_, i) => i !== index)
    guides.value = { h: nextH, v: current.v }
  }

  return {
    guides,
    draggingGuide,
    addVerticalGuide,
    addHorizontalGuide,
    handleRulerClick,
    startGuideDrag,
    handleGuideDragMove,
    endGuideDrag,
    removeGuide,
  }
}

/**
 * 导出类型，供其他模块使用
 */
export type { DraggingGuide, Guides, Coordinates }
