<script setup lang="ts">
/**
 * 画布面板组件
 * 用于渲染和操作设计元素
 */
import { ref, computed, onBeforeUnmount, onMounted } from 'vue'
import { useCanvasStore } from '@core/stores/canvas'
import { useAppStore } from '@core/stores/app'
import { ElementType } from '@core/types'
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
import Ruler from './Ruler.vue'
import SmartGuides from './SmartGuides.vue'
import { useSelectionBox } from '@core/composables/selection/useSelectionBox'
import { useCanvasCoordinates } from '@core/composables/canvas/useCanvasCoordinates'
import { useCanvasZoom } from '@core/composables/canvas/useCanvasZoom'
import { useCanvasDrop } from '@core/composables/canvas/useCanvasDrop'
import { useCanvasGuides } from '@core/composables/canvas/useCanvasGuides'
import { useCanvasDrag } from '@core/composables/canvas/useCanvasDrag'
import { useCanvasResize } from '@core/composables/canvas/useCanvasResize'
import { useCanvasRotate } from '@core/composables/canvas/useCanvasRotate'
import { useCanvasContextMenu } from '@core/composables/context/useCanvasContextMenu'
import { useCanvasShortcuts } from '@core/composables/keyboard/useCanvasShortcuts'

const canvasStore = useCanvasStore()
const appStore = useAppStore()

// 画布容器引用
const canvasContainerRef = ref<HTMLElement>()
const canvasRef = ref<HTMLElement>()

// 初始化坐标转换系统
const coordinates = useCanvasCoordinates(canvasContainerRef)

// 初始化辅助线系统
const { guides, startGuideDrag, removeGuide, handleRulerClick: handleRulerMouseDown, handleGuideDragMove: updateGuidePosition, endGuideDrag: finishGuideDrag } = useCanvasGuides(coordinates)

// 初始化拖拽系统
const { isDragging, isDraggingMultiple, hasClickedElement, smartGuides, startElementDrag: startElementDragBase, startMultiDrag: handleMultiDragStart, handleMove: handleDragMove, endDrag } = useCanvasDrag(guides)

/**
 * 处理元素鼠标按下（开始拖拽或选择）
 */
const handleElementMouseDown = (event: MouseEvent, elementId: string) => {
  // 记录这是点击元素的操作
  lastMouseAction.value = 'click'

  // 调用 composable 的函数
  startElementDragBase(event, elementId)
}

// 初始化缩放系统
const { handleWheel } = useCanvasZoom()

// 初始化拖放系统
const { handleDragEnter, handleDragOver, handleDrop } = useCanvasDrop(canvasRef)

/**
 * 当前选中的元素列表
 */
const selectedElements = computed(() => canvasStore.selectedElements)

// 初始化右键菜单系统
const { contextMenuVisible, contextMenuX, contextMenuY, contextMenuElement, showContextMenu: handleElementContextMenu, closeContextMenu, menuActions } = useCanvasContextMenu()

// 初始化键盘快捷键系统
const { handleKeydown } = useCanvasShortcuts()

// 初始化调整大小系统
const {
  isResizing,
  resizingColumn,
  resizingRow,
  startResize: handleResizeStart,
  startColumnResize: handleColumnResizeStart,
  startRowResize: handleRowResizeStart,
  handleMove: handleResizeMove,
  endResize,
} = useCanvasResize()

// 初始化旋转系统
const { isRotating, startRotate: handleRotateStart, handleRotateMove, endRotate } = useCanvasRotate(canvasRef)

// 框选功能
const { isSelecting, selectionBoxStyle, startSelection, updateSelection, endSelection } = useSelectionBox(
  canvasRef,
  computed(() => appStore.zoomScale)
)

// 标尺组件引用
const rulerRef = ref<InstanceType<typeof Ruler>>()

// 追踪鼠标操作类型
const lastMouseAction = ref<'click' | 'drag' | 'select' | null>(null)

// 画布鼠标按下初始位置（用于判断是否为拖动操作）
const canvasMouseDownStart = ref<{ x: number; y: number; time: number } | null>(null)
// 合帧处理 mousemove，避免高频事件直接压满主线程
let pendingMouseMoveEvent: MouseEvent | null = null
let mouseMoveRafId: number | null = null

/**
 * 处理画布容器滚动（同步标尺位置）
 */
