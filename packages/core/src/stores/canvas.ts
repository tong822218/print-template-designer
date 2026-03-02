/**
 * 画布状态管理
 * 管理画布上的元素、选中状态、历史记录等
 */
import { defineStore } from 'pinia'
import type { CanvasState, Element, HistoryState } from '@core/types'
import { ElementType } from '@core/types'
import { deepClone } from '@core/utils'
import type { TextElement, ImageElement, RectangleElement, CircleElement, TableElement, LineElement, BarcodeElement, QrCodeElement } from '@core/types'

const defaultCanvasState: CanvasState = {
  width: 794, // A4 宽度 (96 DPI)
  height: 1123, // A4 高度 (96 DPI)
  backgroundColor: '#ffffff',
  elements: [],
  selectedElementIds: [],
  guides: { h: [], v: [] },
}

const getNextZIndex = (elements: Element[]) => {
  const maxZIndex = Math.max(0, ...elements.map(el => el.zIndex || 0))
  return maxZIndex + 1
}

const applyElementUpdates = (present: CanvasState, id: string, updates: Partial<Element>, skipAutoPosition: boolean) => {
  const index = present.elements.findIndex(el => el.id === id)
  if (index === -1) return

  const element = present.elements[index]

  if (!skipAutoPosition && element.type === ElementType.LINE && updates.rotation !== undefined && updates.rotation !== element.rotation) {
    const oldAngle = ((element.rotation || 0) * Math.PI) / 180
    const newAngle = (updates.rotation * Math.PI) / 180
    const width = element.width

    const oldEndX = element.x + width * Math.cos(oldAngle)
    const oldEndY = element.y + width * Math.sin(oldAngle)
    const centerX = (element.x + oldEndX) / 2
    const centerY = (element.y + oldEndY) / 2

    const newX = centerX - (width / 2) * Math.cos(newAngle)
    const newY = centerY - (width / 2) * Math.sin(newAngle)

    present.elements[index] = {
      ...element,
      ...updates,
      x: newX,
      y: newY,
    } as Element
    return
  }

  present.elements[index] = { ...present.elements[index], ...updates } as Element
}

const hasElementUpdates = (element: Element, updates: Partial<Element>) => {
  const keys = Object.keys(updates) as Array<keyof Element>
  return keys.some(key => updates[key] !== element[key])
}

const shiftMergedCellsOnInsertRow = (
  mergedCells: import('@core/types').MergedCell[] | undefined,
  insertIndex: number
) => {
  if (!mergedCells) return undefined

  return mergedCells.map(cell => {
    const endRow = cell.row + cell.rowSpan - 1

    if (cell.row >= insertIndex) {
      return { ...cell, row: cell.row + 1 }
    }

    if (cell.row < insertIndex && endRow >= insertIndex) {
      return { ...cell, rowSpan: cell.rowSpan + 1 }
    }

    return cell
  })
}

const shiftMergedCellsOnDeleteRow = (
  mergedCells: import('@core/types').MergedCell[] | undefined,
  deleteIndex: number
) => {
  if (!mergedCells) return undefined

  return mergedCells.flatMap(cell => {
    const endRow = cell.row + cell.rowSpan - 1

    if (deleteIndex < cell.row) {
      return [{ ...cell, row: cell.row - 1 }]
    }

    if (deleteIndex > endRow) {
      return [cell]
    }

    if (cell.rowSpan <= 1) {
      return []
    }

    return [{ ...cell, rowSpan: cell.rowSpan - 1 }]
  })
}

const shiftMergedCellsOnInsertColumn = (
  mergedCells: import('@core/types').MergedCell[] | undefined,
  insertIndex: number
) => {
  if (!mergedCells) return undefined

  return mergedCells.map(cell => {
    const endCol = cell.col + cell.colSpan - 1

    if (cell.col >= insertIndex) {
      return { ...cell, col: cell.col + 1 }
    }

    if (cell.col < insertIndex && endCol >= insertIndex) {
      return { ...cell, colSpan: cell.colSpan + 1 }
    }

    return cell
  })
}

