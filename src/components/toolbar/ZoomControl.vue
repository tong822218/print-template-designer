<script setup lang="ts">
/**
 * 缩放控制组件
 * 提供简洁的缩放控制功能
 */
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

const zoom = computed(() => appStore.zoom)

/**
 * 放大（每次+25%）
 */
const handleZoomIn = () => {
  appStore.setZoom(Math.min(200, zoom.value + 25))
}

/**
 * 缩小（每次-25%）
 */
const handleZoomOut = () => {
  appStore.setZoom(Math.max(25, zoom.value - 25))
}

/**
 * 重置缩放（单击显示）
 */
const handleResetZoom = () => {
  appStore.setZoom(100)
}
</script>

<template>
  <div class="zoom-controls">
    <!-- 缩小按钮 -->
    <button class="zoom-btn" @click="handleZoomOut" title="缩小 (Ctrl+-)">
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 13H5v-2h14v2z"/>
      </svg>
    </button>

    <!-- 当前缩放显示（可单击重置） -->
    <div class="zoom-display" @click="handleResetZoom" title="单击重置为100%">
      {{ zoom }}%
    </div>

    <!-- 放大按钮 -->
    <button class="zoom-btn" @click="handleZoomIn" title="放大 (Ctrl++)">
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
      </svg>
    </button>
  </div>
</template>

<style scoped lang="scss">
.zoom-controls {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
  padding: 0 $spacing-md;
  border-left: 1px solid $border-color;
}

.zoom-btn {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid $border-color;
  border-radius: $border-radius-sm;
  background: $bg-primary;
  cursor: pointer;
  transition: all 0.15s ease;

  svg {
    width: 16px;
    height: 16px;
    color: $text-secondary;
  }

  &:hover {
    border-color: $primary-color;
    background: rgba($primary-color, 0.1);

    svg {
      color: $primary-color;
    }
  }

  &:active {
    transform: scale(0.95);
  }
}

.zoom-display {
  min-width: 48px;
  padding: 4px 8px;
  text-align: center;
  font-size: 13px;
  font-weight: 500;
  color: $text-primary;
  border-radius: $border-radius-sm;
  cursor: pointer;
  user-select: none;
  transition: all 0.15s ease;

  &:hover {
    background-color: rgba($primary-color, 0.08);
    color: $primary-color;
  }

  &:active {
    background-color: rgba($primary-color, 0.15);
  }
}
</style>
