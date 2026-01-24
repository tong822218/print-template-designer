<script setup lang="ts">
/**
 * 框选框组件
 * 显示在画布上的选择框
 */
import { computed } from 'vue'

interface Props {
  isSelecting: boolean
  style: Record<string, string>
}

const props = defineProps<Props>()

/**
 * 框选框样式
 */
const boxStyle = computed(() => ({
  ...props.style,
  position: 'absolute' as const,
  border: '1px dashed #3b82f6',
  backgroundColor: 'rgba(59, 130, 246, 0.1)',
  pointerEvents: 'none' as const,
  zIndex: 1000,
  display: props.isSelecting ? 'block' : ('none' as const),
}))
</script>

<template>
  <div v-if="isSelecting"
:style="boxStyle" class="selection-box">
    <!-- 尺寸提示 -->
    <div class="size-tooltip">
      {{ Math.round(parseFloat(style.width) || 0) }} × {{ Math.round(parseFloat(style.height) || 0) }}
    </div>
  </div>
</template>

<style scoped lang="scss">
.selection-box {
  position: absolute;
  border: 1px dashed $primary-color;
  background-color: rgba($primary-color, 0.1);
  pointer-events: none;
  z-index: 1000;

  .size-tooltip {
    position: absolute;
    bottom: -25px;
    left: 0;
    background-color: rgba(0, 0, 0, 0.8);
    color: #ffffff;
    font-size: 12px;
    padding: 2px 6px;
    border-radius: 2px;
    white-space: nowrap;
  }
}
</style>
