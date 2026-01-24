<script setup lang="ts">
/**
 * 多选包围盒组件
 * 显示选中多个元素的最小包围盒，支持拖动
 */
import { computed } from 'vue'
import { useCanvasStore } from '@core/stores/canvas'
import { useAlignment } from '@core/composables/alignment/useAlignment'
import type { Element } from '@core/types'

interface Props {
  elements: Element[]
  zoomScale: number
}

interface Emits {
  (e: 'drag-start', event: MouseEvent): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const canvasStore = useCanvasStore()
const { alignElements, canAlign } = useAlignment()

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

/**
 * 对齐操作
 */
const handleAlign = (type: string) => {
  const elements = props.elements
  const updates = alignElements(elements, type as any)

  if (updates) {
    // 应用更新
    updates.forEach((update, index) => {
      if (update && elements[index]) {
        canvasStore.updateElement(elements[index].id, update)
      }
    })
  }
}

/**
 * 判断是否可以对齐
 */
const canAlignAction = (type: string) => {
  return canAlign(props.elements, type as any)
}

/**
 * 对齐按钮配置
 */
const alignButtons = [
  { type: 'left', icon: 'M3 21h18M5 21V7h3v14H5zM10 7v14', label: '左对齐' },
  { type: 'center-h', icon: 'M12 3v18M3 12h18', label: '水平居中' },
  { type: 'right', icon: 'M3 21h18M16 7v14h3V7h-3z', label: '右对齐' },
  { type: 'top', icon: 'M21 3H3v3h18V3zM21 10v14', label: '顶部对齐' },
  { type: 'center-v', icon: 'M3 12h18M12 3v18', label: '垂直居中' },
  { type: 'bottom', icon: 'M21 21H3v-3h18v3zM21 14V10', label: '底部对齐' },
  { type: 'dist-h', icon: 'M3 12h18M3 12l3-3m12 0l3 3', label: '水平分布' },
  { type: 'dist-v', icon: 'M12 3v18M12 21l-3-3m0-12l3 3', label: '垂直分布' },
]
</script>

<template>
  <div
    v-if="boundingBox"
    class="multi-selection-box"
    :style="boxStyle as any"
    @mousedown="handleDragStart"
  >
    <!-- 边框 -->
    <div class="selection-border" />

    <!-- 对齐工具栏 -->
    <div class="alignment-toolbar">
      <button
        v-for="btn in alignButtons"
        :key="btn.type"
        class="align-btn"
        :disabled="!canAlignAction(btn.type)"
        :title="btn.label"
        @click.stop="handleAlign(btn.type)"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path :d="btn.icon" />
        </svg>
      </button>
    </div>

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

.alignment-toolbar {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px;
  background-color: $bg-primary;
  border: 1px solid $border-color;
  border-radius: $border-radius-md;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  pointer-events: auto;
  white-space: nowrap;
}

.align-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: transparent;
  border: 1px solid transparent;
  border-radius: $border-radius-sm;
  cursor: pointer;
  transition: all 0.15s ease;

  svg {
    width: 16px;
    height: 16px;
  }

  &:hover:not(:disabled) {
    background-color: $bg-secondary;
    border-color: $border-color;
  }

  &:active:not(:disabled) {
    transform: scale(0.95);
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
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
