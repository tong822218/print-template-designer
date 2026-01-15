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
import TextElement from './elements/TextElement.vue'
import ImageElement from './elements/ImageElement.vue'
import RectangleElement from './elements/RectangleElement.vue'
import CircleElement from './elements/CircleElement.vue'
import TableElement from './elements/TableElement.vue'
import LineElement from './elements/LineElement.vue'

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

// 调整大小相关状态
const isResizing = ref(false)
const resizeElementId = ref<string>()
const resizeDirection = ref<string>()
const resizeStartSize = ref({ width: 0, height: 0, x: 0, y: 0 })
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

  // 记录点击了元素
  hasClickedElement.value = true

  // 设置选中元素
  canvasStore.setSelectedElements([elementId])

  // 记录拖拽状态
  isDragging.value = true
  dragElementId.value = elementId

  // 计算鼠标相对于元素的偏移
  const element = canvasStore.canvas.elements.find((el) => el.id === elementId)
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
  if (!element) return

  isResizing.value = true
  resizeElementId.value = data.elementId
  resizeDirection.value = data.direction
  resizeStartSize.value = {
    width: element.width,
    height: element.height,
    x: element.x,
    y: element.y,
  }
  resizeStartPos.value = { x: data.startX, y: data.startY }
}

/**
 * 开始旋转
 */
const handleRotateStart = (data: { elementId: string; startX: number; startY: number }) => {
  const element = canvasStore.canvas.elements.find((el) => el.id === data.elementId)
  if (!element || !canvasRef.value) return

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
 * 处理全局鼠标移动
 */
const handleMouseMove = (event: MouseEvent) => {
  // 处理拖拽移动
  if (isDragging.value && dragElementId.value) {
    const newX = event.clientX / appStore.zoomScale - dragOffset.value.x
    const newY = event.clientY / appStore.zoomScale - dragOffset.value.y

    canvasStore.updateElement(dragElementId.value, {
      x: newX,
      y: newY,
    })
  }

  // 处理调整大小
  if (isResizing.value && resizeElementId.value && resizeDirection.value) {
    const deltaX = (event.clientX - resizeStartPos.value.x) / appStore.zoomScale
    const deltaY = (event.clientY - resizeStartPos.value.y) / appStore.zoomScale

    const direction = resizeDirection.value
    const updates: Partial<Element> = {}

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

    canvasStore.updateElement(resizeElementId.value, updates)
  }

  // 处理旋转
  if (isRotating.value && rotateElementId.value && canvasRef.value) {
    const element = canvasStore.canvas.elements.find((el) => el.id === rotateElementId.value)
    if (!element) return

    const centerX = element.x + element.width / 2
    const centerY = element.y + element.height / 2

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
  isDragging.value = false
  dragElementId.value = undefined
  isResizing.value = false
  resizeElementId.value = undefined
  resizeDirection.value = undefined
  isRotating.value = false
  rotateElementId.value = undefined
}

/**
 * 处理画布点击（取消选择）
 */
const handleCanvasClick = () => {
  // 如果刚刚点击了元素，则不取消选择
  if (hasClickedElement.value) {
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
 * 按类型过滤元素（避免 v-if 和 v-for 冲突）
 */
const textElements = computed(() =>
  canvasStore.canvas.elements.filter(el => el.visible !== false && el.type === ElementType.TEXT)
)
const imageElements = computed(() =>
  canvasStore.canvas.elements.filter(el => el.visible !== false && el.type === ElementType.IMAGE)
)
const rectangleElements = computed(() =>
  canvasStore.canvas.elements.filter(el => el.visible !== false && el.type === ElementType.RECTANGLE)
)
const circleElements = computed(() =>
  canvasStore.canvas.elements.filter(el => el.visible !== false && el.type === ElementType.CIRCLE)
)
const tableElements = computed(() =>
  canvasStore.canvas.elements.filter(el => el.visible !== false && el.type === ElementType.TABLE)
)
const lineElements = computed(() =>
  canvasStore.canvas.elements.filter(el => el.visible !== false && el.type === ElementType.LINE)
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
        @click="handleCanvasClick"
      >
        <!-- 渲染所有元素 -->
        <TextElement
          v-for="element in textElements"
          :key="element.id"
          :element="element as any"
          :is-selected="canvasStore.canvas.selectedElementIds.includes(element.id)"
          @mousedown="handleElementMouseDown($event, element.id)"
          @resize-start="handleResizeStart"
          @rotate-start="handleRotateStart"
          @update:element="canvasStore.updateElement(element.id, $event)"
        />
        <ImageElement
          v-for="element in imageElements"
          :key="element.id"
          :element="element as any"
          :is-selected="canvasStore.canvas.selectedElementIds.includes(element.id)"
          @mousedown="handleElementMouseDown($event, element.id)"
          @resize-start="handleResizeStart"
          @rotate-start="handleRotateStart"
        />
        <RectangleElement
          v-for="element in rectangleElements"
          :key="element.id"
          :element="element as any"
          :is-selected="canvasStore.canvas.selectedElementIds.includes(element.id)"
          @mousedown="handleElementMouseDown($event, element.id)"
          @resize-start="handleResizeStart"
          @rotate-start="handleRotateStart"
        />
        <CircleElement
          v-for="element in circleElements"
          :key="element.id"
          :element="element as any"
          :is-selected="canvasStore.canvas.selectedElementIds.includes(element.id)"
          @mousedown="handleElementMouseDown($event, element.id)"
          @resize-start="handleResizeStart"
          @rotate-start="handleRotateStart"
        />
        <TableElement
          v-for="element in tableElements"
          :key="element.id"
          :element="element as any"
          :is-selected="canvasStore.canvas.selectedElementIds.includes(element.id)"
          @mousedown="handleElementMouseDown($event, element.id)"
          @resize-start="handleResizeStart"
          @rotate-start="handleRotateStart"
        />
        <LineElement
          v-for="element in lineElements"
          :key="element.id"
          :element="element as any"
          :is-selected="canvasStore.canvas.selectedElementIds.includes(element.id)"
          @mousedown="handleElementMouseDown($event, element.id)"
          @resize-start="handleResizeStart"
          @rotate-start="handleRotateStart"
        />
      </div>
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
