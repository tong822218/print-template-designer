<script setup lang="ts">
/**
 * 画布面板组件
 * 用于渲染和操作设计元素
 */
import { ref, computed, onBeforeUnmount, onMounted } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import { useAppStore } from '@/stores/app'
import { ElementType } from '@/types'
import type { Element } from '@/types'
import TextElement from './elements/TextElement.vue'
import ImageElement from './elements/ImageElement.vue'
import RectangleElement from './elements/RectangleElement.vue'
import CircleElement from './elements/CircleElement.vue'
import TableElement from './elements/TableElement.vue'
import LineElement from './elements/LineElement.vue'
import BarcodeElement from './elements/BarcodeElement.vue'
import QrCodeElement from './elements/QrCodeElement.vue'
import SelectionBox from './selection/SelectionBox.vue'
import MultiSelectionBox from './selection/MultiSelectionBox.vue'
import ContextMenu from './contextmenu/ContextMenu.vue'
import { useSelectionBox } from '@/composables/selection/useSelectionBox'
import { useElementSize } from '@vueuse/core'

const canvasStore = useCanvasStore()
const appStore = useAppStore()

// 画布容器引用
const canvasContainerRef = ref<HTMLElement>()
const canvasRef = ref<HTMLElement>()

// 右键菜单状态
const contextMenuVisible = ref(false)
const contextMenuX = ref(0)
const contextMenuY = ref(0)
const contextMenuElement = ref<Element | null>(null)

// 拖拽相关状态
const isDragging = ref(false)
const dragElementId = ref<string>()
const dragOffset = ref({ x: 0, y: 0 })
const hasClickedElement = ref(false)
const hasSavedDragHistory = ref(false)

// 多选拖拽相关状态
const isDraggingMultiple = ref(false)
const multiDragOffset = ref<{ x: number; y: number }[]>([]) // 每个元素的偏移量
const hasSavedMultiDragHistory = ref(false)

// 框选功能
const { isSelecting, selectionBoxStyle, startSelection, updateSelection, endSelection } =
  useSelectionBox(
    canvasRef,
    computed(() => appStore.zoomScale)
  )

// 追踪鼠标操作类型
const lastMouseAction = ref<'click' | 'drag' | 'select' | null>(null)

// 画布鼠标按下初始位置（用于判断是否为拖动操作）
const canvasMouseDownStart = ref<{ x: number; y: number; time: number } | null>(null)

// 调整大小相关状态
const isResizing = ref(false)
const resizeElementId = ref<string>()
const resizeDirection = ref<string>()
const resizeStartSize = ref({
  width: 0,
  height: 0,
  x: 0,
  y: 0,
  directionX: 0, // 直线方向的单位向量X
  directionY: 0, // 直线方向的单位向量Y
})
const resizeStartPos = ref({ x: 0, y: 0 })
const hasSavedResizeHistory = ref(false)

// 旋转相关状态
const isRotating = ref(false)
const rotateElementId = ref<string>()
const rotateStartAngle = ref(0)
const rotateStartRotation = ref(0)
const hasSavedRotateHistory = ref(false)

// 标尺相关状态
const panelRef = ref<HTMLElement>()
const { width: panelWidth, height: panelHeight } = useElementSize(panelRef)
const startX = ref(0)
const startY = ref(0)
const thick = 20

type TickItem = {
  pos: number
  isMajor: boolean
  label?: string
}

/**
 * 生成标尺刻度
 * - 以画布的左上角为 0,0
 * - startX/startY 代表画布内容在标尺容器坐标系中的偏移
 * - 结合 zoomScale 将“画布坐标”映射到“标尺像素坐标”
 */
