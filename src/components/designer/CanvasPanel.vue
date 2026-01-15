<script setup lang="ts">
/**
 * 画布面板组件
 * 用于渲染和操作设计元素
 */
import { ref, computed, onBeforeUnmount } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import { useAppStore } from '@/stores/app'
import { ElementType } from '@/types'
import type { Element } from '@/types'
import type { LineElement as LineElementType } from '@/types'
import TextElement from './elements/TextElement.vue'
import ImageElement from './elements/ImageElement.vue'
import RectangleElement from './elements/RectangleElement.vue'
import CircleElement from './elements/CircleElement.vue'
import TableElement from './elements/TableElement.vue'
import LineElement from './elements/LineElement.vue'
import BarcodeElement from './elements/BarcodeElement.vue'
import QrCodeElement from './elements/QrCodeElement.vue'
import SelectionBox from './selection/SelectionBox.vue'
import { useSelectionBox } from '@/composables/selection/useSelectionBox'

const canvasStore = useCanvasStore()
const appStore = useAppStore()

// 画布容器引用
const canvasContainerRef = ref<HTMLElement>()
const canvasRef = ref<HTMLElement>()

// 拖拽相关状态
const isDragging = ref(false)
const dragElementId = ref<string>()
const dragOffset = ref({ x: 0, y: 0 })
const hasClickedElement = ref(false)

// 框选功能
const {
  isSelecting,
  selectionBoxStyle,
  startSelection,
  updateSelection,
  endSelection,
} = useSelectionBox(canvasRef, computed(() => appStore.zoomScale))

// 追踪鼠标操作类型
const lastMouseAction = ref<'click' | 'drag' | 'select' | null>(null)

// 调整大小相关状态
const isResizing = ref(false)
const resizeElementId = ref<string>()
const resizeDirection = ref<string>()
const resizeStartSize = ref({
  width: 0,
  height: 0,
  x: 0,
  y: 0,
  startX: 0,
  startY: 0,
  endX: 0,
  endY: 0,
})
const resizeStartPos = ref({ x: 0, y: 0 })

// 旋转相关状态
const isRotating = ref(false)
const rotateElementId = ref<string>()
const rotateStartAngle = ref(0)
const rotateStartRotation = ref(0)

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
  const element = canvasStore.canvas.elements.find((el) => el.id === elementId)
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

  // 计算鼠标相对于元素的偏移
  if (element) {
    dragOffset.value = {
      x: event.clientX / appStore.zoomScale - element.x,
      y: event.clientY / appStore.zoomScale - element.y,
    }
  }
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
  const element = canvasStore.canvas.elements.find((el) => el.id === data.elementId)
  if (!element || element.locked) return

  isResizing.value = true
  resizeElementId.value = data.elementId
  resizeDirection.value = data.direction

  // 检查是否是直线元素
  if (element.type === ElementType.LINE) {
    const lineElement = element as LineElementType
    resizeStartSize.value = {
      width: element.width,
      height: element.height,
      x: element.x,
      y: element.y,
      startX: lineElement.startX || 0,
      startY: lineElement.startY || 0,
      endX: lineElement.endX || 0,
      endY: lineElement.endY || 0,
    }
  } else {
    resizeStartSize.value = {
      width: element.width,
      height: element.height,
      x: element.x,
      y: element.y,
      startX: 0,
      startY: 0,
      endX: 0,
      endY: 0,
    }
  }

  resizeStartPos.value = { x: data.startX, y: data.startY }
}

/**
 * 开始旋转
 */
const handleRotateStart = (data: { elementId: string; startX: number; startY: number }) => {
  const element = canvasStore.canvas.elements.find((el) => el.id === data.elementId)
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
}

/**
 * 处理表格粘贴事件
 */
const handleTablePaste = (tableData: string[][], elementId: string) => {
  const element = canvasStore.canvas.elements.find((el) => el.id === elementId)

  if (!element || element.type !== ElementType.TABLE) return

  // 更新表格数据
  canvasStore.updateElement(elementId, {
    data: tableData,
    rows: tableData.length,
    columns: tableData[0]?.length || element.columns,
  })
}

