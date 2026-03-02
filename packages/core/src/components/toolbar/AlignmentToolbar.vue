<script setup lang="ts">
/**
 * 对齐工具栏组件
 * 提供多种对齐和分布操作
 */
import { computed } from 'vue'
import { useCanvasStore } from '@core/stores/canvas'
import { useAlignment } from '@core/composables/alignment/useAlignment'
import SvgIcon from '@core/components/common/SvgIcon.vue'

const canvasStore = useCanvasStore()
const { alignElements, canAlign } = useAlignment()

/**
 * 选中的元素
 */
const selectedElements = computed(() => canvasStore.canvas.elements.filter(el => canvasStore.canvas.selectedElementIds.includes(el.id)))

/**
 * 对齐操作
 */
const handleAlign = (type: string) => {
  const elements = selectedElements.value
  const updates = alignElements(elements, type as any)

  if (updates) {
    // 批量操作只记录一次历史
    canvasStore.saveToHistory()

    // 应用更新
    updates.forEach((update, index) => {
      if (update && elements[index]) {
        const element = elements[index]
        const hasXChanged = update.x !== undefined && update.x !== element.x
        const hasYChanged = update.y !== undefined && update.y !== element.y

        if (hasXChanged || hasYChanged) {
          canvasStore.updateElementWithoutHistory(element.id, update)
        }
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
  { type: 'left', icon: 'alignLeft', label: '左对齐' },
  { type: 'center-h', icon: 'alignCenterH', label: '水平居中' },
  { type: 'right', icon: 'alignRight', label: '右对齐' },
  { type: 'top', icon: 'alignTop', label: '顶部对齐' },
  { type: 'center-v', icon: 'alignCenterV', label: '垂直居中' },
  { type: 'bottom', icon: 'alignBottom', label: '底部对齐' },
  { type: 'dist-h', icon: 'distributeH', label: '水平分布' },
  { type: 'dist-v', icon: 'distributeV', label: '垂直分布' },
]
</script>

<template>
  <div class="alignment-toolbar">
    <div class="toolbar-group">
      <div class="toolbar-title">对齐</div>
      <div class="toolbar-buttons">
        <button v-for="btn in alignButtons" :key="btn.type" class="align-btn" :disabled="!canAlignAction(btn.type)" :title="btn.label" @click="handleAlign(btn.type)">
          <SvgIcon :name="btn.icon"
:size="16" />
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