const buildTicks = (axis: 'x' | 'y') => {
  const zoom = appStore.zoomScale
  const size = axis === 'x' ? canvasStore.canvas.width : canvasStore.canvas.height
  const rulerSize = Math.max(
    0,
    (axis === 'x' ? panelWidth.value : panelHeight.value) - (appStore.showRuler ? thick : 0)
  )
  const start = axis === 'x' ? startX.value : startY.value

  const minorStep = 10
  const majorStep = 50

  const minUnit = Math.max(0, Math.floor((0 - start) / zoom / minorStep) * minorStep)
  const maxUnit = Math.min(size, Math.ceil((rulerSize - start) / zoom / minorStep) * minorStep)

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

const horizontalTicks = computed(() => buildTicks('x'))
const verticalTicks = computed(() => buildTicks('y'))

/**
 * 辅助线数据（画布坐标系，单位 px）
 * 存入画布 Store，便于撤销/重做与后续持久化。
 */
const guides = computed({
  get: () => canvasStore.canvas.guides || { h: [], v: [] },
  set: val => canvasStore.updateGuides(val),
})

/**
 * 当前选中的元素列表
 */
const selectedElements = computed(() => canvasStore.selectedElements)

/**
 * 处理滚动
 */
const handleScroll = (e: Event) => {
  const target = e.currentTarget as HTMLElement
  // 32 是 canvas-wrapper 的 padding ($spacing-xl)
  startX.value = 32 - target.scrollLeft
  startY.value = 32 - target.scrollTop
}

// 初始化标尺位置
onMounted(() => {
  const container = canvasContainerRef.value
  startX.value = 32 - (container?.scrollLeft || 0)
  startY.value = 32 - (container?.scrollTop || 0)

  // 注册滚轮缩放事件监听
  container?.addEventListener('wheel', handleWheel, { passive: false })
})

/**
 * 将鼠标 clientX 转换为画布坐标系中的 X
 * - 需要考虑容器滚动
 * - 需要扣除 wrapper 的 padding
 * - 需要考虑 zoomScale
 */
const getCanvasXFromClientX = (clientX: number) => {
  const container = canvasContainerRef.value
  if (!container) return 0

  const rect = container.getBoundingClientRect()
  const xInContainer = clientX - rect.left
  const xInContent = xInContainer + container.scrollLeft
  const x = (xInContent - 32) / appStore.zoomScale
  return Math.max(0, Math.min(canvasStore.canvas.width, x))
}

const getCanvasXFromClientXUnclamped = (clientX: number) => {
  const container = canvasContainerRef.value
  if (!container) return 0

  const rect = container.getBoundingClientRect()
  const xInContainer = clientX - rect.left
  const xInContent = xInContainer + container.scrollLeft
  return (xInContent - 32) / appStore.zoomScale
}

/**
 * 将鼠标 clientY 转换为画布坐标系中的 Y
 * 规则同 getCanvasXFromClientX。
 */
const getCanvasYFromClientY = (clientY: number) => {
  const container = canvasContainerRef.value
  if (!container) return 0

  const rect = container.getBoundingClientRect()
  const yInContainer = clientY - rect.top
  const yInContent = yInContainer + container.scrollTop
  const y = (yInContent - 32) / appStore.zoomScale
  return Math.max(0, Math.min(canvasStore.canvas.height, y))
}

const getCanvasYFromClientYUnclamped = (clientY: number) => {
  const container = canvasContainerRef.value
  if (!container) return 0

  const rect = container.getBoundingClientRect()
  const yInContainer = clientY - rect.top
  const yInContent = yInContainer + container.scrollTop
  return (yInContent - 32) / appStore.zoomScale
}

/**
 * 从水平标尺区域点击新增一条垂直辅助线
 */
const addVerticalGuide = (clientX: number) => {
  const x = Math.round(getCanvasXFromClientX(clientX))
  const current = guides.value
  if (current.v.includes(x)) return
  guides.value = { h: current.h, v: [...current.v, x].sort((a, b) => a - b) }
}

/**
 * 从垂直标尺区域点击新增一条水平辅助线
 */
const addHorizontalGuide = (clientY: number) => {
  const y = Math.round(getCanvasYFromClientY(clientY))
  const current = guides.value
  if (current.h.includes(y)) return
  guides.value = { h: [...current.h, y].sort((a, b) => a - b), v: current.v }
}

const handleRulerMouseDown = (axis: 'x' | 'y', event: MouseEvent) => {
  if (!appStore.showRuler) return
  if (event.button !== 0) return

  if (axis === 'x') {
    addVerticalGuide(event.clientX)
    return
  }

  addHorizontalGuide(event.clientY)
}

const draggingGuide = ref<null | { axis: 'x' | 'y'; index: number }>(null)
const hasSavedGuideHistory = ref(false)

const handleGuideMouseDown = (axis: 'x' | 'y', index: number) => {
  if (!appStore.showRuler) return
  draggingGuide.value = { axis, index }
  hasSavedGuideHistory.value = false
}

const updateGuidePosition = (event: MouseEvent) => {
  if (!draggingGuide.value) return

  if (!hasSavedGuideHistory.value) {
    canvasStore.saveToHistory()
    hasSavedGuideHistory.value = true
  }

  const current = guides.value

  if (draggingGuide.value.axis === 'x') {
    const x = Math.round(getCanvasXFromClientXUnclamped(event.clientX))
    const nextV = [...current.v]
    nextV[draggingGuide.value.index] = x
    canvasStore.updateGuidesWithoutHistory({ h: current.h, v: nextV })
    return
  }

  const y = Math.round(getCanvasYFromClientYUnclamped(event.clientY))
  const nextH = [...current.h]
  nextH[draggingGuide.value.index] = y
  canvasStore.updateGuidesWithoutHistory({ h: nextH, v: current.v })
}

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

const finishGuideDrag = () => {
  if (!draggingGuide.value) return

  if (!hasSavedGuideHistory.value) {
    draggingGuide.value = null
    return
  }

  const current = guides.value

  const nextH = current.h.filter(y => y >= 0 && y <= canvasStore.canvas.height)
  const nextV = current.v.filter(x => x >= 0 && x <= canvasStore.canvas.width)
  canvasStore.updateGuidesWithoutHistory({
    h: Array.from(new Set(nextH)).sort((a, b) => a - b),
    v: Array.from(new Set(nextV)).sort((a, b) => a - b),
  })
  draggingGuide.value = null
  hasSavedGuideHistory.value = false
}

/**
 * 处理拖拽进入
 */
const handleDragEnter = (event: DragEvent) => {
  event.preventDefault()
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'copy'
  }
}

