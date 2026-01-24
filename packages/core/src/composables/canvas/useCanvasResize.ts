/**
 * 画布调整大小系统
 * 处理元素尺寸调整（含表格列宽/行高调整）
 */
import { ref } from 'vue'
import { useCanvasStore } from '@core/stores/canvas'
import { useAppStore } from '@core/stores/app'
import { ElementType } from '@core/types'

/**
 * 调整大小起始数据
 */
export interface ResizeStartData {
  elementId: string
  direction: string
  startX: number
  startY: number
}

/**
 * 调整大小初始状态
 */
export interface ResizeStartSize {
  width: number
  height: number
  x: number
  y: number
  directionX: number
  directionY: number
}

/**
 * 列宽调整状态
 */
export interface ResizingColumnState {
  elementId: string
  columnIndex: number
  startX: number
  initialWidth: number
  initialColumnWidths: number[]
}

/**
 * 行高调整状态
 */
export interface ResizingRowState {
  elementId: string
  rowIndex: number
  startY: number
  initialHeight: number
  initialRowHeights: number[]
}

/**
 * 调整大小 Composable
 * @returns 调整大小相关函数和状态
 */
export function useCanvasResize() {
  const canvasStore = useCanvasStore()
  const appStore = useAppStore()

  /**
   * 是否正在调整大小
   */
  const isResizing = ref(false)

  /**
   * 正在调整大小的元素 ID
   */
  const resizeElementId = ref<string>()

  /**
   * 调整大小方向
   * 可能值: 'top', 'right', 'bottom', 'left', 'top-left', 'top-right', 'bottom-left', 'bottom-right', 'start', 'end'
   */
  const resizeDirection = ref<string>()

  /**
   * 调整大小开始时的元素状态
   */
  const resizeStartSize = ref<ResizeStartSize>({
    width: 0,
    height: 0,
    x: 0,
    y: 0,
    directionX: 0, // 直线方向的单位向量X
    directionY: 0, // 直线方向的单位向量Y
  })

  /**
   * 调整大小开始时的鼠标位置
   */
  const resizeStartPos = ref({ x: 0, y: 0 })

  /**
   * 是否已保存调整大小历史记录
   */
  const hasSavedResizeHistory = ref(false)

  /**
   * 正在调整列宽的表格状态
   */
  const resizingColumn = ref<ResizingColumnState | null>(null)

  /**
   * 正在调整行高的表格状态
   */
  const resizingRow = ref<ResizingRowState | null>(null)

  /**
   * 开始调整元素大小
   *
   * @param data 调整大小起始数据
   */
  const startResize = (data: ResizeStartData) => {
    const element = canvasStore.canvas.elements.find(el => el.id === data.elementId)
    if (!element || element.locked) return

    isResizing.value = true
    resizeElementId.value = data.elementId
    resizeDirection.value = data.direction
    hasSavedResizeHistory.value = false

    resizeStartSize.value = {
      width: element.width,
      height: element.height,
      x: element.x,
      y: element.y,
      directionX: 0,
      directionY: 0,
    }

    resizeStartPos.value = { x: data.startX, y: data.startY }
  }

  /**
   * 开始调整表格列宽
   *
   * @param data 列宽调整起始数据
   */
  const startColumnResize = (data: {
    elementId: string
    columnIndex: number
    startX: number
  }) => {
    const element = canvasStore.canvas.elements.find(
      el => el.id === data.elementId
    ) as import('@core/types').TableElement

    if (!element || !element.columnWidths) return

    resizingColumn.value = {
      ...data,
      initialWidth: element.columnWidths[data.columnIndex],
      initialColumnWidths: [...element.columnWidths],
    }
  }

  /**
   * 开始调整表格行高
   *
   * @param data 行高调整起始数据
   */
  const startRowResize = (data: {
    elementId: string
    rowIndex: number
    startY: number
  }) => {
    const element = canvasStore.canvas.elements.find(
      el => el.id === data.elementId
    ) as import('@core/types').TableElement

    if (!element || !element.rowHeights) return

    resizingRow.value = {
      ...data,
      initialHeight: element.rowHeights[data.rowIndex],
      initialRowHeights: [...element.rowHeights],
    }
  }

  /**
   * 处理元素调整大小移动
   *
   * 包含普通元素调整和直线元素特殊处理
   *
   * @param event 鼠标移动事件
   */
  const handleResizeMove = (event: MouseEvent) => {
    if (!resizeElementId.value) return

    if (!hasSavedResizeHistory.value) {
      canvasStore.saveToHistory()
      hasSavedResizeHistory.value = true
    }

    const deltaX = (event.clientX - resizeStartPos.value.x) / appStore.zoomScale
    const deltaY = (event.clientY - resizeStartPos.value.y) / appStore.zoomScale

    const direction = resizeDirection.value || ''
    const updates: Partial<import('@core/types').Element> = {}

    // 检查是否是直线元素
    const element = canvasStore.canvas.elements.find(el => el.id === resizeElementId.value)
    if (element?.type === ElementType.LINE) {
      // 直线元素：改变长度或位置
      const startWidth = resizeStartSize.value.width

      // 计算直线方向的单位向量
      const angle = ((element.rotation || 0) * Math.PI) / 180
      const dirX = Math.cos(angle)
      const dirY = Math.sin(angle)

      // 将鼠标移动投影到直线方向上
      const projection = deltaX * dirX + deltaY * dirY

      if (direction === 'start') {
        const canvasWidth = canvasStore.canvas.width
        const canvasHeight = canvasStore.canvas.height

        const lineStartX = resizeStartSize.value.x
        const lineStartY = resizeStartSize.value.y

        const endX = lineStartX + startWidth * dirX
        const endY = lineStartY + startWidth * dirY

        const desiredWidth = startWidth - projection

        let tMin = 10
        let tMax = Infinity

        /**
         * 应用轴约束
         * 计算直线在画布边界内的有效范围
         */
        const applyAxisConstraint = (
          endCoord: number,
          dirCoord: number,
          min: number,
          max: number
        ) => {
          if (dirCoord === 0) {
            if (endCoord < min || endCoord > max) {
              tMin = 1
              tMax = 0
            }
            return
          }

          const a = (endCoord - max) / dirCoord
          const b = (endCoord - min) / dirCoord
          const axisMin = Math.min(a, b)
          const axisMax = Math.max(a, b)

          tMin = Math.max(tMin, axisMin)
          tMax = Math.min(tMax, axisMax)
        }

        applyAxisConstraint(endX, dirX, 0, canvasWidth)
        applyAxisConstraint(endY, dirY, 0, canvasHeight)

        if (tMin <= tMax) {
          const nextWidth = Math.min(tMax, Math.max(tMin, desiredWidth))
          updates.width = nextWidth
          updates.x = endX - nextWidth * dirX
          updates.y = endY - nextWidth * dirY
        } else {
          const newX = lineStartX + projection * dirX
          const newY = lineStartY + projection * dirY
          const newWidth = desiredWidth

          updates.x = Math.max(0, Math.min(canvasWidth, newX))
          updates.y = Math.max(0, Math.min(canvasHeight, newY))
          updates.width = Math.max(10, newWidth)
        }
      } else {
        // 拖动终点：起点不变，只改变长度
        updates.width = Math.max(10, startWidth + projection)
      }
    } else {
      // 常规元素调整大小
      // 根据方向调整大小和位置
      if (direction.includes('right')) {
        updates.width = Math.max(20, resizeStartSize.value.width + deltaX)
      }
      if (direction.includes('left')) {
        const newWidth = Math.max(20, resizeStartSize.value.width - deltaX)
        updates.width = newWidth
        updates.x = resizeStartSize.value.x + (resizeStartSize.value.width - newWidth)
      }
      if (direction.includes('bottom')) {
        updates.height = Math.max(20, resizeStartSize.value.height + deltaY)
      }
      if (direction.includes('top')) {
        const newHeight = Math.max(20, resizeStartSize.value.height - deltaY)
        updates.height = newHeight
        updates.y = resizeStartSize.value.y + (resizeStartSize.value.height - newHeight)
      }
    }

    canvasStore.updateElementWithoutHistory(resizeElementId.value, updates)
  }

  /**
   * 处理表格列宽调整移动
   *
   * @param event 鼠标移动事件
   */
  const handleColumnResizeMove = (event: MouseEvent) => {
    if (!resizingColumn.value) return

    if (!hasSavedResizeHistory.value) {
      canvasStore.saveToHistory()
      hasSavedResizeHistory.value = true
    }

    const deltaX = (event.clientX - resizingColumn.value.startX) / appStore.zoomScale
    const element = canvasStore.canvas.elements.find(
      el => el.id === resizingColumn.value?.elementId
    ) as import('@core/types').TableElement

    if (element && resizingColumn.value.initialColumnWidths) {
      const newColumnWidths = [...resizingColumn.value.initialColumnWidths]
      newColumnWidths[resizingColumn.value.columnIndex] = Math.max(
        30,
        resizingColumn.value.initialWidth + deltaX
      )

      canvasStore.updateElementWithoutHistory(resizingColumn.value.elementId, {
        columnWidths: newColumnWidths,
      })

      // 更新总宽度
      const totalWidth = newColumnWidths.reduce((a, b) => a + b, 0)
      canvasStore.updateElementWithoutHistory(resizingColumn.value.elementId, {
        width: totalWidth,
      })
    }
  }

  /**
   * 处理表格行高调整移动
   *
   * @param event 鼠标移动事件
   */
  const handleRowResizeMove = (event: MouseEvent) => {
    if (!resizingRow.value) return

    if (!hasSavedResizeHistory.value) {
      canvasStore.saveToHistory()
      hasSavedResizeHistory.value = true
    }

    const deltaY = (event.clientY - resizingRow.value.startY) / appStore.zoomScale
    const element = canvasStore.canvas.elements.find(
      el => el.id === resizingRow.value?.elementId
    ) as import('@core/types').TableElement

    if (element && resizingRow.value.initialRowHeights) {
      const newRowHeights = [...resizingRow.value.initialRowHeights]
      newRowHeights[resizingRow.value.rowIndex] = Math.max(
        30,
        resizingRow.value.initialHeight + deltaY
      )

      canvasStore.updateElementWithoutHistory(resizingRow.value.elementId, {
        rowHeights: newRowHeights,
      })

      // 更新总高度
      const totalHeight = newRowHeights.reduce((a, b) => a + b, 0)
      canvasStore.updateElementWithoutHistory(resizingRow.value.elementId, {
        height: totalHeight,
      })
    }
  }

  /**
   * 统一处理调整大小移动（包括元素、列宽、行高）
   *
   * @param event 鼠标移动事件
   */
  const handleMove = (event: MouseEvent) => {
    // 处理元素调整大小
    if (isResizing.value) {
      handleResizeMove(event)
    }

    // 处理列宽调整
    if (resizingColumn.value) {
      handleColumnResizeMove(event)
    }

    // 处理行高调整
    if (resizingRow.value) {
      handleRowResizeMove(event)
    }
  }

  /**
   * 结束所有调整大小操作
   */
  const endResize = () => {
    isResizing.value = false
    resizeElementId.value = undefined
    resizeDirection.value = undefined
    hasSavedResizeHistory.value = false

    // 重置列宽/行高调整状态
    resizingColumn.value = null
    resizingRow.value = null
  }

  return {
    isResizing,
    resizeElementId,
    resizingColumn,
    resizingRow,
    startResize,
    startColumnResize,
    startRowResize,
    handleMove,
    endResize,
  }
}
