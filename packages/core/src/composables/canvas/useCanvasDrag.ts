/**
 * 画布拖拽系统
 * 处理单元素拖拽、多选拖拽和辅助线吸附
 */
import { ref, type ComputedRef } from 'vue'
import { useCanvasStore } from '@core/stores/canvas'
import { useAppStore } from '@core/stores/app'
import { useSmartGuides } from './useSmartGuides'
import type { Element } from '@core/types'

/**
 * 辅助线接口
 */
export interface Guides {
  h: number[]
  v: number[]
}

/**
 * 拖拽 Composable
 * @param guides 辅助线引用
 * @returns 拖拽相关函数和状态
 */
export function useCanvasDrag(guides: ComputedRef<Guides>) {
  const canvasStore = useCanvasStore()
  const appStore = useAppStore()

  // 初始化智能辅助线系统
  const { smartGuides, updateSmartGuides, clearSmartGuides } = useSmartGuides()

  /**
   * 是否正在拖拽
   */
  const isDragging = ref(false)

  /**
   * 正在拖拽的元素 ID
   */
  const dragElementId = ref<string>()

  /**
   * 鼠标相对于元素的偏移量
   */
  const dragOffset = ref({ x: 0, y: 0 })

  /**
   * 是否点击了元素（用于阻止框选）
   */
  const hasClickedElement = ref(false)

  /**
   * 是否已保存拖拽历史记录
   */
  const hasSavedDragHistory = ref(false)

  /**
   * 是否正在多选拖拽
   */
  const isDraggingMultiple = ref(false)

  /**
   * 多选拖拽时每个元素的偏移量
   */
  const multiDragOffset = ref<{ x: number; y: number }[]>([])

  /**
   * 是否已保存多选拖拽历史记录
   */
  const hasSavedMultiDragHistory = ref(false)

  /**
   * 吸附阈值（像素）
   */
  const SNAP_THRESHOLD = 5

  /**
   * 应用吸附逻辑
   *
   * 将元素位置吸附到最近的辅助线
   *
   * @param x 目标 X 坐标
   * @param y 目标 Y 坐标
   * @param element 元素对象
   * @returns 吸附后的坐标
   */
  const applySnapping = (x: number, y: number, element: Element) => {
    if (!appStore.showRuler) return { x, y }

    let newX = x
    let newY = y
    const { width, height } = element

    // 垂直吸附 (X轴) - 检查元素左边、右边、中心线是否靠近辅助线
    for (const guideX of guides.value.v) {
      if (Math.abs(newX - guideX) < SNAP_THRESHOLD) {
        newX = guideX
        break
      }
      if (Math.abs(newX + width - guideX) < SNAP_THRESHOLD) {
        newX = guideX - width
        break
      }
      if (Math.abs(newX + width / 2 - guideX) < SNAP_THRESHOLD) {
        newX = guideX - width / 2
        break
      }
    }

    // 水平吸附 (Y轴) - 检查元素顶边、底边、中心线是否靠近辅助线
    for (const guideY of guides.value.h) {
      if (Math.abs(newY - guideY) < SNAP_THRESHOLD) {
        newY = guideY
        break
      }
      if (Math.abs(newY + height - guideY) < SNAP_THRESHOLD) {
        newY = guideY - height
        break
      }
      if (Math.abs(newY + height / 2 - guideY) < SNAP_THRESHOLD) {
        newY = guideY - height / 2
        break
      }
    }

    return { x: newX, y: newY }
  }

  /**
   * 开始拖拽单个元素
   *
   * @param event 鼠标事件
   * @param elementId 元素 ID
   */
  const startElementDrag = (event: MouseEvent, elementId: string) => {
    event.stopPropagation()
    event.preventDefault()

    // 检查元素是否被锁定
    const element = canvasStore.canvas.elements.find(el => el.id === elementId)
    if (element?.locked) {
      // 锁定的元素不能被拖拽，但仍可以被选中
      canvasStore.setSelectedElements([elementId])
      return
    }

    // 记录点击了元素（阻止框选）
    hasClickedElement.value = true

    // 设置选中元素
    canvasStore.setSelectedElements([elementId])

    // 记录拖拽状态
    isDragging.value = true
    dragElementId.value = elementId
    hasSavedDragHistory.value = false

    // 计算鼠标相对于元素的偏移
    if (element) {
      dragOffset.value = {
        x: event.clientX / appStore.zoomScale - element.x,
        y: event.clientY / appStore.zoomScale - element.y,
      }
    }
  }

  /**
   * 开始多选拖拽
   *
   * @param event 鼠标事件
   */
  const startMultiDrag = (event: MouseEvent) => {
    event.stopPropagation()
    event.preventDefault()

    const selectedElements = canvasStore.selectedElements
    if (selectedElements.length === 0) return

    // 检查是否有锁定的元素
    const hasLockedElement = selectedElements.some(el => el.locked)
    if (hasLockedElement) return

    isDraggingMultiple.value = true
    hasSavedMultiDragHistory.value = false

    // 计算每个元素相对于鼠标的偏移
    multiDragOffset.value = selectedElements.map(element => ({
      x: event.clientX / appStore.zoomScale - element.x,
      y: event.clientY / appStore.zoomScale - element.y,
    }))
  }

  /**
   * 处理单元素拖拽移动
   *
   * @param event 鼠标移动事件
   */
  const handleDragMove = (event: MouseEvent) => {
    if (!dragElementId.value) return

    if (!hasSavedDragHistory.value) {
      canvasStore.saveToHistory()
      hasSavedDragHistory.value = true
    }

    let newX = event.clientX / appStore.zoomScale - dragOffset.value.x
    let newY = event.clientY / appStore.zoomScale - dragOffset.value.y

    const element = canvasStore.canvas.elements.find(el => el.id === dragElementId.value)
    if (element) {
      // 先应用标尺辅助线吸附
      const snapped = applySnapping(newX, newY, element)
      newX = snapped.x
      newY = snapped.y

      // 再应用智能辅助线吸附（元素间对齐）
      const smartSnapped = updateSmartGuides(element, newX, newY)
      newX = smartSnapped.x
      newY = smartSnapped.y
    }

    // 所有元素（包括直线）都使用相同的方式更新位置
    if (element) {
      canvasStore.updateElementWithoutHistory(dragElementId.value, {
        x: newX,
        y: newY,
      })
    }
  }

  /**
   * 处理多选拖拽移动
   *
   * @param event 鼠标移动事件
   */
  const handleMultiDragMove = (event: MouseEvent) => {
    if (!hasSavedMultiDragHistory.value) {
      canvasStore.saveToHistory()
      hasSavedMultiDragHistory.value = true
    }

    const selectedElements = canvasStore.selectedElements

    // 批量更新所有选中元素的位置
    selectedElements.forEach((element, index) => {
      const offset = multiDragOffset.value[index]
      if (!offset) return

      const newX = event.clientX / appStore.zoomScale - offset.x
      const newY = event.clientY / appStore.zoomScale - offset.y

      canvasStore.updateElementWithoutHistory(element.id, {
        x: newX,
        y: newY,
      })
    })
  }

  /**
   * 统一处理拖拽移动（包括单元素和多选）
   *
   * @param event 鼠标移动事件
   */
  const handleMove = (event: MouseEvent) => {
    // 处理单元素拖拽
    if (isDragging.value && dragElementId.value) {
      handleDragMove(event)
    }

    // 处理多选拖拽
    if (isDraggingMultiple.value) {
      handleMultiDragMove(event)
    }
  }

  /**
   * 结束所有拖拽操作
   */
  const endDrag = () => {
    isDragging.value = false
    dragElementId.value = undefined
    hasSavedDragHistory.value = false
    isDraggingMultiple.value = false
    multiDragOffset.value = []
    hasSavedMultiDragHistory.value = false

    // 清除智能辅助线
    clearSmartGuides()
  }

  return {
    isDragging,
    dragElementId,
    isDraggingMultiple,
    hasClickedElement,
    smartGuides,
    startElementDrag,
    startMultiDrag,
    handleMove,
    endDrag,
  }
}
