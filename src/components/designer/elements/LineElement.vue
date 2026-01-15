<script setup lang="ts">
/**
 * 直线元素组件
 * 显示可拖拽、调整大小的直线
 */
import { computed } from 'vue'
import type { LineElement } from '@/types'

interface Props {
  element: LineElement
  isSelected: boolean
}

interface Emits {
  (e: 'mousedown', event: MouseEvent): void
  (e: 'resize-start', data: { elementId: string; direction: string; startX: number; startY: number }): void
  (e: 'rotate-start', data: { elementId: string; startX: number; startY: number }): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 直线样式
const lineStyle = computed(() => ({
  position: 'absolute' as const,
  left: `${props.element.x}px`,
  top: `${props.element.y}px`,
  width: `${props.element.width}px`,
  height: `${props.element.height}px`,
  transform: `rotate(${props.element.rotation || 0}deg)`,
  cursor: 'move',
  pointerEvents: 'auto' as const,
}))

// SVG 直线样式
const svgStyle = computed(() => ({
  width: '100%',
  height: '100%',
  overflow: 'visible' as const,
}))

const strokeStyle = computed(() => {
  const { strokeColor, strokeWidth, strokeStyle } = props.element
  return {
    stroke: strokeColor,
    strokeWidth: strokeWidth,
    strokeDasharray: strokeStyle === 'dashed' ? `${strokeWidth * 3},${strokeWidth}`
                  : strokeStyle === 'dotted' ? `${strokeWidth},${strokeWidth}`
                  : 'none',
  }
})

// 处理鼠标按下
const handleMouseDown = (event: MouseEvent) => {
  event.stopPropagation()
  emit('mousedown', event)
}

// 端点手柄
const showEndpointHandles = computed(() => props.isSelected)
</script>

<template>
  <div :style="lineStyle" class="line-element" @mousedown="handleMouseDown">
    <!-- SVG 直线 -->
    <svg :style="svgStyle">
      <line
        :x1="Math.min(element.startX || 0, element.endX || 0)"
        :y1="Math.min(element.startY || 0, element.endY || 0)"
        :x2="Math.max(element.startX || 0, element.endX || 0)"
        :y2="Math.max(element.startY || 0, element.endY || 0)"
        v-bind="strokeStyle"
        stroke-linecap="round"
      />
    </svg>

    <!-- 端点手柄 -->
    <div v-if="showEndpointHandles" class="endpoint-handles">
      <!-- 起点手柄 -->
      <div
        class="endpoint-handle start-point"
        :style="{
          left: `${Math.min(element.startX || 0, element.endX || 0)}px`,
          top: `${Math.min(element.startY || 0, element.endY || 0)}px`,
        }"
        @mousedown.stop="emit('resize-start', {
          elementId: element.id,
          direction: 'start',
          startX: $event.clientX,
          startY: $event.clientY,
        })"
      />
      <!-- 终点手柄 -->
      <div
        class="endpoint-handle end-point"
        :style="{
          left: `${Math.max(element.startX || 0, element.endX || 0)}px`,
          top: `${Math.max(element.startY || 0, element.endY || 0)}px`,
        }"
        @mousedown.stop="emit('resize-start', {
          elementId: element.id,
          direction: 'end',
          startX: $event.clientX,
          startY: $event.clientY,
        })"
      />
    </div>

    <!-- 旋转手柄 -->
    <div v-if="isSelected" class="rotate-handle" @mousedown.stop="emit('rotate-start', {
      elementId: element.id,
      startX: $event.clientX,
      startY: $event.clientY,
    })">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
        <path d="M3 3v5h5"></path>
      </svg>
    </div>
  </div>
</template>

<style scoped lang="scss">
.line-element {
  position: absolute;
  user-select: none;
}

.endpoint-handles {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.endpoint-handle {
  position: absolute;
  width: 12px;
  height: 12px;
  background-color: $bg-primary;
  border: 2px solid $primary-color;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  cursor: crosshair;
  pointer-events: auto;
  transition: all 0.15s ease;

  &:hover {
    background-color: $primary-color;
    transform: translate(-50%, -50%) scale(1.2);
  }
}

.rotate-handle {
  position: absolute;
  top: -30px;
  left: 50%;
  transform: translateX(-50%);
  width: 24px;
  height: 24px;
  background-color: $bg-primary;
  border: 2px solid $primary-color;
  border-radius: $border-radius-sm;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
  transition: all 0.15s ease;

  &:hover {
    background-color: $primary-color;
    color: #ffffff;
  }

  &:active {
    cursor: grabbing;
  }

  svg {
    width: 14px;
    height: 14px;
  }
}
</style>
