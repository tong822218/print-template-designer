<script setup lang="ts">
/**
 * 对齐工具栏组件
 * 提供多种对齐和分布操作
 */
import { computed } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import { useAlignment } from '@/composables/alignment/useAlignment'

const canvasStore = useCanvasStore()
const { alignElements, canAlign } = useAlignment()

/**
 * 选中的元素
 */
const selectedElements = computed(() =>
  canvasStore.canvas.elements.filter((el) =>
    canvasStore.canvas.selectedElementIds.includes(el.id)
  )
)

/**
 * 对齐操作
 */
const handleAlign = (type: string) => {
  const elements = selectedElements.value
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
  return canAlign(selectedElements.value, type as any)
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
  <div class="alignment-toolbar">
    <div class="toolbar-group">
      <div class="toolbar-title">对齐</div>
      <div class="toolbar-buttons">
        <button
          v-for="btn in alignButtons"
          :key="btn.type"
          class="align-btn"
          :disabled="!canAlignAction(btn.type)"
          :title="btn.label"
          @click="handleAlign(btn.type)"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path :d="btn.icon" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.alignment-toolbar {
  padding: $spacing-sm;
  border-bottom: 1px solid $border-color;

  .toolbar-group {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
  }

  .toolbar-title {
    font-size: 12px;
    font-weight: 600;
    color: $text-secondary;
    white-space: nowrap;
  }

  .toolbar-buttons {
    display: flex;
    gap: $spacing-xs;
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
}
</style>