/**
 * 处理拖拽经过
 */
const handleDragOver = (event: DragEvent) => {
  event.preventDefault()
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'copy'
  }
}

/**
 * 处理放置元素
 */
const handleDrop = (event: DragEvent) => {
  event.preventDefault()

  const elementType = event.dataTransfer?.getData('elementType')
  if (!elementType || !canvasRef.value) return

  // 计算放置位置（相对于画布）
  const rect = canvasRef.value.getBoundingClientRect()
  const x = (event.clientX - rect.left) / appStore.zoomScale
  const y = (event.clientY - rect.top) / appStore.zoomScale

  // 根据元素类型创建对应元素
  switch (elementType) {
    case ElementType.TEXT:
      canvasStore.addTextElement(x, y)
      break
    case ElementType.IMAGE:
      canvasStore.addImageElement(x, y, '')
      break
    case ElementType.TABLE:
      canvasStore.addTableElement(x, y)
      break
    case ElementType.RECTANGLE:
      canvasStore.addRectangleElement(x, y)
      break
    case ElementType.CIRCLE:
      canvasStore.addCircleElement(x, y)
      break
    case ElementType.LINE:
      canvasStore.addLineElement(x, y)
      break
    case ElementType.BARCODE:
      canvasStore.addBarcodeElement(x, y)
      break
    case ElementType.QR_CODE:
      canvasStore.addQrCodeElement(x, y)
      break
    default:
      break
  }
}

/**
 * 处理元素鼠标按下（开始拖拽或选择）
 */
