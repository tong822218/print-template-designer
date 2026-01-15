<script setup lang="ts">
/**
 * 图片元素组件
 * 渲染单个图片元素，支持上传、预览、调整大小和旋转
 */
import { computed, ref } from 'vue'
import type { ImageElement } from '@/types'

interface Props {
  element: ImageElement
  isSelected?: boolean
}

interface Emits {
  (e: 'resize-start', data: { elementId: string; direction: string; startX: number; startY: number }): void
  (e: 'rotate-start', data: { elementId: string; startX: number; startY: number }): void
}

const props = withDefaults(defineProps<Props>(), {
  isSelected: false,
})

const emit = defineEmits<Emits>()

// 文件输入框引用
const fileInputRef = ref<HTMLInputElement>()

// 鼠标按下位置
const mouseDownPosition = ref({ x: 0, y: 0 })

/**
 * 元素样式
 */
const elementStyle = computed(() => {
  const rotation = props.element.rotation || 0
  const opacity = props.element.opacity ?? 100

  return {
    left: `${props.element.x}px`,
    top: `${props.element.y}px`,
    width: `${props.element.width}px`,
    height: `${props.element.height}px`,
    transform: `rotate(${rotation}deg)`,
    opacity: opacity / 100,
  }
})

/**
 * 图片样式
 */
const imageStyle = computed(() => ({
  width: '100%',
  height: '100%',
  objectFit: props.element.fit,
  display: 'block',
}))

/**
 * 触发文件选择
 */
const triggerFileSelect = () => {
  fileInputRef.value?.click()
}

/**
 * 处理元素鼠标按下（记录位置）
 */
const handleElementMouseDown = (event: MouseEvent) => {
  mouseDownPosition.value = { x: event.clientX, y: event.clientY }
}

/**
 * 处理元素鼠标抬起（判断是否是点击）
 */
const handleElementMouseUp = (event: MouseEvent) => {
  const dx = Math.abs(event.clientX - mouseDownPosition.value.x)
  const dy = Math.abs(event.clientY - mouseDownPosition.value.y)

  // 如果移动距离小于 5px，认为是点击
  if (dx < 5 && dy < 5) {
    triggerFileSelect()
  }
}

/**
 * 处理文件选择
 */
const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  // 创建预览 URL
  const reader = new FileReader()
  reader.onload = (e) => {
    const result = e.target?.result as string
    // 这里需要通知父组件更新 src
    // 暂时直接修改元素（实际应该通过事件通知父组件）
    if (result) {
      props.element.src = result
    }
  }
  reader.readAsDataURL(file)

  // 清空 input 以便可以重复选择同一文件
  target.value = ''
}

/**
 * 开始调整大小
 */
const handleResizeStart = (event: MouseEvent, direction: string) => {
  event.stopPropagation()
  emit('resize-start', {
    elementId: props.element.id,
    direction,
    startX: event.clientX,
    startY: event.clientY,
  })
}

/**
 * 开始旋转
 */
const handleRotateStart = (event: MouseEvent) => {
  event.stopPropagation()
  emit('rotate-start', {
    elementId: props.element.id,
    startX: event.clientX,
    startY: event.clientY,
  })
}
</script>

