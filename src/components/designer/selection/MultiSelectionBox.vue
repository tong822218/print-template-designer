<script setup lang="ts">
/**
 * 多选包围盒组件
 * 显示选中多个元素的最小包围盒，支持拖动
 */
import { computed } from 'vue'
import type { Element } from '@/types'

interface Props {
  elements: Element[]
  zoomScale: number
}

interface Emits {
  (e: 'drag-start', event: MouseEvent): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

/**
 * 计算选中元素的最小包围盒
 * 计算所有元素的外边缘，包括边框
 */
const boundingBox = computed(() => {
  if (props.elements.length === 0) return null

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  props.elements.forEach(element => {
    const elementRight = element.x + element.width
    const elementBottom = element.y + element.height

    minX = Math.min(minX, element.x)
    minY = Math.min(minY, element.y)
    maxX = Math.max(maxX, elementRight)
    maxY = Math.max(maxY, elementBottom)
  })

  // 包围盒应该完全包含所有元素，边框在包围盒内部
  // 所以包围盒的位置和大小应该与元素的边界一致
  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  }
})

/**
 * 包围盒样式
 * 确保与元素组件使用相同的定位方式
 */
const boxStyle = computed(() => {
  if (!boundingBox.value) return {}

  return {
    left: `${boundingBox.value.x}px`,
    top: `${boundingBox.value.y}px`,
    width: `${boundingBox.value.width}px`,
    height: `${boundingBox.value.height}px`,
    position: 'absolute',
  }
})

/**
 * 处理拖动开始
 */
const handleDragStart = (event: MouseEvent) => {
  emit('drag-start', event)
}
</script>

<template>
  <div
    v-if="boundingBox"
    class="multi-selection-box"
    :style="boxStyle"
    @mousedown="handleDragStart"
  >
    <!-- 边框 -->
    <div class="selection-border" />

    <!-- 元素数量提示 -->
    <div class="element-count">{{ elements.length }} 个元素</div>
  </div>
</template>

<style scoped lang="scss">
.multi-selection-box {
  position: absolute;
  pointer-events: auto;
  cursor: move;
  z-index: 999;
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

.selection-border {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border: 2px solid $primary-color;
  background-color: rgba($primary-color, 0.05);
  pointer-events: none;
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

.element-count {
  position: absolute;
  bottom: -28px;
  left: 0;
  background-color: rgba(0, 0, 0, 0.8);
  color: #fff;
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 2px;
  white-space: nowrap;
  pointer-events: none;
}
</style>
