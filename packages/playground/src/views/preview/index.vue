<script setup lang="ts">
/**
 * 预览视图
 * 用于预览设计好的模板（只读模式）
 */
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useCanvasStore, ElementType } from '@print-designer/core'
// 手动引入核心组件，注意路径可能需要根据构建配置调整
import TextElement from '@core/components/designer/elements/TextElement.vue'
import ImageElement from '@core/components/designer/elements/ImageElement.vue'
import RectangleElement from '@core/components/designer/elements/RectangleElement.vue'
import CircleElement from '@core/components/designer/elements/CircleElement.vue'
import TableElement from '@core/components/designer/elements/TableElement.vue'
import LineElement from '@core/components/designer/elements/LineElement.vue'
import BarcodeElement from '@core/components/designer/elements/BarcodeElement.vue'
import QrCodeElement from '@core/components/designer/elements/QrCodeElement.vue'

const router = useRouter()
const canvasStore = useCanvasStore()

/**
 * 元素类型到组件的映射
 */
const elementComponentMap: Record<ElementType, any> = {
  [ElementType.TEXT]: TextElement,
  [ElementType.IMAGE]: ImageElement,
  [ElementType.RECTANGLE]: RectangleElement,
  [ElementType.CIRCLE]: CircleElement,
  [ElementType.TABLE]: TableElement,
  [ElementType.LINE]: LineElement,
  [ElementType.BARCODE]: BarcodeElement,
  [ElementType.QR_CODE]: QrCodeElement,
}

/**
 * 是否全屏模式
 */
const isFullscreen = ref(false)

/**
 * 画布样式
 */
const canvasStyle = computed(() => ({
  width: `${canvasStore.canvas.width}px`,
  height: `${canvasStore.canvas.height}px`,
  backgroundColor: canvasStore.canvas.backgroundColor,
}))

/**
 * 所有可见元素按 zIndex 排序（统一排序以正确处理不同类型元素之间的遮挡关系）
 */
const sortedElements = computed(() =>
  canvasStore.canvas.elements
    .filter(el => el.visible !== false)
    .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
)

/**
 * 返回设计器
 */
const goBack = () => {
  router.push('/designer')
}

/**
 * 打印
 */
const handlePrint = () => {
  window.print()
}

/**
 * 切换全屏
 */
const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
    isFullscreen.value = true
  } else {
    document.exitFullscreen()
    isFullscreen.value = false
  }
}

/**
 * 监听全屏变化
 */
const handleFullscreenChange = () => {
  isFullscreen.value = !!document.fullscreenElement
}

onMounted(() => {
  document.addEventListener('fullscreenchange', handleFullscreenChange)
})

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
})
</script>

<template>
  <div class="preview-container">
    <!-- 工具栏 -->
    <div class="preview-toolbar">
      <button class="toolbar-btn" @click="goBack" title="返回">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        返回
      </button>

      <div class="toolbar-spacer" />

      <button class="toolbar-btn" @click="handlePrint" title="打印">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="6 9 6 2 18 2 18 9" />
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          <rect x="6" y="14" width="12" height="8" />
        </svg>
        打印
      </button>

      <button
        class="toolbar-btn"
        :title="isFullscreen ? '退出全屏' : '全屏'"
        @click="toggleFullscreen"
      >
        <svg
          v-if="!isFullscreen"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path
            d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"
          />
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path
            d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"
          />
        </svg>
        {{ isFullscreen ? '退出全屏' : '全屏' }}
      </button>
    </div>

    <!-- 预览内容 -->
    <div class="preview-content">
      <div class="canvas-wrapper">
        <div class="canvas" :style="canvasStyle">
          <!-- 渲染所有元素（按 zIndex 统一排序，只读模式） -->
          <component
            :is="elementComponentMap[element.type]"
            v-for="element in sortedElements"
            :key="element.id"
            :element="element as any"
            :is-selected="false"
            v-bind="element.type === ElementType.TABLE ? { isPreview: true } : {}"
          />
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="canvasStore.canvas.elements.length === 0" class="empty-state">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        width="64"
        height="64"
      >
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <polyline points="21 15 16 10 5 21" />
      </svg>
      <p>画布为空</p>
      <p class="empty-hint">请先在设计器中添加元素</p>
    </div>
  </div>
</template>

<style scoped lang="scss">
.preview-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background-color: $bg-tertiary;
  position: relative;
}

.preview-toolbar {
  height: $header-height;
  background-color: $bg-primary;
  border-bottom: 1px solid $border-color;
  display: flex;
  align-items: center;
  padding: 0 $spacing-md;
  gap: $spacing-sm;
  z-index: 10;
}

.toolbar-spacer {
  flex: 1;
}

.toolbar-btn {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
  padding: $spacing-xs $spacing-sm;
  background-color: transparent;
  border: 1px solid $border-color;
  border-radius: $border-radius-sm;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  color: $text-primary;
  transition: all 0.15s ease;

  svg {
    width: 16px;
    height: 16px;
  }

  &:hover {
    background-color: $bg-secondary;
    border-color: $primary-color;
    color: $primary-color;
  }

  &:active {
    transform: scale(0.98);
  }
}

.preview-content {
  flex: 1;
  overflow: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: $spacing-xl;
}

.canvas-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
}

.canvas {
  position: relative;
  box-shadow: $shadow-lg;
}

.empty-state {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $spacing-md;
  color: $text-secondary;

  p {
    margin: 0;
    font-size: 16px;
  }

  .empty-hint {
    font-size: 14px;
    opacity: 0.7;
  }
}

/* 打印样式 */
@media print {
  .preview-toolbar {
    display: none;
  }

  .preview-content {
    padding: 0;
    overflow: visible;
  }

  .canvas-wrapper {
    padding: 0;
  }

  .canvas {
    box-shadow: none;
  }
}
</style>
