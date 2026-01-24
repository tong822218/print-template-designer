<script setup lang="ts">
/**
 * 直线元素组件
 * 使用 x, y 作为起点，width 作为长度，height 作为线条粗细，rotation 作为旋转角度
 */
import { computed } from 'vue'
import type { LineElement } from '@core/types'

interface Props {
  element: LineElement
  isSelected: boolean
}

interface Emits {
  (e: 'mousedown', event: MouseEvent): void
  (
    e: 'resize-start',
    data: { elementId: string; direction: string; startX: number; startY: number }
  ): void
  (e: 'rotate-start', data: { elementId: string; startX: number; startY: number }): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

/**
 * 计算起点和终点坐标
 */
const startPoint = computed(() => ({
  x: props.element.x,
  y: props.element.y,
}))

const endPoint = computed(() => {
  // 根据旋转角度计算终点
  const angle = ((props.element.rotation || 0) * Math.PI) / 180
  const width = props.element.width
  return {
    x: props.element.x + width * Math.cos(angle),
    y: props.element.y + width * Math.sin(angle),
  }
})

/**
 * 计算容器的位置和大小
 * 容器应该包含整个直线，包括两个端点
 */
const containerStyle = computed(() => {
  const start = startPoint.value
  const end = endPoint.value

  // 计算包含两个端点的矩形区域
  const minX = Math.min(start.x, end.x)
  const minY = Math.min(start.y, end.y)
  const maxX = Math.max(start.x, end.x)
  const maxY = Math.max(start.y, end.y)

  // 添加padding确保手柄完全可见
  const padding = 10

  return {
    position: 'absolute' as const,
    left: `${minX - padding}px`,
    top: `${minY - padding}px`,
    width: `${maxX - minX + padding * 2}px`,
    height: `${maxY - minY + padding * 2}px`,
    pointerEvents: 'auto' as const,
    cursor: 'move',
    opacity: (props.element.opacity ?? 100) / 100,
  }
})

/**
 * 计算相对于容器的端点坐标
 */
const relativeStartPoint = computed(() => {
  const start = startPoint.value
  const end = endPoint.value

  const minX = Math.min(start.x, end.x)
  const minY = Math.min(start.y, end.y)
  const padding = 10

  return {
    x: start.x - minX + padding,
    y: start.y - minY + padding,
  }
})

const relativeEndPoint = computed(() => {
  const start = startPoint.value
  const end = endPoint.value

  const minX = Math.min(start.x, end.x)
  const minY = Math.min(start.y, end.y)
  const padding = 10

  return {
    x: end.x - minX + padding,
    y: end.y - minY + padding,
  }
})

/**
 * 直线样式
 */
const lineStrokeStyle = computed(() => {
  const strokeWidth = Math.max(1, props.element.height) // 使用 height 作为线条粗细
  return {
    stroke: props.element.strokeColor,
    strokeWidth: `${strokeWidth}px`,
    strokeDasharray:
      props.element.strokeStyle === 'dashed'
        ? `${strokeWidth * 3},${strokeWidth}`
        : props.element.strokeStyle === 'dotted'
          ? `${strokeWidth},${strokeWidth}`
          : 'none',
  }
})

/**
 * 计算旋转按钮的位置和旋转
 * 旋转按钮应该在直线中点上方，并跟随直线旋转
 */
const rotateHandleStyle = computed(() => {
  const start = startPoint.value
  const end = endPoint.value

  // 计算直线中点
  const centerX = (start.x + end.x) / 2
  const centerY = (start.y + end.y) / 2

  // 计算中点相对于容器的位置
  const minX = Math.min(start.x, end.x)
  const minY = Math.min(start.y, end.y)
  const padding = 10
  const relativeCenterX = centerX - minX + padding
  const relativeCenterY = centerY - minY + padding

  // 旋转角度
  const rotation = props.element.rotation || 0

  return {
    left: `${relativeCenterX}px`,
    top: `${relativeCenterY}px`,
    transform: `translate(-50%, -50%) rotate(${rotation}deg) translateY(-30px)`,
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
    <div class="line-hitbox" />

    <!-- SVG 直线 -->
    <svg class="line-svg" :width="containerStyle.width" :height="containerStyle.height">
      <line
        :x1="relativeStartPoint.x"
        :y1="relativeStartPoint.y"
        :x2="relativeEndPoint.x"
        :y2="relativeEndPoint.y"
        :stroke="lineStrokeStyle.stroke"
        :stroke-width="lineStrokeStyle.strokeWidth"
        :stroke-dasharray="lineStrokeStyle.strokeDasharray"
        stroke-linecap="round"
      />
    </svg>

    <!-- 端点手柄 -->
    <template v-if="isSelected">
      <!-- 起点手柄 -->
      <div
        class="endpoint-handle start-point"
        :style="{
          left: `${relativeStartPoint.x}px`,
          top: `${relativeStartPoint.y}px`,
        }"
        @mousedown.stop="
          emit('resize-start', {
            elementId: element.id,
            direction: 'start',
            startX: $event.clientX,
            startY: $event.clientY,
          })
        "
      />

      <!-- 终点手柄 -->
      <div
        class="endpoint-handle end-point"
        :style="{
          left: `${relativeEndPoint.x}px`,
          top: `${relativeEndPoint.y}px`,
        }"
        @mousedown.stop="
          emit('resize-start', {
            elementId: element.id,
            direction: 'end',
            startX: $event.clientX,
            startY: $event.clientY,
          })
        "
      />

      <!-- 旋转手柄 -->
      <div
        class="rotate-handle"
        :style="rotateHandleStyle"
        @mousedown.stop="
          emit('rotate-start', {
            elementId: element.id,
            startX: $event.clientX,
            startY: $event.clientY,
          })
        "
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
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
