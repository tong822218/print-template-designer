<script setup lang="ts">
/**
 * 直线元素组件
 * 使用端点坐标系统，支持拖拽和调整大小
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

/**
 * 计算容器的位置和大小
 * 容器应该包含整个直线，包括两个端点
 */
const containerStyle = computed(() => {
  const startX = props.element.startX || 0
  const startY = props.element.startY || 0
  const endX = props.element.endX || 0
  const endY = props.element.endY || 0

  // 计算包含两个端点的矩形区域
  const minX = Math.min(startX, endX)
  const minY = Math.min(startY, endY)
  const maxX = Math.max(startX, endX)
  const maxY = Math.max(startY, endY)

  // 添加一些padding确保手柄完全可见
  const padding = 10

  // 计算容器中心
  const containerCenterX = (minX + maxX) / 2
  const containerCenterY = (minY + maxY) / 2

  // 计算旋转角度
  const rotation = props.element.rotation || 0

  return {
    position: 'absolute' as const,
    left: `${minX - padding}px`,
    top: `${minY - padding}px`,
    width: `${maxX - minX + padding * 2}px`,
    height: `${maxY - minY + padding * 2}px`,
    pointerEvents: 'auto' as const,
    cursor: 'move',
    transform: `rotate(${rotation}deg)`,
    transformOrigin: `${containerCenterX - (minX - padding)}px ${containerCenterY - (minY - padding)}px`,
  }
})

/**
 * 计算相对于容器的端点坐标
 */
const startPoint = computed(() => {
  const startX = props.element.startX || 0
  const startY = props.element.startY || 0
  const endX = props.element.endX || 0
  const endY = props.element.endY || 0

  const minX = Math.min(startX, endX)
  const minY = Math.min(startY, endY)
  const padding = 10

  return {
    x: startX - minX + padding,
    y: startY - minY + padding,
  }
})

const endPoint = computed(() => {
  const startX = props.element.startX || 0
  const startY = props.element.startY || 0
  const endX = props.element.endX || 0
  const endY = props.element.endY || 0

  const minX = Math.min(startX, endX)
  const minY = Math.min(startY, endY)
  const padding = 10

  return {
    x: endX - minX + padding,
    y: endY - minY + padding,
  }
})

/**
 * 直线样式
 */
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

/**
 * 处理鼠标按下
 */
const handleMouseDown = (event: MouseEvent) => {
  event.stopPropagation()
  emit('mousedown', event)
}
</script>

<template>
  <div :style="containerStyle" class="line-element" @mousedown="handleMouseDown">
    <!-- 透明点击区域，使整条直线都容易点击 -->
    <div class="line-hitbox"></div>

    <!-- SVG 直线 -->
    <svg class="line-svg" :width="containerStyle.width" :height="containerStyle.height">
      <line
        :x1="startPoint.x"
        :y1="startPoint.y"
        :x2="endPoint.x"
        :y2="endPoint.y"
        v-bind="strokeStyle"
        stroke-linecap="round"
      />
    </svg>

    <!-- 端点手柄 -->
    <template v-if="isSelected">
      <!-- 起点手柄 -->
      <div
        class="endpoint-handle start-point"
        :style="{
          left: `${startPoint.x}px`,
          top: `${startPoint.y}px`,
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
          left: `${endPoint.x}px`,
          top: `${endPoint.y}px`,
        }"
        @mousedown.stop="emit('resize-start', {
          elementId: element.id,
          direction: 'end',
          startX: $event.clientX,
          startY: $event.clientY,
        })"
      />

      <!-- 旋转手柄 -->
      <div
        class="rotate-handle"
        @mousedown.stop="emit('rotate-start', {
          elementId: element.id,
          startX: $event.clientX,
          startY: $event.clientY,
        })"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
          <path d="M3 3v5h5"></path>
        </svg>
      </div>
    </template>
  </div>
</template>

<style scoped lang="scss">
.line-element {
  position: absolute;
  user-select: none;
  box-sizing: border-box;
}

.line-hitbox {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.line-svg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  z-index: 0;
  pointer-events: none;
}

.endpoint-handle {
  position: absolute;
  width: 12px;
  height: 12px;
  background-color: #fff;
  border: 2px solid $primary-color;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  cursor: crosshair;
  pointer-events: auto;
  z-index: 10;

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
  background-color: #fff;
  border: 2px solid $primary-color;
  border-radius: $border-radius-sm;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
  pointer-events: auto;
  z-index: 10;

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