const handleScroll = (e: Event) => {
  rulerRef.value?.handleScroll(e)
}

const handleWindowClick = () => {
  if (contextMenuVisible.value) {
    closeContextMenu()
  }
}

const handleUpdateCellStyle = (e: Event) => {
  const customEvent = e as CustomEvent<{
    elementId: string
    cells: Array<{ row: number; col: number }>
    style: Partial<import('@core/types').CellStyle>
  }>
  canvasStore.updateCellStyle(customEvent.detail.elementId, customEvent.detail.cells, customEvent.detail.style)
}

// 初始化
onMounted(() => {
  const container = canvasContainerRef.value

  // 注册滚轮缩放事件监听
  container?.addEventListener('wheel', handleWheel, { passive: false })

  if (typeof window !== 'undefined') {
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    window.addEventListener('keydown', handleKeydown)
    window.addEventListener('click', handleWindowClick)
    window.addEventListener('update-cell-style', handleUpdateCellStyle)
  }
})

/**
 * 处理表格粘贴事件
 */
const handleTablePaste = (tableData: string[][], elementId: string) => {
  const element = canvasStore.canvas.elements.find(el => el.id === elementId)

  if (!element || element.type !== ElementType.TABLE) return

  const rowCount = tableData.length
  const columnCount = Math.max(...tableData.map(row => row.length), 0)
  if (rowCount === 0 || columnCount === 0) return

  const normalizedData = tableData.map(row => {
    if (row.length >= columnCount) return row
    return [...row, ...new Array(columnCount - row.length).fill('')]
  })

  const currentColumnWidths = element.columnWidths || []
  const currentRowHeights = element.rowHeights || []
  const columnWidths = Array.from({ length: columnCount }, (_, index) => currentColumnWidths[index] ?? 100)
  const rowHeights = Array.from({ length: rowCount }, (_, index) => currentRowHeights[index] ?? 50)

  const cellStyles = Object.fromEntries(
    Object.entries(element.cellStyles || {}).filter(([key]) => {
      const [row, col] = key.split('-').map(Number)
      return Number.isFinite(row) && Number.isFinite(col) && row >= 0 && row < rowCount && col >= 0 && col < columnCount
    })
  )

  // 更新表格数据
  canvasStore.updateElement(elementId, {
    data: normalizedData,
    rows: rowCount,
    columns: columnCount,
    columnWidths,
    rowHeights,
    width: columnWidths.reduce((sum, w) => sum + w, 0),
    height: rowHeights.reduce((sum, h) => sum + h, 0),
    cellStyles,
    mergedCells: undefined,
    selectedCell: null,
    selectedCells: undefined,
  })
}

/**
 * 处理表格单元格选中状态更新
 */
const handleTableCellSelection = (data: {
  elementId: string
  selection: {
    selectedCell?: { row: number; col: number } | null
    selectedCells?: import('@core/types').TableCellRange[] | null
  }
}) => {
  canvasStore.updateTableCellSelection(data.elementId, data.selection)
}

/**
 * 处理表格单元格操作
 */
