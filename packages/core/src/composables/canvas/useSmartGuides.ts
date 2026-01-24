/**
 * 智能辅助线系统
 * 在拖拽元素时，自动显示与相邻元素的对齐辅助线
 */
import { ref } from 'vue'
import { useCanvasStore } from '@core/stores/canvas'
import type { Element } from '@core/types'

/**
 * 对齐辅助线类型
 */
export type SmartGuideLine = {
  axis: 'x' | 'y' // 'x' 表示垂直线（X轴对齐），'y' 表示水平线（Y轴对齐）
  position: number // 画布坐标位置
  type: 'left' | 'right' | 'top' | 'bottom' | 'center-h' | 'center-v' // 对齐类型
}

/**
 * 智能辅助线状态
 */
export interface SmartGuides {
  lines: SmartGuideLine[]
}

/**
 * 吸附阈值（像素）
 * 当元素距离对齐位置小于此值时，显示辅助线并吸附
 */
const ALIGN_THRESHOLD = 5

/**
 * 智能辅助线 Composable
 * @returns 智能辅助线相关函数和状态
 */
export function useSmartGuides() {
  const canvasStore = useCanvasStore()

  /**
   * 当前显示的智能辅助线
   */
  const smartGuides = ref<SmartGuideLine[]>([])

  /**
   * 获取元素的关键位置点
   * @param element 元素对象
   * @returns 关键位置点（左、右、顶、底、水平中心、垂直中心）
   */
  const getElementKeyPoints = (element: Element) => {
    const { x, y, width = 0, height = 0 } = element
    return {
      left: x,
      right: x + width,
      top: y,
      bottom: y + height,
      centerX: x + width / 2,
      centerY: y + height / 2,
    }
  }

  /**
   * 检测拖拽元素与其他元素的对齐关系
   * @param draggingElement 正在拖拽的元素
   * @param targetX 目标 X 坐标
   * @param targetY 目标 Y 坐标
   * @returns 检测到的对齐辅助线和吸附后的坐标
   */
  const detectAlignment = (
    draggingElement: Element,
    targetX: number,
    targetY: number
  ): { guides: SmartGuideLine[]; snappedX: number; snappedY: number } => {
    // 创建临时元素对象用于检测
    const tempElement = { ...draggingElement, x: targetX, y: targetY }
    const draggingPoints = getElementKeyPoints(tempElement)

    // 获取所有其他可见元素
    const otherElements = canvasStore.canvas.elements.filter(
      el => el.id !== draggingElement.id && el.visible !== false
    )

    const guides: SmartGuideLine[] = []
    let snappedX = targetX
    let snappedY = targetY

    // 检测 X 轴对齐（垂直辅助线）
    for (const other of otherElements) {
      const otherPoints = getElementKeyPoints(other)

      // 检测左边对齐
      if (Math.abs(draggingPoints.left - otherPoints.left) < ALIGN_THRESHOLD) {
        guides.push({
          axis: 'x',
          position: otherPoints.left,
          type: 'left',
        })
        snappedX = otherPoints.left
      }

      // 检测右边对齐
      if (Math.abs(draggingPoints.right - otherPoints.right) < ALIGN_THRESHOLD) {
        guides.push({
          axis: 'x',
          position: otherPoints.right,
          type: 'right',
        })
        snappedX = otherPoints.right - (draggingElement.width || 0)
      }

      // 检测水平中心对齐
      if (Math.abs(draggingPoints.centerX - otherPoints.centerX) < ALIGN_THRESHOLD) {
        guides.push({
          axis: 'x',
          position: otherPoints.centerX,
          type: 'center-h',
        })
        snappedX = otherPoints.centerX - (draggingElement.width || 0) / 2
      }
    }

    // 检测 Y 轴对齐（水平辅助线）
    for (const other of otherElements) {
      const otherPoints = getElementKeyPoints(other)

      // 检测顶边对齐
      if (Math.abs(draggingPoints.top - otherPoints.top) < ALIGN_THRESHOLD) {
        guides.push({
          axis: 'y',
          position: otherPoints.top,
          type: 'top',
        })
        snappedY = otherPoints.top
      }

      // 检测底边对齐
      if (Math.abs(draggingPoints.bottom - otherPoints.bottom) < ALIGN_THRESHOLD) {
        guides.push({
          axis: 'y',
          position: otherPoints.bottom,
          type: 'bottom',
        })
        snappedY = otherPoints.bottom - (draggingElement.height || 0)
      }

      // 检测垂直中心对齐
      if (Math.abs(draggingPoints.centerY - otherPoints.centerY) < ALIGN_THRESHOLD) {
        guides.push({
          axis: 'y',
          position: otherPoints.centerY,
          type: 'center-v',
        })
        snappedY = otherPoints.centerY - (draggingElement.height || 0) / 2
      }
    }

    // 去重：同一位置的多条辅助线只保留一条
    const uniqueGuides = guides.filter((guide, index, self) =>
      index === self.findIndex(g =>
        g.axis === guide.axis &&
        g.position === guide.position
      )
    )

    return {
      guides: uniqueGuides,
      snappedX,
      snappedY,
    }
  }

  /**
   * 更新智能辅助线（在拖拽时调用）
   * @param draggingElement 正在拖拽的元素
   * @param targetX 目标 X 坐标
   * @param targetY 目标 Y 坐标
   * @returns 吸附后的坐标
   */
  const updateSmartGuides = (
    draggingElement: Element | null,
    targetX: number,
    targetY: number
  ): { x: number; y: number } => {
    if (!draggingElement) {
      smartGuides.value = []
      return { x: targetX, y: targetY }
    }

    const result = detectAlignment(draggingElement, targetX, targetY)
    smartGuides.value = result.guides

    return {
      x: result.snappedX,
      y: result.snappedY,
    }
  }

  /**
   * 清除智能辅助线
   */
  const clearSmartGuides = () => {
    smartGuides.value = []
  }

  return {
    smartGuides,
    updateSmartGuides,
    clearSmartGuides,
  }
}