/**
 * 处理全局鼠标移动
 */
const handleMouseMove = (event: MouseEvent) => {
  // 处理框选
  if (isSelecting.value && canvasRef.value) {
    lastMouseAction.value = 'select'
    const rect = canvasRef.value.getBoundingClientRect()
    const currentX = event.clientX - rect.left
    const currentY = event.clientY - rect.top
    updateSelection(currentX, currentY)
  }

  // 处理拖拽移动
  if (isDragging.value && dragElementId.value) {
    lastMouseAction.value = 'drag'
    const newX = event.clientX / appStore.zoomScale - dragOffset.value.x
    const newY = event.clientY / appStore.zoomScale - dragOffset.value.y

    const element = canvasStore.canvas.elements.find((el) => el.id === dragElementId.value)

    // 检查是否是直线元素
    if (element?.type === ElementType.LINE) {
      // 直线元素需要同时更新端点坐标
      const deltaX = newX - element.x
      const deltaY = newY - element.y

      const lineElement = element as LineElementType
      const lineUpdates: Partial<LineElementType> = {
        x: newX,
        y: newY,
        startX: (lineElement.startX || 0) + deltaX,
        startY: (lineElement.startY || 0) + deltaY,
        endX: (lineElement.endX || 0) + deltaX,
        endY: (lineElement.endY || 0) + deltaY,
      }

      // 将 LineElementType 的更新合并到 Element 类型
      const updates: Partial<Element> = {}
      Object.assign(updates, lineUpdates)
      canvasStore.updateElement(dragElementId.value, updates)
    } else {
      // 常规元素只更新位置
      canvasStore.updateElement(dragElementId.value, {
        x: newX,
        y: newY,
      })
    }
  }

  // 处理调整大小
  if (isResizing.value && resizeElementId.value && resizeDirection.value) {
    lastMouseAction.value = 'drag'
    const deltaX = (event.clientX - resizeStartPos.value.x) / appStore.zoomScale
    const deltaY = (event.clientY - resizeStartPos.value.y) / appStore.zoomScale

    const direction = resizeDirection.value
    const updates: Partial<Element> = {}

    // 检查是否是直线元素
    const element = canvasStore.canvas.elements.find((el) => el.id === resizeElementId.value)
    if (element?.type === ElementType.LINE) {
      // 直线元素使用 startX/startY 和 endX/endY
      const lineUpdates: Partial<LineElementType> = {}

      // 计算直线的方向单位向量
      const startStartX = resizeStartSize.value.startX || 0
      const startStartY = resizeStartSize.value.startY || 0
      const startEndX = resizeStartSize.value.endX || 0
      const startEndY = resizeStartSize.value.endY || 0

      // 计算直线方向
      let dirX: number, dirY: number

      if (direction === 'start') {
        // 拖动起点，固定点在终点
        dirX = startStartX - startEndX
        dirY = startStartY - startEndY
      } else {
        // 拖动终点，固定点在起点
        dirX = startEndX - startStartX
        dirY = startEndY - startStartY
      }

      // 归一化方向向量
      const length = Math.sqrt(dirX * dirX + dirY * dirY)
      if (length > 0) {
        dirX /= length
        dirY /= length
      }

      // 将鼠标移动投影到直线方向上
      const projection = deltaX * dirX + deltaY * dirY

      // 计算新的端点坐标
      if (direction === 'start') {
        lineUpdates.startX = startStartX + projection * dirX
        lineUpdates.startY = startStartY + projection * dirY
      } else {
        lineUpdates.endX = startEndX + projection * dirX
        lineUpdates.endY = startEndY + projection * dirY
      }

      // 计算更新后的端点坐标
      const newStartX = direction === 'start' ? (lineUpdates.startX || 0) : startStartX
      const newStartY = direction === 'start' ? (lineUpdates.startY || 0) : startStartY
      const newEndX = direction === 'end' ? (lineUpdates.endX || 0) : startEndX
      const newEndY = direction === 'end' ? (lineUpdates.endY || 0) : startEndY

      // 更新直线的边界框
      lineUpdates.x = Math.min(newStartX, newEndX)
      lineUpdates.y = Math.min(newStartY, newEndY)
      lineUpdates.width = Math.abs(newEndX - newStartX)
      lineUpdates.height = Math.abs(newEndY - newStartY)

      Object.assign(updates, lineUpdates)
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

    canvasStore.updateElement(resizeElementId.value, updates)
  }

  // 处理旋转
  if (isRotating.value && rotateElementId.value && canvasRef.value) {
    lastMouseAction.value = 'drag'
    const element = canvasStore.canvas.elements.find((el) => el.id === rotateElementId.value)
    if (!element) return

    let centerX: number
    let centerY: number

    // 直线元素使用端点中点作为旋转中心
    if (element.type === ElementType.LINE) {
      const lineElement = element as LineElementType
      centerX = ((lineElement.startX || 0) + (lineElement.endX || 0)) / 2
      centerY = ((lineElement.startY || 0) + (lineElement.endY || 0)) / 2
    } else {
      centerX = element.x + element.width / 2
      centerY = element.y + element.height / 2
    }

    const rect = canvasRef.value.getBoundingClientRect()
    const mouseX = (event.clientX - rect.left) / appStore.zoomScale
    const mouseY = (event.clientY - rect.top) / appStore.zoomScale

    const currentAngle = Math.atan2(mouseY - centerY, mouseX - centerX)
    let rotation = rotateStartRotation.value + ((currentAngle - rotateStartAngle.value) * 180) / Math.PI

    // 标准化角度到 0-360
    rotation = ((rotation % 360) + 360) % 360

    canvasStore.updateElement(rotateElementId.value, { rotation })
  }
}

/**
 * 处理全局鼠标抬起
 */
const handleMouseUp = () => {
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
  isResizing.value = false
  resizeElementId.value = undefined
  resizeDirection.value = undefined
  isRotating.value = false
  rotateElementId.value = undefined
  // hasClickedElement 和 lastMouseAction 将在 click 事件中清除
}

/**
 * 处理画布鼠标按下（开始框选）
 */
const handleCanvasMouseDown = (event: MouseEvent) => {
  // 重置点击标记，确保可以正常框选
  // 如果点击的是画布本身（不是元素），开始框选
  if (!isDragging.value && !isResizing.value && !isRotating.value) {
    const rect = canvasRef.value?.getBoundingClientRect()
    if (!rect) return

    const startX = event.clientX - rect.left
    const startY = event.clientY - rect.top
    startSelection(startX, startY)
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

  // 如果点击的是画布本身，取消选择
  canvasStore.setSelectedElements([])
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
}

// 组件卸载时移除事件监听
onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('mousemove', handleMouseMove)
    window.removeEventListener('mouseup', handleMouseUp)
    window.removeEventListener('keydown', handleKeydown)
  }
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
  <div ref="canvasContainerRef" class="canvas-container">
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
        <!-- 渲染所有元素（按 zIndex 统一排序） -->
        <component
          :is="elementComponentMap[element.type]"
          v-for="element in sortedElements"
          :key="element.id"
          :element="element as any"
          :is-selected="canvasStore.canvas.selectedElementIds.includes(element.id)"
          @mousedown="handleElementMouseDown($event, element.id)"
          @resize-start="handleResizeStart"
          @rotate-start="handleRotateStart"
          @update:element="canvasStore.updateElement(element.id, $event)"
          @paste="handleTablePaste($event, element.id)"
        />
      </div>

      <!-- 框选框 -->
      <SelectionBox
        :is-selecting="isSelecting"
        :style="selectionBoxStyle"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
.canvas-container {
  width: 100%;
  height: 100%;
  overflow: auto;
  background-color: $bg-tertiary;
  display: flex;
  align-items: center;
  justify-content: center;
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
</style>
