/**
 * 画布状态管理
 * 管理画布上的元素、选中状态、历史记录等
 */
import { defineStore } from 'pinia'
import type { CanvasState, Element, HistoryState } from '@/types'
import { ElementType } from '@/types'
import { deepClone } from '@/utils'
import type {
  TextElement,
  ImageElement,
  RectangleElement,
  CircleElement,
  TableElement,
  LineElement,
  BarcodeElement,
  QrCodeElement,
} from '@/types'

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

const applyElementUpdates = (
  present: CanvasState,
  id: string,
  updates: Partial<Element>,
  skipAutoPosition: boolean
) => {
  const index = present.elements.findIndex(el => el.id === id)
  if (index === -1) return

  const element = present.elements[index]

  if (
    !skipAutoPosition &&
    element.type === ElementType.LINE &&
    updates.rotation !== undefined &&
    updates.rotation !== element.rotation
  ) {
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
      this.saveToHistory()
      this.present.elements = this.present.elements.filter(
        el => !this.present.selectedElementIds.includes(el.id)
      )
      this.present.selectedElementIds = []
    },

    /**
     * 更新元素属性
     * @param skipAutoPosition 如果为 true，跳过直线元素的自动位置调整（用于拖动旋转时）
     */
    updateElement(id: string, updates: Partial<Element>, skipAutoPosition = false) {
      this.saveToHistory()
      applyElementUpdates(this.present, id, updates, skipAutoPosition)
    },

    updateElementWithoutHistory(id: string, updates: Partial<Element>, skipAutoPosition = false) {
      applyElementUpdates(this.present, id, updates, skipAutoPosition)
    },

    setCanvasSize(width: number, height: number, saveHistory = true) {
      if (saveHistory) this.saveToHistory()
      this.present.width = width
      this.present.height = height
    },

    /**
     * 设置选中的元素（不保存历史记录）
     */
    setSelectedElements(ids: string[]) {
      this.present.selectedElementIds = ids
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
    addTextElement(x: number, y: number) {
      const textElement: TextElement = {
        id: `text-${Date.now()}`,
        type: ElementType.TEXT,
        x,
        y,
        width: 200,
        height: 40,
        rotation: 0,
        content: '双击编辑文本',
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
      const selectedElements = this.present.elements.filter(el =>
        this.present.selectedElementIds.includes(el.id)
      )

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
  },
})