const handleElementMouseDown = (event: MouseEvent, elementId: string) => {
  event.stopPropagation()
  event.preventDefault()

  // 记录这是点击元素的操作
  lastMouseAction.value = 'click'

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
 * 处理多选拖拽开始
 */
const handleMultiDragStart = (event: MouseEvent) => {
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
 * 开始调整大小
 */
const handleResizeStart = (data: {
  elementId: string
  direction: string
  startX: number
  startY: number
}) => {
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
 * 开始旋转
 */
const handleRotateStart = (data: { elementId: string; startX: number; startY: number }) => {
  const element = canvasStore.canvas.elements.find(el => el.id === data.elementId)
  if (!element || element.locked || !canvasRef.value) return

  // 计算元素中心点
  const centerX = element.x + element.width / 2
  const centerY = element.y + element.height / 2

  // 计算初始角度
  const rect = canvasRef.value.getBoundingClientRect()
  const mouseX = (data.startX - rect.left) / appStore.zoomScale
  const mouseY = (data.startY - rect.top) / appStore.zoomScale
  const startAngle = Math.atan2(mouseY - centerY, mouseX - centerX)

  isRotating.value = true
  rotateElementId.value = data.elementId
  rotateStartAngle.value = startAngle
  rotateStartRotation.value = element.rotation || 0
  hasSavedRotateHistory.value = false
}

/**
 * 处理表格粘贴事件
 */
const handleTablePaste = (tableData: string[][], elementId: string) => {
  const element = canvasStore.canvas.elements.find(el => el.id === elementId)

  if (!element || element.type !== ElementType.TABLE) return

  // 更新表格数据
  canvasStore.updateElement(elementId, {
    data: tableData,
    rows: tableData.length,
    columns: tableData[0]?.length || element.columns,
  })
}

/**
 * 处理表格单元格选中状态更新
 */
const handleTableCellSelection = (data: {
  elementId: string
  selection: {
    selectedCell?: { row: number; col: number } | null
    selectedCells?: import('@/types').TableCellRange[] | null
  }
}) => {
  canvasStore.updateTableCellSelection(data.elementId, data.selection)
}

/**
 * 处理表格单元格操作
 */
const handleTableCellOperation = (data: {
  type: string
  elementId: string
  [key: string]: any
}) => {
  switch (data.type) {
    case 'merge':
      canvasStore.mergeTableCells(data.elementId, data.range)
      break
    case 'split':
      canvasStore.splitTableCell(data.elementId, data.cell)
      break
    case 'add-row':
      canvasStore.addTableRow(data.elementId, data.position, data.rowIndex)
      break
    case 'delete-row':
      canvasStore.deleteTableRow(data.elementId, data.rowIndex)
      break
    case 'add-column':
      canvasStore.addTableColumn(data.elementId, data.position, data.colIndex)
      break
    case 'delete-column':
      canvasStore.deleteTableColumn(data.elementId, data.colIndex)
      break
    case 'align':
      canvasStore.updateCellAlignment(data.elementId, data.range, data.alignType, data.value)
      break
  }
}

// 列宽/行高调整状态
const resizingColumn = ref<{
  elementId: string
  columnIndex: number
  startX: number
  initialWidth: number
  initialColumnWidths: number[]
} | null>(null)
const resizingRow = ref<{
  elementId: string
  rowIndex: number
  startY: number
  initialHeight: number
  initialRowHeights: number[]
} | null>(null)

/**
 * 处理列宽调整开始
 */
const handleColumnResizeStart = (data: {
  elementId: string
  columnIndex: number
  startX: number
}) => {
  const element = canvasStore.canvas.elements.find(
    el => el.id === data.elementId
  ) as import('@/types').TableElement

  if (!element || !element.columnWidths) return

  resizingColumn.value = {
    ...data,
    initialWidth: element.columnWidths[data.columnIndex],
    initialColumnWidths: [...element.columnWidths],
  }
}

/**
 * 处理行高调整开始
 */
const handleRowResizeStart = (data: { elementId: string; rowIndex: number; startY: number }) => {
  const element = canvasStore.canvas.elements.find(
    el => el.id === data.elementId
  ) as import('@/types').TableElement

  if (!element || !element.rowHeights) return

  resizingRow.value = {
    ...data,
    initialHeight: element.rowHeights[data.rowIndex],
    initialRowHeights: [...element.rowHeights],
  }
}

/**
 * 处理全局鼠标移动
 */
const handleMouseMove = (event: MouseEvent) => {
  updateGuidePosition(event)

  // 检查是否应该开始框选（只有鼠标移动超过阈值才开始）
  if (canvasMouseDownStart.value && !isSelecting.value) {
    const container = canvasContainerRef.value
    if (container) {
      const rect = container.getBoundingClientRect()
      // 计算鼠标相对于画布的位置（考虑滚动、padding和缩放）
      const currentX = (event.clientX - rect.left + container.scrollLeft - 32) / appStore.zoomScale
      const currentY = (event.clientY - rect.top + container.scrollTop - 32) / appStore.zoomScale
      const deltaX = Math.abs(currentX - canvasMouseDownStart.value.x)
      const deltaY = Math.abs(currentY - canvasMouseDownStart.value.y)

      // 只有移动超过 5 像素才开始框选
      if (deltaX > 5 || deltaY > 5) {
        startSelection(canvasMouseDownStart.value.x, canvasMouseDownStart.value.y)
        lastMouseAction.value = 'select'
        canvasMouseDownStart.value = null // 清除初始位置，避免重复触发
      }
    }
  }

  // 处理框选
  if (isSelecting.value && canvasContainerRef.value) {
    lastMouseAction.value = 'select'
    const container = canvasContainerRef.value
    const rect = container.getBoundingClientRect()
    // 计算鼠标相对于画布的位置（考虑滚动、padding和缩放）
    const currentX = (event.clientX - rect.left + container.scrollLeft - 32) / appStore.zoomScale
    const currentY = (event.clientY - rect.top + container.scrollTop - 32) / appStore.zoomScale
    updateSelection(currentX, currentY)
  }

  // 处理拖拽移动
  if (isDragging.value && dragElementId.value) {
    lastMouseAction.value = 'drag'

    if (!hasSavedDragHistory.value) {
      canvasStore.saveToHistory()
      hasSavedDragHistory.value = true
    }

    let newX = event.clientX / appStore.zoomScale - dragOffset.value.x
    let newY = event.clientY / appStore.zoomScale - dragOffset.value.y

    // 吸附逻辑
    const element = canvasStore.canvas.elements.find(el => el.id === dragElementId.value)
    if (element && appStore.showRuler) {
      const SNAP_THRESHOLD = 5
      const { width, height } = element

      // 垂直吸附 (X轴)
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

      // 水平吸附 (Y轴)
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
    }

    // 所有元素（包括直线）都使用相同的方式更新位置
    canvasStore.updateElementWithoutHistory(dragElementId.value, {
      x: newX,
      y: newY,
    })
  }

  // 处理多选拖拽移动
  if (isDraggingMultiple.value) {
    lastMouseAction.value = 'drag'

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

  // 处理调整大小
  if (isResizing.value && resizeElementId.value && resizeDirection.value) {
    lastMouseAction.value = 'drag'

    if (!hasSavedResizeHistory.value) {
      canvasStore.saveToHistory()
      hasSavedResizeHistory.value = true
    }

    const deltaX = (event.clientX - resizeStartPos.value.x) / appStore.zoomScale
    const deltaY = (event.clientY - resizeStartPos.value.y) / appStore.zoomScale

    const direction = resizeDirection.value
    const updates: Partial<Element> = {}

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

  // 处理列宽调整
  if (resizingColumn.value) {
    lastMouseAction.value = 'drag'

    if (!hasSavedResizeHistory.value) {
      canvasStore.saveToHistory()
      hasSavedResizeHistory.value = true
    }

    const deltaX = (event.clientX - resizingColumn.value.startX) / appStore.zoomScale
    const element = canvasStore.canvas.elements.find(
      el => el.id === resizingColumn.value?.elementId
    ) as import('@/types').TableElement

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

  // 处理行高调整
  if (resizingRow.value) {
    lastMouseAction.value = 'drag'

    if (!hasSavedResizeHistory.value) {
      canvasStore.saveToHistory()
      hasSavedResizeHistory.value = true
    }

    const deltaY = (event.clientY - resizingRow.value.startY) / appStore.zoomScale
    const element = canvasStore.canvas.elements.find(
      el => el.id === resizingRow.value?.elementId
    ) as import('@/types').TableElement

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

  // 处理旋转
  if (isRotating.value && rotateElementId.value && canvasRef.value) {
    lastMouseAction.value = 'drag'

    if (!hasSavedRotateHistory.value) {
      canvasStore.saveToHistory()
      hasSavedRotateHistory.value = true
    }

    const element = canvasStore.canvas.elements.find(el => el.id === rotateElementId.value)
    if (!element) return

    let centerX: number
    let centerY: number

    // 直线元素使用旋转按钮的位置作为旋转中心
    if (element.type === ElementType.LINE) {
      // 计算起点和终点
      const startRotation = element.rotation || 0
      const angle = (startRotation * Math.PI) / 180
      const endX = element.x + element.width * Math.cos(angle)
      const endY = element.y + element.width * Math.sin(angle)

      // 直线中点
      const lineCenterX = (element.x + endX) / 2
      const lineCenterY = (element.y + endY) / 2

      // 旋转按钮在直线中点上方30px的位置，沿直线方向向上
      // 向量方向：沿直线的反方向（向上）
      const dirX = Math.cos(angle)
      const dirY = Math.sin(angle)

      // 旋转按钮位置 = 中点 - 30px * 方向向量
      centerX = lineCenterX - 30 * dirX
      centerY = lineCenterY - 30 * dirY
    } else {
      centerX = element.x + element.width / 2
      centerY = element.y + element.height / 2
    }

    const rect = canvasRef.value.getBoundingClientRect()
    const mouseX = (event.clientX - rect.left) / appStore.zoomScale
    const mouseY = (event.clientY - rect.top) / appStore.zoomScale

    const currentAngle = Math.atan2(mouseY - centerY, mouseX - centerX)
    let newRotation =
      rotateStartRotation.value + ((currentAngle - rotateStartAngle.value) * 180) / Math.PI

    // 标准化角度到 0-360
    newRotation = ((newRotation % 360) + 360) % 360

    // 对于直线元素，需要调整起点位置以保持旋转中心不变
    if (element.type === ElementType.LINE) {
      const oldAngle = ((element.rotation || 0) * Math.PI) / 180
      const newAngle = (newRotation * Math.PI) / 180
      const width = element.width

      // 计算当前的中心点（旋转前的中点）
      const oldEndX = element.x + width * Math.cos(oldAngle)
      const oldEndY = element.y + width * Math.sin(oldAngle)
      const oldLineCenterX = (element.x + oldEndX) / 2
      const oldLineCenterY = (element.y + oldEndY) / 2

      // 旋转按钮位置（旋转中心）
      const oldDirX = Math.cos(oldAngle)
      const oldDirY = Math.sin(oldAngle)
      const rotateCenterX = oldLineCenterX - 30 * oldDirX
      const rotateCenterY = oldLineCenterY - 30 * oldDirY

      // 计算新的直线中点，使得旋转按钮位置保持不变
      // 新的直线中点 = 旋转中心 + 30px * 新方向
      const newDirX = Math.cos(newAngle)
      const newDirY = Math.sin(newAngle)
      const newLineCenterX = rotateCenterX + 30 * newDirX
      const newLineCenterY = rotateCenterY + 30 * newDirY

      // 计算新的起点，使得新的中点保持在计算的位置
      const newX = newLineCenterX - (width / 2) * Math.cos(newAngle)
      const newY = newLineCenterY - (width / 2) * Math.sin(newAngle)

      canvasStore.updateElementWithoutHistory(
        rotateElementId.value,
        {
          rotation: newRotation,
          x: newX,
          y: newY,
        },
        true
      ) // skipAutoPosition = true，避免重复调整位置
    } else {
      canvasStore.updateElementWithoutHistory(rotateElementId.value, { rotation: newRotation })
    }
  }
}

/**
 * 处理全局鼠标抬起
 */
const handleMouseUp = () => {
  finishGuideDrag()

  // 结束框选
  if (isSelecting.value) {
    const selectedIds = endSelection(canvasStore.canvas.elements)
    if (selectedIds.length > 0) {
      canvasStore.setSelectedElements(selectedIds)
    }
  }

  // 重置所有状态
  isDragging.value = false
  dragElementId.value = undefined
  hasSavedDragHistory.value = false
  isDraggingMultiple.value = false
  multiDragOffset.value = []
  hasSavedMultiDragHistory.value = false
  isResizing.value = false
  resizeElementId.value = undefined
  resizeDirection.value = undefined
  hasSavedResizeHistory.value = false
  isRotating.value = false
  rotateElementId.value = undefined
  hasSavedRotateHistory.value = false

  // 重置列宽/行高调整状态
  if (resizingColumn.value) {
    resizingColumn.value = null
    hasSavedResizeHistory.value = false
  }
  if (resizingRow.value) {
    resizingRow.value = null
    hasSavedResizeHistory.value = false
  }

  // 清除画布鼠标按下初始位置
  canvasMouseDownStart.value = null

  // hasClickedElement 和 lastMouseAction 将在 click 事件中清除
}

/**
 * 处理鼠标滚轮缩放
 */
const handleWheel = (event: WheelEvent) => {
  // 必须按住 Ctrl/Cmd 键才触发缩放
  const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0
  const cmdOrCtrl = isMac ? event.metaKey : event.ctrlKey

  if (!cmdOrCtrl) return

  event.preventDefault()

  // 计算新的缩放比例（每次±25%）
  const delta = event.deltaY > 0 ? -25 : 25
  const newZoom = Math.max(25, Math.min(200, appStore.zoom + delta))
  appStore.setZoom(newZoom)
}

/**
 * 处理画布鼠标按下（开始框选）
 */
const handleCanvasMouseDown = (event: MouseEvent) => {
  // 只响应左键，忽略右键和中键
  if (event.button !== 0) return

  // 重置点击标记
  lastMouseAction.value = null

  // 记录鼠标按下的初始位置，用于后续判断是否为拖动操作
  if (!isDragging.value && !isResizing.value && !isRotating.value) {
    const container = canvasContainerRef.value
    if (!container) return

    const rect = container.getBoundingClientRect()

    // 计算鼠标相对于画布的位置（考虑滚动、padding和缩放）
    // 坐标转换公式：鼠标位置 - 容器位置 + 滚动偏移 - padding，然后除以缩放比例
    const x = (event.clientX - rect.left + container.scrollLeft - 32) / appStore.zoomScale
    const y = (event.clientY - rect.top + container.scrollTop - 32) / appStore.zoomScale

    // 暂时不立即开始框选，等待鼠标移动后再判断
    canvasMouseDownStart.value = {
      x,
      y,
      time: Date.now()
    }
  }
}

/**
 * 处理画布点击（取消选择）
 */
const handleCanvasClick = () => {
  // 如果刚刚执行了其他操作（框选、拖拽、点击元素），不取消选择
  if (lastMouseAction.value) {
    // 重置操作标记
    lastMouseAction.value = null
    hasClickedElement.value = false
    return
  }

  // 如果没有进行框选操作，只是点击了画布，取消选择
  canvasStore.setSelectedElements([])

  // 关闭右键菜单
  closeContextMenu()
}

/**
 * 关闭右键菜单
 */
const closeContextMenu = () => {
  contextMenuVisible.value = false
  contextMenuElement.value = null
}

/**
 * 处理元素右键菜单
 */
const handleElementContextMenu = (event: MouseEvent, elementId: string) => {
  event.preventDefault()
  event.stopPropagation()

  const element = canvasStore.canvas.elements.find(el => el.id === elementId)
  if (!element) return

  // 如果右键的元素没有被选中，选中它
  if (!canvasStore.canvas.selectedElementIds.includes(elementId)) {
    canvasStore.setSelectedElements([elementId])
  }

  contextMenuElement.value = element
  contextMenuX.value = event.clientX
  contextMenuY.value = event.clientY
  contextMenuVisible.value = true
}

/**
 * 处理右键菜单操作
 */
const handleContextMenuCopy = () => {
  canvasStore.copySelectedElements()
}

const handleContextMenuPaste = () => {
  canvasStore.pasteElements()
}

const handleContextMenuDelete = () => {
  canvasStore.deleteSelected()
}

const handleContextMenuBringToFront = () => {
  canvasStore.bringToFront()
}

const handleContextMenuBringForward = () => {
  canvasStore.bringForward()
}

const handleContextMenuSendBackward = () => {
  canvasStore.sendBackward()
}

const handleContextMenuSendToBack = () => {
  canvasStore.sendToBack()
}

/**
 * 处理键盘快捷键
 */
const handleKeydown = (event: KeyboardEvent) => {
  // 如果正在编辑文本，不触发快捷键
  const isEditing = document.querySelector('.text-element.is-editing')
  if (isEditing) return

  // 检查是否在输入框中
  const target = event.target as HTMLElement
  if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') {
    return
  }

  const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0
  const cmdOrCtrl = isMac ? event.metaKey : event.ctrlKey

  // Ctrl/Cmd + C 复制
  if (cmdOrCtrl && event.key === 'c') {
    event.preventDefault()
    canvasStore.copySelectedElements()
    return
  }

  // Ctrl/Cmd + V 粘贴
  if (cmdOrCtrl && event.key === 'v') {
    event.preventDefault()
    canvasStore.pasteElements()
    return
  }

  // Ctrl/Cmd + X 剪切
  if (cmdOrCtrl && event.key === 'x') {
    event.preventDefault()
    canvasStore.copySelectedElements()
    canvasStore.deleteSelected()
    return
  }

  // Ctrl/Cmd + Z 撤销
  if (cmdOrCtrl && !event.shiftKey && event.key === 'z') {
    event.preventDefault()
    ;(canvasStore as any).undo()
    return
  }

  // Ctrl/Cmd + Shift + Z 或 Ctrl/Cmd + Y 重做
  if ((cmdOrCtrl && event.shiftKey && event.key === 'z') || (cmdOrCtrl && event.key === 'y')) {
    event.preventDefault()
    ;(canvasStore as any).redo()
    return
  }

  // Delete 或 Backspace 删除
  if ((event.key === 'Delete' || event.key === 'Backspace') && !cmdOrCtrl) {
    event.preventDefault()
    canvasStore.deleteSelected()
    return
  }

  // Ctrl/Cmd + Plus 放大
  if (cmdOrCtrl && (event.key === '=' || event.key === '+')) {
    event.preventDefault()
    const newZoom = Math.min(200, appStore.zoom + 25)
    appStore.setZoom(newZoom)
    return
  }

  // Ctrl/Cmd + Minus 缩小
  if (cmdOrCtrl && event.key === '-') {
    event.preventDefault()
    const newZoom = Math.max(25, appStore.zoom - 25)
    appStore.setZoom(newZoom)
    return
  }

  // Ctrl/Cmd + 0 重置为 100%
  if (cmdOrCtrl && event.key === '0') {
    event.preventDefault()
    appStore.setZoom(100)
    return
  }

  // Ctrl/Cmd + / 显示帮助
  if (cmdOrCtrl && event.key === '/') {
    event.preventDefault()
    // 触发自定义事件，由 TopToolbar 监听
    window.dispatchEvent(new CustomEvent('show-shortcuts-help'))
    return
  }
}

// 注册全局事件监听
if (typeof window !== 'undefined') {
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('mouseup', handleMouseUp)
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('click', () => {
    // 点击其他地方时关闭右键菜单
    if (contextMenuVisible.value) {
      closeContextMenu()
    }
  })
  window.addEventListener('update-cell-style', (e: Event) => {
    const customEvent = e as CustomEvent<{
      elementId: string
      cells: Array<{ row: number; col: number }>
      style: Partial<import('@/types').CellStyle>
    }>
    canvasStore.updateCellStyle(
      customEvent.detail.elementId,
      customEvent.detail.cells,
      customEvent.detail.style
    )
  })
}

// 组件卸载时移除事件监听
onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('mousemove', handleMouseMove)
    window.removeEventListener('mouseup', handleMouseUp)
    window.removeEventListener('keydown', handleKeydown)
  }

  // 移除滚轮缩放事件监听
  const container = canvasContainerRef.value
  container?.removeEventListener('wheel', handleWheel)
})

/**
 * 画布样式
 */
const canvasStyle = computed(() => ({
  width: `${canvasStore.canvas.width}px`,
  height: `${canvasStore.canvas.height}px`,
  backgroundColor: canvasStore.canvas.backgroundColor,
  transform: `scale(${appStore.zoomScale})`,
  transformOrigin: 'top left',
}))

/**
 * 元素类型到组件的映射
 */
const elementComponentMap: Record<ElementType, any> = {
  [ElementType.TEXT]: TextElement,
  [ElementType.IMAGE]: ImageElement,
  [ElementType.RECTANGLE]: RectangleElement,
  [ElementType.CIRCLE]: CircleElement,
  [ElementType.TABLE]: TableElement,
  [ElementType.LINE]: LineElement,
  [ElementType.BARCODE]: BarcodeElement,
  [ElementType.QR_CODE]: QrCodeElement,
}

/**
 * 所有可见元素按 zIndex 排序（统一排序以正确处理不同类型元素之间的遮挡关系）
 */
const sortedElements = computed(() =>
  canvasStore.canvas.elements
    .filter(el => el.visible !== false)
    .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
)
</script>

<template>
  <div ref="panelRef" class="canvas-panel-root" :class="{ 'ruler-visible': appStore.showRuler }">
    <div v-if="appStore.showRuler" class="ruler-corner" />

    <div
      v-if="appStore.showRuler"
      class="ruler ruler-x"
      @mousedown.prevent="handleRulerMouseDown('x', $event)"
    >
      <div
        v-for="tick in horizontalTicks"
        :key="`x-${tick.label || ''}-${tick.pos}`"
        class="ruler-tick"
        :class="{ major: tick.isMajor }"
        :style="{ left: `${tick.pos}px` }"
      >
        <span v-if="tick.label" class="ruler-label">{{ tick.label }}</span>
      </div>
    </div>

    <div
      v-if="appStore.showRuler"
      class="ruler ruler-y"
      @mousedown.prevent="handleRulerMouseDown('y', $event)"
    >
      <div
        v-for="tick in verticalTicks"
        :key="`y-${tick.label || ''}-${tick.pos}`"
        class="ruler-tick"
        :class="{ major: tick.isMajor }"
        :style="{ top: `${tick.pos}px` }"
      >
        <span v-if="tick.label" class="ruler-label">{{ tick.label }}</span>
      </div>
    </div>

    <div
      ref="canvasContainerRef"
      class="canvas-container"
      :class="{ 'with-ruler': appStore.showRuler }"
      @scroll="handleScroll"
    >
      <div class="canvas-wrapper">
        <div
          ref="canvasRef"
          class="canvas"
          :style="canvasStyle"
          @dragenter="handleDragEnter"
          @dragover="handleDragOver"
          @drop="handleDrop"
          @mousedown="handleCanvasMouseDown"
          @click="handleCanvasClick"
        >
          <template v-if="appStore.showRuler">
            <div
              v-for="(x, index) in guides.v"
              :key="`gv-${index}-${x}`"
              class="guide-line guide-line-v"
              :style="{ left: `${x}px` }"
              @mousedown.stop.prevent="handleGuideMouseDown('x', index)"
              @dblclick.stop.prevent="removeGuide('x', index)"
              @contextmenu.stop.prevent="removeGuide('x', index)"
            />
            <div
              v-for="(y, index) in guides.h"
              :key="`gh-${index}-${y}`"
              class="guide-line guide-line-h"
              :style="{ top: `${y}px` }"
              @mousedown.stop.prevent="handleGuideMouseDown('y', index)"
              @dblclick.stop.prevent="removeGuide('y', index)"
              @contextmenu.stop.prevent="removeGuide('y', index)"
            />
          </template>

          <!-- 渲染所有元素（按 zIndex 统一排序） -->
          <component
            :is="elementComponentMap[element.type]"
            v-for="element in sortedElements"
            :key="element.id"
            :element="element as any"
            :is-selected="
              canvasStore.canvas.selectedElementIds.includes(element.id) &&
              selectedElements.length <= 1
            "
            @mousedown="handleElementMouseDown($event, element.id)"
            @contextmenu="handleElementContextMenu($event, element.id)"
            @resize-start="handleResizeStart"
            @rotate-start="handleRotateStart"
            @update:element="canvasStore.updateElement(element.id, $event)"
            @paste="handleTablePaste($event, element.id)"
            @update-cell-selection="handleTableCellSelection"
            @cell-operation="handleTableCellOperation"
            @column-resize-start="handleColumnResizeStart"
            @row-resize-start="handleRowResizeStart"
          />

          <!-- 框选框 -->
          <SelectionBox :is-selecting="isSelecting" :style="selectionBoxStyle" />

          <!-- 多选包围盒 -->
          <MultiSelectionBox
            v-if="selectedElements.length > 1"
            :elements="selectedElements"
            :zoom-scale="appStore.zoomScale"
            @drag-start="handleMultiDragStart"
          />
        </div>
      </div>
    </div>

    <!-- 右键菜单 -->
    <ContextMenu
      :visible="contextMenuVisible"
      :x="contextMenuX"
      :y="contextMenuY"
      :element="contextMenuElement"
      :selected-count="selectedElements.length"
      :has-clipboard="canvasStore.clipboard.length > 0"
      @close="closeContextMenu"
      @copy="handleContextMenuCopy"
      @paste="handleContextMenuPaste"
      @delete="handleContextMenuDelete"
      @bring-to-front="handleContextMenuBringToFront"
      @bring-forward="handleContextMenuBringForward"
      @send-backward="handleContextMenuSendBackward"
      @send-to-back="handleContextMenuSendToBack"
    />
  </div>
</template>

<style scoped lang="scss">
.canvas-panel-root {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.canvas-container {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  overflow: auto;
  background-color: $bg-tertiary;
  display: flex;
  align-items: flex-start; // 改为左上对齐，靠 padding 居中
  justify-content: flex-start;

  &.with-ruler {
    left: v-bind("thick + 'px'");
    top: v-bind("thick + 'px'");
  }
}

.ruler-corner {
  position: absolute;
  left: 0;
  top: 0;
  width: v-bind("thick + 'px'");
  height: v-bind("thick + 'px'");
  background-color: $bg-primary;
  border-right: 1px solid $border-color;
  border-bottom: 1px solid $border-color;
}

.ruler {
  position: absolute;
  background-color: $bg-primary;
  color: $text-secondary;
  user-select: none;
  z-index: 5;
  overflow: hidden;
}

.ruler-x {
  left: v-bind("thick + 'px'");
  top: 0;
  right: 0;
  height: v-bind("thick + 'px'");
  border-bottom: 1px solid $border-color;
}

.ruler-y {
  left: 0;
  top: v-bind("thick + 'px'");
  bottom: 0;
  width: v-bind("thick + 'px'");
  border-right: 1px solid $border-color;
}

.ruler-x .ruler-tick {
  position: absolute;
  bottom: 0;
  width: 1px;
  height: 7px;
  background-color: $border-color;
}

.ruler-x .ruler-tick.major {
  height: 100%;
}

.ruler-x .ruler-label {
  position: absolute;
  top: 2px;
  left: 2px;
  font-size: 10px;
  color: $text-tertiary;
}

.ruler-y .ruler-tick {
  position: absolute;
  right: 0;
  height: 1px;
  width: 7px;
  background-color: $border-color;
}

.ruler-y .ruler-tick.major {
  width: 100%;
}

.ruler-y .ruler-label {
  position: absolute;
  top: 2px;
  right: 0;
  font-size: 10px;
  color: $text-tertiary;
  transform-origin: top right;
  white-space: nowrap;
  // 将文字垂直显示，从上到下阅读
  writing-mode: vertical-rl;
  text-orientation: mixed;
}

.canvas-wrapper {
  position: relative;
  padding: $spacing-xl;
}

.canvas {
  position: relative;
  box-shadow: $shadow-lg;
  cursor: default;
  user-select: none;
}

.guide-line {
  position: absolute;
  z-index: 10;
  background-color: rgba(59, 130, 246, 0.8);
}

.guide-line-v {
  top: 0;
  bottom: 0;
  width: 1px;
  cursor: col-resize;
}

.guide-line-h {
  left: 0;
  right: 0;
  height: 1px;
  cursor: row-resize;
}
</style>
