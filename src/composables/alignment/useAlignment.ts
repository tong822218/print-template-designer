/**
 * 对齐功能的 Composable
 * 提供多种对齐和分布操作
 */
import type { Element } from '@/types'

export type AlignmentType =
  | 'left'        // 左对齐
  | 'center-h'    // 水平居中
  | 'right'       // 右对齐
  | 'top'         // 顶部对齐
  | 'center-v'    // 垂直居中
  | 'bottom'      // 底部对齐
  | 'dist-h'      // 水平分布
  | 'dist-v'      // 垂直分布

/**
 * 对齐工具类
 */
export class AlignmentService {
  /**
   * 左对齐
   */
  static alignLeft(elements: Element[]): Partial<Element>[] {
    if (elements.length < 2) return []
    const minX = Math.min(...elements.map((el) => el.x))
    return elements.map(() => ({ x: minX }))
  }

  /**
   * 水平居中（基于第一个元素）
   */
  static alignCenterH(elements: Element[]): Partial<Element>[] {
    if (elements.length < 2) return []
    const firstEl = elements[0]
    const centerX = firstEl.x + firstEl.width / 2
    return elements.map((el, index) => {
      if (index === 0) return {}
      return { x: centerX - el.width / 2 }
    })
  }

  /**
   * 右对齐
   */
  static alignRight(elements: Element[]): Partial<Element>[] {
    if (elements.length < 2) return []
    const maxX = Math.max(...elements.map((el) => el.x + el.width))
    return elements.map((element) => ({ x: maxX - element.width }))
  }

  /**
   * 顶部对齐
   */
  static alignTop(elements: Element[]): Partial<Element>[] {
    if (elements.length < 2) return []
    const minY = Math.min(...elements.map((el) => el.y))
    return elements.map(() => ({ y: minY }))
  }

  /**
   * 垂直居中（基于第一个元素）
   */
  static alignCenterV(elements: Element[]): Partial<Element>[] {
    if (elements.length < 2) return []
    const firstEl = elements[0]
    const centerY = firstEl.y + firstEl.height / 2
    return elements.map((el, index) => {
      if (index === 0) return {}
      return { y: centerY - el.height / 2 }
    })
  }

  /**
   * 底部对齐
   */
  static alignBottom(elements: Element[]): Partial<Element>[] {
    if (elements.length < 2) return []
    const maxY = Math.max(...elements.map((el) => el.y + el.height))
    return elements.map((element) => ({ y: maxY - element.height }))
  }

  /**
   * 水平分布
   */
  static distributeHorizontal(elements: Element[]): Partial<Element>[] {
    if (elements.length < 3) return []

    // 按x坐标排序
    const sorted = [...elements].sort((a, b) => a.x - b.x)
    const left = sorted[0].x
    const right = sorted[sorted.length - 1].x + sorted[sorted.length - 1].width
    const totalWidth = right - left
    const gap = totalWidth / (sorted.length - 1)

    const updates: Partial<Element>[] = []
    const positions = new Map<string, number>()

    sorted.forEach((element, index) => {
      if (index === 0) {
        positions.set(element.id, element.x)
      } else if (index === sorted.length - 1) {
        positions.set(element.id, element.x)
      } else {
        const newX = left + gap * index - element.width / 2
        positions.set(element.id, newX)
      }
    })

    // 为原始元素数组生成更新
    elements.forEach((element) => {
      const newX = positions.get(element.id)
      if (newX !== undefined && newX !== element.x) {
        updates.push({ id: element.id, x: newX })
      }
    })

    return updates.map((u) => ({ x: (u as any).x }))
  }

  /**
   * 垂直分布
   */
  static distributeVertical(elements: Element[]): Partial<Element>[] {
    if (elements.length < 3) return []

    // 按y坐标排序
    const sorted = [...elements].sort((a, b) => a.y - b.y)
    const top = sorted[0].y
    const bottom = sorted[sorted.length - 1].y + sorted[sorted.length - 1].height
    const totalHeight = bottom - top
    const gap = totalHeight / (sorted.length - 1)

    const updates: Partial<Element>[] = []
    const positions = new Map<string, number>()

    sorted.forEach((element, index) => {
      if (index === 0) {
        positions.set(element.id, element.y)
      } else if (index === sorted.length - 1) {
        positions.set(element.id, element.y)
      } else {
        const newY = top + gap * index - element.height / 2
        positions.set(element.id, newY)
      }
    })

    // 为原始元素数组生成更新
    elements.forEach((element) => {
      const newY = positions.get(element.id)
      if (newY !== undefined && newY !== element.y) {
        updates.push({ id: element.id, y: newY })
      }
    })

    return updates.map((u) => ({ y: (u as any).y }))
  }

  /**
   * 执行对齐操作
   */
  static align(elements: Element[], type: AlignmentType): Partial<Element>[] {
    switch (type) {
      case 'left':
        return this.alignLeft(elements)
      case 'center-h':
        return this.alignCenterH(elements)
      case 'right':
        return this.alignRight(elements)
      case 'top':
        return this.alignTop(elements)
      case 'center-v':
        return this.alignCenterV(elements)
      case 'bottom':
        return this.alignBottom(elements)
      case 'dist-h':
        return this.distributeHorizontal(elements)
      case 'dist-v':
        return this.distributeVertical(elements)
      default:
        return []
    }
  }

  /**
   * 检查是否可以执行对齐操作
   */
  static canAlign(elements: Element[], type: AlignmentType): boolean {
    const count = elements.length

    switch (type) {
      case 'dist-h':
      case 'dist-v':
        return count >= 3
      default:
        return count >= 2
    }
  }
}

/**
 * 对齐功能 Hook
 */
export function useAlignment() {
  /**
   * 对齐元素
   */
  const alignElements = (elements: Element[], type: AlignmentType) => {
    if (!AlignmentService.canAlign(elements, type)) {
      return false
    }

    const updates = AlignmentService.align(elements, type)
    return updates.length > 0 ? updates : false
  }

  return {
    alignElements,
    canAlign: AlignmentService.canAlign.bind(AlignmentService),
  }
}
