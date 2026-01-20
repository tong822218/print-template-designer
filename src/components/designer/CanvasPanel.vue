<script setup lang="ts">
/**
 * 画布面板组件
 * 用于渲染和操作设计元素
 */
import { ref, computed, onBeforeUnmount, onMounted } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import { useAppStore } from '@/stores/app'
import { ElementType } from '@/types'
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
import { useCanvasCoordinates } from '@/composables/canvas/useCanvasCoordinates'
import { useCanvasZoom } from '@/composables/canvas/useCanvasZoom'
import { useCanvasDrop } from '@/composables/canvas/useCanvasDrop'
import { useCanvasGuides } from '@/composables/canvas/useCanvasGuides'
import { useCanvasResize } from '@/composables/canvas/useCanvasResize'
import { useCanvasRotate } from '@/composables/canvas/useCanvasRotate'
import { useCanvasContextMenu } from '@/composables/context/useCanvasContextMenu'
import { useCanvasShortcuts } from '@/composables/keyboard/useCanvasShortcuts'
import { useElementSize } from '@vueuse/core'

const canvasStore = useCanvasStore()
const appStore = useAppStore()

// 画布容器引用
const canvasContainerRef = ref<HTMLElement>()
const canvasRef = ref<HTMLElement>()

// 初始化坐标转换系统
const coordinates = useCanvasCoordinates(canvasContainerRef)

// 初始化辅助线系统
const {
  guides,
  startGuideDrag,
  removeGuide,
  handleRulerClick: handleRulerMouseDown,
  handleGuideDragMove: updateGuidePosition,
  endGuideDrag: finishGuideDrag,
} = useCanvasGuides(coordinates)

// 初始化缩放系统
const { handleWheel } = useCanvasZoom()

// 初始化拖放系统
const { handleDragEnter, handleDragOver, handleDrop } = useCanvasDrop(canvasRef)

/**
 * 当前选中的元素列表
 */
const selectedElements = computed(() => canvasStore.selectedElements)

// 初始化右键菜单系统
const {
  contextMenuVisible,
  contextMenuX,
  contextMenuY,
  contextMenuElement,
  showContextMenu: handleElementContextMenu,
  closeContextMenu,
  menuActions,
} = useCanvasContextMenu()

// 初始化键盘快捷键系统
const { handleKeydown } = useCanvasShortcuts()

// 初始化调整大小系统
const {
  isResizing,
  resizeElementId,
  resizingColumn,
  resizingRow,
  startResize: handleResizeStart,
  startColumnResize: handleColumnResizeStart,
  startRowResize: handleRowResizeStart,
  handleMove: handleResizeMove,
  endResize,
} = useCanvasResize()

// 初始化旋转系统
const {
  isRotating,
  rotateElementId,
  startRotate: handleRotateStart,
  handleRotateMove,
  endRotate,
} = useCanvasRotate(canvasRef)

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
