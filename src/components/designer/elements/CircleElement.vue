<script setup lang="ts">
/**
 * 圆形元素组件
 * 渲染单个圆形元素，支持填充色、边框、调整大小和旋转
 */
import { computed } from 'vue'
import type { CircleElement } from '@/types'

interface Props {
  element: CircleElement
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
    backgroundColor: props.element.backgroundColor,
    borderWidth: `${props.element.borderWidth || 0}px`,
    borderColor: props.element.borderColor || '#000000',
    borderStyle: (props.element.borderWidth || 0) > 0 ? 'solid' : 'none',
    borderRadius: '50%',
    transform: `rotate(${rotation}deg)`,
    opacity: opacity / 100,
  }
})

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
    class="circle-element"
    :class="{ 'is-selected': isSelected }"
    :style="elementStyle"
  >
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
    </div>
  </div>
</template>

<style scoped lang="scss">
.circle-element {
  position: absolute;
  cursor: move;
  user-select: none;
  box-sizing: border-box;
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
  border-radius: 50%;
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
</style>