<template>
  <div
    class="image-element"
    :class="{ 'is-selected': isSelected }"
    :style="elementStyle"
    @mousedown="handleElementMouseDown"
    @mouseup="handleElementMouseUp"
  >
    <!-- 图片 -->
    <img v-if="element.src" :src="element.src" :style="imageStyle" alt="" />

    <!-- 占位符（没有图片时） -->
    <div v-else class="image-placeholder">
      <div class="placeholder-icon">🖼️</div>
      <div class="placeholder-text">点击上传图片</div>
    </div>

    <!-- 上传按钮（选中时显示） -->
    <input
      ref="fileInputRef"
      type="file"
      accept="image/*"
      style="display: none"
      @change="handleFileChange"
    />

    <!-- 选中时的控制 -->
    <div v-if="isSelected" class="selection-controls">
      <!-- 边框 -->
      <div class="selection-border"></div>

      <!-- 调整大小的控制点 -->
      <div
        class="resize-handle top-left"
        @mousedown.stop="handleResizeStart($event, 'top-left')"
      ></div>
      <div
        class="resize-handle top-center"
        @mousedown.stop="handleResizeStart($event, 'top-center')"
      ></div>
      <div
        class="resize-handle top-right"
        @mousedown.stop="handleResizeStart($event, 'top-right')"
      ></div>
      <div
        class="resize-handle middle-left"
        @mousedown.stop="handleResizeStart($event, 'middle-left')"
      ></div>
      <div
        class="resize-handle middle-right"
        @mousedown.stop="handleResizeStart($event, 'middle-right')"
      ></div>
      <div
        class="resize-handle bottom-left"
        @mousedown.stop="handleResizeStart($event, 'bottom-left')"
      ></div>
      <div
        class="resize-handle bottom-center"
        @mousedown.stop="handleResizeStart($event, 'bottom-center')"
      ></div>
      <div
        class="resize-handle bottom-right"
        @mousedown.stop="handleResizeStart($event, 'bottom-right')"
      ></div>

      <!-- 旋转控制点 -->
      <div class="rotate-handle" @mousedown.stop="handleRotateStart($event)"></div>
      <div class="rotate-line"></div>

      <!-- 上传按钮 -->
      <div class="upload-button" @click="triggerFileSelect">更换图片</div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.image-element {
  position: absolute;
  cursor: move;
  user-select: none;
  box-sizing: border-box;
  overflow: hidden;
  background-color: #f5f5f5;

  &.is-selected {
    outline: 2px solid transparent;
    outline-offset: -1px;
  }
}

img {
  pointer-events: none;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: $bg-secondary;
  border: 2px dashed $border-color;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: $primary-color;
    background-color: rgba($primary-color, 0.05);
  }
}

.placeholder-icon {
  font-size: 48px;
  margin-bottom: $spacing-sm;
}

.placeholder-text {
  font-size: 14px;
  color: $text-secondary;
}

.selection-controls {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.selection-border {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border: 2px solid $primary-color;
  pointer-events: none;
}

.resize-handle {
  position: absolute;
  width: 10px;
  height: 10px;
  background-color: #fff;
  border: 2px solid $primary-color;
  border-radius: 2px;
  cursor: pointer;
  pointer-events: auto;
  z-index: 1;
  transition: all 0.15s ease;

  &:hover {
    background-color: $primary-color;
  }

  &.top-left {
    top: -5px;
    left: -5px;
    cursor: nwse-resize;
  }

  &.top-center {
    top: -5px;
    left: 50%;
    transform: translateX(-50%);
    cursor: ns-resize;
  }

  &.top-right {
    top: -5px;
    right: -5px;
    cursor: nesw-resize;
  }

  &.middle-left {
    top: 50%;
    left: -5px;
    transform: translateY(-50%);
    cursor: ew-resize;
  }

  &.middle-right {
    top: 50%;
    right: -5px;
    transform: translateY(-50%);
    cursor: ew-resize;
  }

  &.bottom-left {
    bottom: -5px;
    left: -5px;
    cursor: nesw-resize;
  }

  &.bottom-center {
    bottom: -5px;
    left: 50%;
    transform: translateX(-50%);
    cursor: ns-resize;
  }

  &.bottom-right {
    bottom: -5px;
    right: -5px;
    cursor: nwse-resize;
  }
}

.rotate-line {
  position: absolute;
  top: -30px;
  left: 50%;
  width: 2px;
  height: 30px;
  background-color: $primary-color;
  transform: translateX(-50%);
  pointer-events: none;
}

.rotate-handle {
  position: absolute;
  top: -36px;
  left: 50%;
  transform: translateX(-50%);
  width: 12px;
  height: 12px;
  background-color: #fff;
  border: 2px solid $primary-color;
  border-radius: 50%;
  cursor: grab;
  pointer-events: auto;
  z-index: 1;

  &:active {
    cursor: grabbing;
  }

  &::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 6px;
    height: 6px;
    background-color: $primary-color;
    border-radius: 50%;
  }
}

.upload-button {
  position: absolute;
  bottom: -36px;
  left: 50%;
  transform: translateX(-50%);
  padding: 4px 12px;
  background-color: $primary-color;
  color: #fff;
  font-size: 12px;
  border-radius: $border-radius-sm;
  cursor: pointer;
  pointer-events: auto;
  white-space: nowrap;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: $primary-hover;
  }
}
</style>