const shiftMergedCellsOnDeleteColumn = (
  mergedCells: import('@core/types').MergedCell[] | undefined,
  deleteIndex: number
) => {
  if (!mergedCells) return undefined

  return mergedCells.flatMap(cell => {
    const endCol = cell.col + cell.colSpan - 1

    if (deleteIndex < cell.col) {
      return [{ ...cell, col: cell.col - 1 }]
    }

    if (deleteIndex > endCol) {
      return [cell]
    }

    if (cell.colSpan <= 1) {
      return []
    }

    return [{ ...cell, colSpan: cell.colSpan - 1 }]
  })
}

const normalizeZIndices = (elements: Element[]) => {
  const sorted = [...elements].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
  sorted.forEach((element, index) => {
    element.zIndex = index + 1
  })
}

const applyZOrder = (orderedElements: Element[]) => {
  orderedElements.forEach((element, index) => {
    element.zIndex = index + 1
  })
}

export const useCanvasStore = defineStore('canvas', {
  state: (): HistoryState & { clipboard: Element[] } => ({
    past: [],
    present: { ...defaultCanvasState },
    future: [],
    clipboard: [], // 剪贴板，存储复制的元素
  }),

  getters: {
    /**
     * 获取当前画布状态
     */
    canvas(): CanvasState {
      return this.present
    },

    /**
     * 获取选中的元素
     */
    selectedElements(): Element[] {
      return this.present.elements.filter(el => this.present.selectedElementIds.includes(el.id))
    },

    /**
     * 是否可以撤销
     */
    canUndo(): boolean {
      return this.past.length > 0
    },

    /**
     * 是否可以重做
     */
    canRedo(): boolean {
      return this.future.length > 0
    },
  },

  actions: {
    /**
     * 保存当前状态到历史记录
     * 在执行修改操作前调用
     */
    saveToHistory() {
      // 深拷贝当前状态到 past
      this.past.push(deepClone(this.present))
      // 清空 future（因为有了新的操作）
      this.future = []

      // 限制历史记录数量，避免内存占用过大
      if (this.past.length > 50) {
        this.past.shift()
      }
    },

    /**
     * 撤销操作
     */
    undo() {
      if (!this.canUndo) return

      // 将当前状态保存到 future
      this.future.push(deepClone(this.present))

      // 从 past 恢复上一个状态
      const previousState = this.past.pop()
      if (previousState) {
        this.present = previousState
      }
    },

    /**
     * 重做操作
     */
    redo() {
      if (!this.canRedo) return

      // 将当前状态保存到 past
      this.past.push(deepClone(this.present))

      // 从 future 恢复下一个状态
      const nextState = this.future.pop()
      if (nextState) {
        this.present = nextState
      }
    },

    /**
     * 更新辅助线
     */
    updateGuides(guides: { h: number[]; v: number[] }) {
      this.saveToHistory()
      this.present.guides = guides
    },

    updateGuidesWithoutHistory(guides: { h: number[]; v: number[] }) {
      this.present.guides = guides
    },

    /**
     * 添加元素到画布
     */
    addElement(element: Element) {
      this.saveToHistory()

      // 自动分配 zIndex
      if (element.zIndex === undefined) {
        element.zIndex = getNextZIndex(this.present.elements)
      }

      this.present.elements.push(element)
      this.present.selectedElementIds = [element.id]
    },

    /**
     * 删除选中的元素
     */
    deleteSelectedElements() {
      if (this.present.selectedElementIds.length === 0) return
      this.saveToHistory()
      this.present.elements = this.present.elements.filter(el => !this.present.selectedElementIds.includes(el.id))
      this.present.selectedElementIds = []
    },

    /**
     * 清空画布所有元素
     */
    clearElements() {
      if (this.present.elements.length === 0) return
      this.saveToHistory()
      this.present.elements = []
      this.present.selectedElementIds = []
    },

    /**
     * 更新元素属性
     * @param skipAutoPosition 如果为 true，跳过直线元素的自动位置调整（用于拖动旋转时）
     */
    updateElement(id: string, updates: Partial<Element>, skipAutoPosition = false) {
      const element = this.present.elements.find(el => el.id === id)
      if (!element) return
      if (!hasElementUpdates(element, updates)) return

      this.saveToHistory()
      applyElementUpdates(this.present, id, updates, skipAutoPosition)
    },

    updateElementWithoutHistory(id: string, updates: Partial<Element>, skipAutoPosition = false) {
      const element = this.present.elements.find(el => el.id === id)
      if (!element) return
      if (!hasElementUpdates(element, updates)) return

      applyElementUpdates(this.present, id, updates, skipAutoPosition)
    },

    /**
     * 更新表格单元格选中状态
     */
    updateTableCellSelection(
      elementId: string,
      selection: {
        selectedCell?: { row: number; col: number } | null
        selectedCells?: import('@core/types').TableCellRange[] | null
      }
    ) {
      const element = this.present.elements.find(el => el.id === elementId)
      if (!element || element.type !== ElementType.TABLE) return

      // 先更新单元格选中状态
      if (selection.selectedCell !== undefined) {
        ;(element as import('@core/types').TableElement).selectedCell = selection.selectedCell
      }
      if (selection.selectedCells !== undefined) {
        ;(element as import('@core/types').TableElement).selectedCells = selection.selectedCells || undefined
      }

      // 自动选中表格元素（使用 setSelectedElements 以触发智能清除逻辑）
      const currentIds = this.present.selectedElementIds
      if (!currentIds.includes(elementId)) {
        // 表格未被选中，选中它
        this.setSelectedElements([elementId])
      } else if (currentIds.length > 1) {
        // 如果当前是多选状态，切换为只选该表格
        this.setSelectedElements([elementId])
      }
      // 如果已经只选中了该表格，不需要重新调用 setSelectedElements
    },

    /**
     * 清空所有表格的单元格选中状态
     */
    clearAllTableCellSelections() {
      this.present.elements.forEach(element => {
        if (element.type === ElementType.TABLE) {
          ;(element as import('@core/types').TableElement).selectedCell = null
          ;(element as import('@core/types').TableElement).selectedCells = undefined
        }
      })
    },

    /**
     * 合并表格单元格
     */
    mergeTableCells(elementId: string, range: import('@core/types').TableCellRange) {
      const element = this.present.elements.find(el => el.id === elementId) as import('@core/types').TableElement
      if (!element || element.type !== ElementType.TABLE) return

      this.saveToHistory()

      // 检查新合并区域是否与现有合并单元格重叠
      const hasOverlap = (mc: import('@core/types').MergedCell) => {
        // 现有合并单元格的右下角
        const mcEndRow = mc.row + mc.rowSpan - 1
        const mcEndCol = mc.col + mc.colSpan - 1

        // 检查两个矩形是否重叠
        return !(range.endRow < mc.row || range.startRow > mcEndRow || range.endCol < mc.col || range.startCol > mcEndCol)
      }

      // 移除与新合并区域重叠的所有现有合并单元格
      if (element.mergedCells) {
        element.mergedCells = element.mergedCells.filter(mc => !hasOverlap(mc))
      }

      // 添加新的合并单元格
      const newMerge: import('@core/types').MergedCell = {
        row: range.startRow,
        col: range.startCol,
        rowSpan: range.endRow - range.startRow + 1,
        colSpan: range.endCol - range.startCol + 1,
      }

      element.mergedCells = [...(element.mergedCells || []), newMerge]

      // 清除选中状态
      element.selectedCells = undefined
    },

    /**
     * 拆分表格单元格
     */
    splitTableCell(elementId: string, cell: { row: number; col: number }) {
      const element = this.present.elements.find(el => el.id === elementId) as import('@core/types').TableElement
      if (!element || element.type !== ElementType.TABLE) return

      this.saveToHistory()

      // 从合并单元格数组中移除
      element.mergedCells = (element.mergedCells || []).filter(mc => !(mc.row === cell.row && mc.col === cell.col))
    },

    /**
     * 添加表格行
     */
    addTableRow(elementId: string, position: 'above' | 'below', rowIndex: number) {
      const element = this.present.elements.find(el => el.id === elementId) as import('@core/types').TableElement
      if (!element || element.type !== ElementType.TABLE) return

      this.saveToHistory()

      const newRow = new Array(element.columns).fill('')

      if (position === 'above') {
        element.data.splice(rowIndex, 0, newRow)
      } else {
        element.data.splice(rowIndex + 1, 0, newRow)
      }
      const insertIndex = position === 'above' ? rowIndex : rowIndex + 1

      element.rows = element.data.length

      // 更新行高数组（新增行使用默认高度 50px）
      const defaultHeight = 50
      if (element.rowHeights) {
        if (position === 'above') {
          element.rowHeights.splice(rowIndex, 0, defaultHeight)
        } else {
          element.rowHeights.splice(rowIndex + 1, 0, defaultHeight)
        }
      }

      // 更新表格总高度
      if (element.rowHeights) {
        element.height = element.rowHeights.reduce((sum, h) => sum + h, 0)
      } else {
        element.height += defaultHeight
      }

      // 调整合并单元格的行索引
      element.mergedCells = shiftMergedCellsOnInsertRow(element.mergedCells, insertIndex)
    },

    /**
     * 删除表格行
     */
    deleteTableRow(elementId: string, rowIndex: number) {
      const element = this.present.elements.find(el => el.id === elementId) as import('@core/types').TableElement
      if (!element || element.type !== ElementType.TABLE) return
      if (element.rows <= 1) return // 不能删除最后一行

      this.saveToHistory()

      element.data.splice(rowIndex, 1)
      element.rows = element.data.length

      // 同步删除行高数组中的对应元素
      if (element.rowHeights) {
        element.rowHeights.splice(rowIndex, 1)
        // 更新表格总高度
        element.height = element.rowHeights.reduce((sum, h) => sum + h, 0)
      }

      // 移除或调整合并单元格
      element.mergedCells = shiftMergedCellsOnDeleteRow(element.mergedCells, rowIndex)
    },

    /**
     * 添加表格列
     */
    addTableColumn(elementId: string, position: 'before' | 'after', colIndex: number) {
      const element = this.present.elements.find(el => el.id === elementId) as import('@core/types').TableElement
      if (!element || element.type !== ElementType.TABLE) return

      this.saveToHistory()

      element.data.forEach(row => {
        const emptyCell = ''
        if (position === 'before') {
          row.splice(colIndex, 0, emptyCell)
        } else {
          row.splice(colIndex + 1, 0, emptyCell)
        }
      })
      const insertIndex = position === 'before' ? colIndex : colIndex + 1

      element.columns = element.data[0]?.length || element.columns

      // 更新列宽数组（新增列使用默认宽度 100px）
      const defaultWidth = 100
      if (element.columnWidths) {
        if (position === 'before') {
          element.columnWidths.splice(colIndex, 0, defaultWidth)
        } else {
          element.columnWidths.splice(colIndex + 1, 0, defaultWidth)
        }
      }

      // 更新表格总宽度
      if (element.columnWidths) {
        element.width = element.columnWidths.reduce((sum, w) => sum + w, 0)
      } else {
        element.width += defaultWidth
      }

      // 调整合并单元格的列索引
      element.mergedCells = shiftMergedCellsOnInsertColumn(element.mergedCells, insertIndex)
    },

    /**
     * 删除表格列
     */
    deleteTableColumn(elementId: string, colIndex: number) {
      const element = this.present.elements.find(el => el.id === elementId) as import('@core/types').TableElement
      if (!element || element.type !== ElementType.TABLE) return
      if (element.columns <= 1) return // 不能删除最后一列

      this.saveToHistory()

      element.data.forEach(row => {
        row.splice(colIndex, 1)
      })

      element.columns = element.data[0]?.length || element.columns

      // 同步删除列宽数组中的对应元素
      if (element.columnWidths) {
        element.columnWidths.splice(colIndex, 1)
        // 更新表格总宽度
        element.width = element.columnWidths.reduce((sum, w) => sum + w, 0)
      }

      // 移除或调整合并单元格
      element.mergedCells = shiftMergedCellsOnDeleteColumn(element.mergedCells, colIndex)
    },

    /**
     * 更新单元格对齐
     */
    updateCellAlignment(elementId: string, range: import('@core/types').TableCellRange, alignType: 'textAlign' | 'verticalAlign', value: string) {
      const element = this.present.elements.find(el => el.id === elementId) as import('@core/types').TableElement
      if (!element || element.type !== ElementType.TABLE) return

      this.saveToHistory()

      // 初始化单元格样式
      if (!element.cellStyles) {
        element.cellStyles = {}
      }

      // 应用对齐到范围内的所有单元格
      for (let row = range.startRow; row <= range.endRow; row++) {
        for (let col = range.startCol; col <= range.endCol; col++) {
          const key = `${row}-${col}`
          if (!element.cellStyles[key]) {
            element.cellStyles[key] = {}
          }
          ;(element.cellStyles[key] as Record<string, string>)[alignType] = value
        }
      }
    },

    /**
     * 更新单元格样式（通用方法）
     */
    updateCellStyle(elementId: string, cells: Array<{ row: number; col: number }>, style: Partial<import('@core/types').CellStyle>) {
      const element = this.present.elements.find(el => el.id === elementId) as import('@core/types').TableElement
      if (!element || element.type !== ElementType.TABLE) return

      this.saveToHistory()

      // 初始化单元格样式
      if (!element.cellStyles) {
        element.cellStyles = {}
      }

      // 应用样式到所有指定单元格
      cells.forEach(cell => {
        const cellKey = `${cell.row}-${cell.col}`
        if (!element.cellStyles![cellKey]) {
          element.cellStyles![cellKey] = {}
        }
        // 合并样式
        Object.assign(element.cellStyles![cellKey], style)
      })
    },

    setCanvasSize(width: number, height: number, saveHistory = true) {
      if (this.present.width === width && this.present.height === height) return
      if (saveHistory) this.saveToHistory()
      this.present.width = width
      this.present.height = height
    },

    /**
     * 设置选中的元素（不保存历史记录）
     */
    setSelectedElements(ids: string[]) {
      // 检查是否切换了元素（选中了不同的元素，或者从单个元素切换到多个/反之）
      const previousIds = this.present.selectedElementIds
      const hasChanged = ids.length !== previousIds.length || ids.some(id => !previousIds.includes(id)) || previousIds.some(id => !ids.includes(id))

      this.present.selectedElementIds = ids

      // 只有在切换元素时才清除表格单元格选中状态
      // 如果是同一个表格，保持单元格选中状态
      if (hasChanged) {
        // 如果只选中了一个表格元素，不清除该表格的单元格选中状态
        if (ids.length === 1) {
          const element = this.present.elements.find(el => el.id === ids[0])
          if (element?.type === ElementType.TABLE) {
            // 对于表格元素，只清除其他表格的单元格选中状态
            this.present.elements.forEach(el => {
              if (el.type === ElementType.TABLE && el.id !== ids[0]) {
                ;(el as import('@core/types').TableElement).selectedCell = null
                ;(el as import('@core/types').TableElement).selectedCells = undefined
              }
            })
            return
          }
        }

        // 其他情况，清除所有表格的单元格选中状态
        this.clearAllTableCellSelections()
      }
    },

    /**
     * 清空画布
     */
    clearCanvas() {
      this.saveToHistory()
      this.present.elements = []
      this.present.selectedElementIds = []
    },

    /**
     * 添加文本元素
     */
    addTextElement(x: number, y: number, content: string = '双击编辑文本') {
      const textElement: TextElement = {
        id: `text-${Date.now()}`,
        type: ElementType.TEXT,
        x,
        y,
        width: 200,
        height: 40,
        rotation: 0,
        content,
        fontSize: 14,
        fontFamily: 'Arial',
        color: '#000000',
        backgroundColor: 'transparent',
        textAlign: 'left',
        verticalAlign: 'top',
      }
      this.addElement(textElement)
    },

    /**
     * 添加图片元素
     */
    addImageElement(x: number, y: number, src: string) {
      const imageElement: ImageElement = {
        id: `image-${Date.now()}`,
        type: ElementType.IMAGE,
        x,
        y,
        width: 200,
        height: 200,
        src,
        fit: 'contain',
      }
      this.addElement(imageElement)
    },

    /**
     * 添加矩形元素
     */
    addRectangleElement(x: number, y: number) {
      const rectangleElement: RectangleElement = {
        id: `rectangle-${Date.now()}`,
        type: ElementType.RECTANGLE,
        x,
        y,
        width: 200,
        height: 150,
        rotation: 0,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#cccccc',
      }
      this.addElement(rectangleElement)
    },

    /**
     * 添加圆形元素
     */
    addCircleElement(x: number, y: number) {
      const circleElement: CircleElement = {
        id: `circle-${Date.now()}`,
        type: ElementType.CIRCLE,
        x,
        y,
        width: 150,
        height: 150,
        rotation: 0,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#cccccc',
      }
      this.addElement(circleElement)
    },

    /**
     * 添加表格元素
     */
    addTableElement(x: number, y: number) {
      const tableElement: TableElement = {
        id: `table-${Date.now()}`,
        type: ElementType.TABLE,
        x,
        y,
        width: 300,
        height: 150,
        rotation: 0,
        rows: 3,
        columns: 3,
        data: [
          ['标题1', '标题2', '标题3'],
          ['数据1', '数据2', '数据3'],
          ['数据4', '数据5', '数据6'],
        ],
        borderWidth: 1,
        borderColor: '#000000',
        // 初始化列宽（默认每列100px）
        columnWidths: [100, 100, 100],
        // 初始化行高（默认每行50px）
        rowHeights: [50, 50, 50],
      }
      this.addElement(tableElement)
    },

    /**
     * 添加直线元素
     */
    addLineElement(x: number, y: number) {
      const lineElement: LineElement = {
        id: `line-${Date.now()}`,
        type: ElementType.LINE,
        x,
        y,
        width: 200,
        height: 2, // 线条粗细
        rotation: 0,
        strokeColor: '#000000',
        strokeStyle: 'solid',
      }
      this.addElement(lineElement)
    },

    /**
     * 添加条形码元素
     */
    addBarcodeElement(x: number, y: number) {
      const barcodeElement: BarcodeElement = {
        id: `barcode-${Date.now()}`,
        type: ElementType.BARCODE,
        x,
        y,
        width: 200,
        height: 100,
        rotation: 0,
        data: '1234567890',
        format: 'CODE128',
        barWidth: 2,
        barHeight: 80,
        displayValue: true,
        fontSize: 12,
        lineColor: '#000000',
        backgroundColor: '#ffffff',
        margin: 10,
      }
      this.addElement(barcodeElement)
    },

    /**
     * 添加二维码元素
     */
    addQrCodeElement(x: number, y: number) {
      const qrCodeElement: QrCodeElement = {
        id: `qrcode-${Date.now()}`,
        type: ElementType.QR_CODE,
        x,
        y,
        width: 150,
        height: 150,
        rotation: 0,
        data: 'https://example.com',
        darkColor: '#000000',
        lightColor: '#ffffff',
        errorCorrectionLevel: 'M',
        margin: 1,
      }
      this.addElement(qrCodeElement)
    },

    /**
     * 复制选中的元素
     */
    copySelectedElements() {
      if (this.present.selectedElementIds.length === 0) return

      // 查找选中的元素
      const selectedElements = this.present.elements.filter(el => this.present.selectedElementIds.includes(el.id))

      // 深拷贝元素到剪贴板
      this.clipboard = selectedElements.map(el => deepClone(el))
    },

    /**
     * 粘贴剪贴板中的元素
     */
    pasteElements() {
      if (this.clipboard.length === 0) return

      this.saveToHistory()

      const offset = 20 // 偏移量
      const newElementIds: string[] = []

      let nextZIndex = getNextZIndex(this.present.elements)
      const now = Date.now()

      // 粘贴所有剪贴板中的元素
      this.clipboard.forEach((element, index) => {
        // 创建新元素，ID 和位置偏移
        const newElement = deepClone(element)
        newElement.id = `${element.type}-${now}-${index}-${Math.random().toString(36).slice(2)}`
        newElement.x = element.x + offset
        newElement.y = element.y + offset
        newElement.zIndex = nextZIndex
        nextZIndex += 1

        this.present.elements.push(newElement)
        newElementIds.push(newElement.id)
      })

      // 选中新粘贴的元素
      this.setSelectedElements(newElementIds)
    },

    loadCanvas(canvas: CanvasState, resetHistory = true) {
      this.present = deepClone(canvas)

      if (resetHistory) {
        this.past = []
        this.future = []
      }
    },

    /**
     * 删除选中的元素（快捷键用）
     */
    deleteSelected() {
      this.deleteSelectedElements()
    },

    /**
     * 将选中元素移到最上层
     */
    bringToFront() {
      const selectedIds = this.present.selectedElementIds
      if (selectedIds.length === 0) return

      this.saveToHistory()
      normalizeZIndices(this.present.elements)

      const selectedSet = new Set(selectedIds)
      const sorted = [...this.present.elements].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
      const unselected = sorted.filter(element => !selectedSet.has(element.id))
      const selected = sorted.filter(element => selectedSet.has(element.id))

      applyZOrder([...unselected, ...selected])
    },

    /**
     * 将选中元素向上移动一层
     */
    bringForward() {
      const selectedIds = this.present.selectedElementIds
      if (selectedIds.length === 0) return

      this.saveToHistory()
      normalizeZIndices(this.present.elements)

      const selectedSet = new Set(selectedIds)
      const sorted = [...this.present.elements].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))

      for (let i = sorted.length - 2; i >= 0; i--) {
        if (selectedSet.has(sorted[i].id) && !selectedSet.has(sorted[i + 1].id)) {
          ;[sorted[i], sorted[i + 1]] = [sorted[i + 1], sorted[i]]
        }
      }

      applyZOrder(sorted)
    },

    /**
     * 将选中元素向下移动一层
     */
    sendBackward() {
      const selectedIds = this.present.selectedElementIds
      if (selectedIds.length === 0) return

      this.saveToHistory()
      normalizeZIndices(this.present.elements)

      const selectedSet = new Set(selectedIds)
      const sorted = [...this.present.elements].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))

      for (let i = 1; i < sorted.length; i++) {
        if (selectedSet.has(sorted[i].id) && !selectedSet.has(sorted[i - 1].id)) {
          ;[sorted[i], sorted[i - 1]] = [sorted[i - 1], sorted[i]]
        }
      }

      applyZOrder(sorted)
    },

    /**
     * 将选中元素移到最下层
     */
    sendToBack() {
      const selectedIds = this.present.selectedElementIds
      if (selectedIds.length === 0) return

      this.saveToHistory()
      normalizeZIndices(this.present.elements)

      const selectedSet = new Set(selectedIds)
      const sorted = [...this.present.elements].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
      const selected = sorted.filter(element => selectedSet.has(element.id))
      const unselected = sorted.filter(element => !selectedSet.has(element.id))

      applyZOrder([...selected, ...unselected])
    },
  },
})