const handleTableCellOperation = (data: { type: string; elementId: string; [key: string]: any }) => {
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

const processMouseMove = (event: MouseEvent) => {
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

  // 处理拖拽移动（包括单元素和多选）
  if (isDragging.value || isDraggingMultiple.value) {
    lastMouseAction.value = 'drag'
    handleDragMove(event)
  }

  // 处理调整大小（包括元素、列宽、行高）
  if (isResizing.value || resizingColumn.value || resizingRow.value) {
    lastMouseAction.value = 'drag'
    handleResizeMove(event)
  }

  // 处理旋转
  if (isRotating.value) {
    lastMouseAction.value = 'drag'
    handleRotateMove(event)
  }
}

/**
 * 处理全局鼠标移动（requestAnimationFrame 合帧）
 */
const handleMouseMove = (event: MouseEvent) => {
  pendingMouseMoveEvent = event

  if (mouseMoveRafId !== null) return

  mouseMoveRafId = window.requestAnimationFrame(() => {
    mouseMoveRafId = null

    if (!pendingMouseMoveEvent) return
    const latestEvent = pendingMouseMoveEvent
    pendingMouseMoveEvent = null

    processMouseMove(latestEvent)
  })
}

/**
 * 处理全局鼠标抬起
 */
const handleMouseUp = () => {
  // 确保最后一次鼠标移动被处理到，避免结束时出现位置丢帧
  if (mouseMoveRafId !== null) {
    window.cancelAnimationFrame(mouseMoveRafId)
    mouseMoveRafId = null
  }
  if (pendingMouseMoveEvent) {
    processMouseMove(pendingMouseMoveEvent)
    pendingMouseMoveEvent = null
  }

  finishGuideDrag()

  // 结束框选
  if (isSelecting.value) {
    const selectedIds = endSelection(canvasStore.canvas.elements)
    if (selectedIds.length > 0) {
      canvasStore.setSelectedElements(selectedIds)
    }
  }

  // 重置所有状态
  endDrag()
  endResize()
  endRotate()

  // 清除画布鼠标按下初始位置
  canvasMouseDownStart.value = null

  // hasClickedElement 和 lastMouseAction 将在 click 事件中清除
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
      time: Date.now(),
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

// 组件卸载时移除事件监听
onBeforeUnmount(() => {
  if (mouseMoveRafId !== null) {
    window.cancelAnimationFrame(mouseMoveRafId)
    mouseMoveRafId = null
  }
  pendingMouseMoveEvent = null

  if (typeof window !== 'undefined') {
    window.removeEventListener('mousemove', handleMouseMove)
    window.removeEventListener('mouseup', handleMouseUp)
    window.removeEventListener('keydown', handleKeydown)
    window.removeEventListener('click', handleWindowClick)
    window.removeEventListener('update-cell-style', handleUpdateCellStyle)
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
const sortedElements = computed(() => canvasStore.canvas.elements.filter(el => el.visible !== false).sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0)))
</script>

<template>
  <div class="canvas-panel-root">
    <Ruler ref="rulerRef"
:panel-ref="canvasContainerRef as any" :on-ruler-click="handleRulerMouseDown" />

    <div ref="canvasContainerRef" class="canvas-container" :class="{ 'with-ruler': appStore.showRuler }" @scroll="handleScroll">
      <div class="canvas-wrapper">
        <div ref="canvasRef" class="canvas" :style="canvasStyle" @dragenter="handleDragEnter" @dragover="handleDragOver" @drop="handleDrop" @mousedown="handleCanvasMouseDown" @click="handleCanvasClick">
          <template v-if="appStore.showRuler">
            <div
              v-for="(x, index) in guides.v"
              :key="`gv-${index}-${x}`"
              class="guide-line guide-line-v"
              :style="{ left: `${x}px` }"
              @mousedown.stop.prevent="startGuideDrag('x', index)"
              @dblclick.stop.prevent="removeGuide('x', index)"
              @contextmenu.stop.prevent="removeGuide('x', index)"
            />
            <div
              v-for="(y, index) in guides.h"
              :key="`gh-${index}-${y}`"
              class="guide-line guide-line-h"
              :style="{ top: `${y}px` }"
              @mousedown.stop.prevent="startGuideDrag('y', index)"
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
            :is-selected="canvasStore.canvas.selectedElementIds.includes(element.id) && selectedElements.length <= 1"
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
          <SelectionBox :is-selecting="isSelecting"
:style="selectionBoxStyle" />

          <!-- 多选包围盒 -->
          <MultiSelectionBox v-if="selectedElements.length > 1" :elements="selectedElements" :zoom-scale="appStore.zoomScale" @drag-start="handleMultiDragStart" />

          <!-- 智能辅助线 -->
          <SmartGuides :guides="smartGuides" />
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
      @copy="menuActions.copy"
      @paste="menuActions.paste"
      @delete="menuActions.delete"
      @bring-to-front="menuActions.bringToFront"
      @bring-forward="menuActions.bringForward"
      @send-backward="menuActions.sendBackward"
      @send-to-back="menuActions.sendToBack"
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
  // 只在水平方向居中，垂直方向从顶部开始，确保滚动可以覆盖整个画布
  align-items: flex-start;
  justify-content: center;

  &.with-ruler {
    left: 20px;
    top: 20px;
  }
}

.canvas-wrapper {
  position: relative;
  // 添加 padding，让画布在容器较小时有边距，较大时滚动体验更好
  padding: 32px;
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
