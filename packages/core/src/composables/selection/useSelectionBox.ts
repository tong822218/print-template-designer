/**
 * 框选功能的 Composable
 * 提供在画布上拖拽框选多个元素的功能
 */
import { ref, computed } from 'vue'
import type { Element } from '@core/types'

/**
 * 框选区域状态
 */
interface SelectionRect {
  startX: number
  startY: number
  currentX: number
  currentY: number
  width: number
  height: number
}

/**
 * 框选功能 Hook
 */
export function useSelectionBox(
  canvasRef: { value: HTMLElement | undefined },
  zoomScale: { value: number }
) {
  // 是否正在框选
  const isSelecting = ref(false)

  // 框选区域
  const selectionRect = ref<SelectionRect>({
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
    width: 0,
    height: 0,
  })

  /**
   * 开始框选
   */
  const startSelection = (startX: number, startY: number) => {
    isSelecting.value = true
    selectionRect.value = {
      startX,
      startY,
      currentX: startX,
      currentY: startY,
      width: 0,
      height: 0,
    }
  }

  /**
   * 更新框选区域
   */
  const updateSelection = (currentX: number, currentY: number) => {
    if (!isSelecting.value) return

    const rect = selectionRect.value
    rect.currentX = currentX
    rect.currentY = currentY
    rect.width = Math.abs(currentX - rect.startX)
    rect.height = Math.abs(currentY - rect.startY)
  }

  /**
   * 结束框选并返回选中的元素
   */
  const endSelection = (elements: Element[]) => {
    if (!isSelecting.value) return []

    const selectedIds = getElementsInSelection(elements)
    isSelecting.value = false
    selectionRect.value = {
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0,
      width: 0,
      height: 0,
    }

    return selectedIds
  }

  /**
   * 获取框选区域内的元素
   */
  const getElementsInSelection = (elements: Element[]) => {
    if (!canvasRef.value) return []

    const rect = selectionRect.value
    if (rect.width < 5 && rect.height < 5) {
      // 框选区域太小，不视为有效框选
      return []
    }

    // 计算框选区域的实际边界（考虑缩放）
    const scale = zoomScale.value
    const x = Math.min(rect.startX, rect.currentX) / scale
    const y = Math.min(rect.startY, rect.currentY) / scale
    const width = rect.width / scale
    const height = rect.height / scale

    // 找出所有与框选区域相交的元素
    const selectedIds: string[] = []
    elements.forEach(element => {
      if (isElementInSelection(element, x, y, width, height)) {
        selectedIds.push(element.id)
      }
    })

    return selectedIds
  }

  /**
   * 判断元素是否在框选区域内
   */
  const isElementInSelection = (
    element: Element,
    selectionX: number,
    selectionY: number,
    selectionWidth: number,
    selectionHeight: number
  ) => {
    // 元素的边界
    const elementLeft = element.x
    const elementTop = element.y
    const elementRight = element.x + element.width
    const elementBottom = element.y + element.height

    // 框选区域的边界
    const selectionLeft = selectionX
    const selectionTop = selectionY
    const selectionRight = selectionX + selectionWidth
    const selectionBottom = selectionY + selectionHeight

    // 判断是否有交集（至少50%的面积在框选区域内）
    const intersectionLeft = Math.max(elementLeft, selectionLeft)
    const intersectionTop = Math.max(elementTop, selectionTop)
    const intersectionRight = Math.min(elementRight, selectionRight)
    const intersectionBottom = Math.min(elementBottom, selectionBottom)

    // 如果没有交集
    if (intersectionLeft >= intersectionRight || intersectionTop >= intersectionBottom) {
      return false
    }

    // 计算交集面积
    const intersectionArea =
      (intersectionRight - intersectionLeft) * (intersectionBottom - intersectionTop)

    // 计算元素面积
    const elementArea = element.width * element.height

    // 至少50%的面积在框选区域内
    return intersectionArea >= elementArea * 0.5
  }

  /**
   * 取消框选
   */
  const cancelSelection = () => {
    isSelecting.value = false
    selectionRect.value = {
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0,
      width: 0,
      height: 0,
    }
  }

  /**
   * 框选区域的样式
   */
  const selectionBoxStyle = computed(() => {
    const rect = selectionRect.value
    const x = Math.min(rect.startX, rect.currentX)
    const y = Math.min(rect.startY, rect.currentY)

    return {
      left: `${x}px`,
      top: `${y}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
    }
  })

  return {
    isSelecting,
    selectionRect,
    selectionBoxStyle,
    startSelection,
    updateSelection,
    endSelection,
    cancelSelection,
  }
}
