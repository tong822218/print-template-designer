<script setup lang="ts">
/**
 * 表格元素组件
 * 渲染单个表格元素，支持调整大小和旋转
 */
import { computed } from 'vue'
import type { TableElement } from '@/types'

interface Props {
  element: TableElement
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
  return {
    left: `${props.element.x}px`,
    top: `${props.element.y}px`,
    width: `${props.element.width}px`,
    height: `${props.element.height}px`,
    transform: `rotate(${rotation}deg)`,
  }
})

/**
 * 计算单元格宽度
 */
const cellWidth = computed(() => {
  return `${100 / props.element.columns}%`
})

/**
 * 计算单元格高度
 */
const cellHeight = computed(() => {
  return `${100 / props.element.rows}%`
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
    class="table-element"
    :class="{ 'is-selected': isSelected }"
    :style="elementStyle"
  >
    <!-- 表格 -->
    <div class="table-container">
      <div
        v-for="(row, rowIndex) in element.data"
        :key="rowIndex"
        class="table-row"
      >
        <div
          v-for="(cell, cellIndex) in row"
          :key="cellIndex"
          class="table-cell"
          :style="{
            width: cellWidth,
            height: cellHeight,
            border: `${element.borderWidth}px solid ${element.borderColor}`,
          }"
        >
          {{ cell }}
        </div>
      </div>
    </div>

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
.table-element {
  position: absolute;
  cursor: move;
  user-select: none;
  box-sizing: border-box;
  overflow: hidden;
}

.table-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #fff;
}

.table-row {
  display: flex;
  flex: 1;
}

.table-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  font-size: 13px;
  color: $text-primary;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.selection-controls {
  position: absolute;
  top: -6px;
  left: -6px;
  right: -6px;
  bottom: -6px;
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
  pointer-events: auto;
  z-index: 1;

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
