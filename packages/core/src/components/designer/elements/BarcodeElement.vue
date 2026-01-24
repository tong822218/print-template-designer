<script setup lang="ts">
/**
 * 条形码元素组件
 * 使用 JsBarcode 库生成条形码
 */
import { ref, onMounted, watch, computed } from 'vue'
import JsBarcode from 'jsbarcode'
import type { BarcodeElement } from '@core/types'

interface Props {
  element: BarcodeElement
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

const barcodeRef = ref<SVGElement>()

/**
 * 条形码样式
 */
const barcodeStyle = computed(() => {
  const opacity = props.element.opacity ?? 100
  return {
    position: 'absolute' as const,
    left: `${props.element.x}px`,
    top: `${props.element.y}px`,
    width: `${props.element.width}px`,
    height: `${props.element.height}px`,
    transform: `rotate(${props.element.rotation || 0}deg)`,
    opacity: opacity / 100,
    cursor: 'move',
    pointerEvents: 'auto' as const,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: props.element.backgroundColor || 'transparent',
  }
})

/**
 * 生成条形码
 */
const generateBarcode = () => {
  if (!barcodeRef.value) return

  try {
    JsBarcode(barcodeRef.value, props.element.data, {
      format: props.element.format as any,
      width: props.element.barWidth,
      height: props.element.barHeight,
      displayValue: props.element.displayValue,
      fontSize: props.element.fontSize || 12,
      lineColor: props.element.lineColor || '#000000',
      background: props.element.backgroundColor || '#ffffff',
      margin: props.element.margin || 10,
      valid: function (valid: boolean) {
        if (!valid) {
          console.error('Invalid barcode data')
        }
      },
    })
  } catch (error) {
    console.error('Failed to generate barcode:', error)
  }
}

/**
 * 组件挂载时生成条形码
 */
onMounted(() => {
  generateBarcode()
})

/**
 * 监听条形码属性变化，重新生成
 */
watch(
  () => [
    props.element.data,
    props.element.format,
    props.element.barWidth,
    props.element.barHeight,
    props.element.lineColor,
    props.element.backgroundColor,
  ],
  () => {
    generateBarcode()
  },
  { deep: true }
)

/**
 * 处理鼠标按下
 */
const handleMouseDown = (event: MouseEvent) => {
  event.stopPropagation()
  emit('mousedown', event)
}
</script>

<template>
  <div :style="barcodeStyle" class="barcode-element" @mousedown="handleMouseDown">
    <svg ref="barcodeRef" />

    <!-- 选中时的边框 -->
    <div v-if="isSelected" class="selection-border" />

    <!-- 调整大小手柄 -->
    <template v-if="isSelected">
      <div
        class="resize-handle top-left"
        @mousedown.stop="
          emit('resize-start', {
            elementId: element.id,
            direction: 'top-left',
            startX: $event.clientX,
            startY: $event.clientY,
          })
        "
      />
      <div
        class="resize-handle top-right"
        @mousedown.stop="
          emit('resize-start', {
            elementId: element.id,
            direction: 'top-right',
            startX: $event.clientX,
            startY: $event.clientY,
          })
        "
      />
      <div
        class="resize-handle bottom-left"
        @mousedown.stop="
          emit('resize-start', {
            elementId: element.id,
            direction: 'bottom-left',
            startX: $event.clientX,
            startY: $event.clientY,
          })
        "
      />
      <div
        class="resize-handle bottom-right"
        @mousedown.stop="
          emit('resize-start', {
            elementId: element.id,
            direction: 'bottom-right',
            startX: $event.clientX,
            startY: $event.clientY,
          })
        "
      />
    </template>

    <!-- 旋转手柄 -->
    <div
      v-if="isSelected"
      class="rotate-handle"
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
  </div>
</template>

<style scoped lang="scss">
.barcode-element {
  position: absolute;
  user-select: none;

  svg {
    max-width: 100%;
    max-height: 100%;
  }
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
  background-color: $bg-primary;
  border: 2px solid $primary-color;
  border-radius: 2px;
  z-index: 10;

  &.top-left {
    top: -5px;
    left: -5px;
    cursor: nw-resize;
  }

  &.top-right {
    top: -5px;
    right: -5px;
    cursor: ne-resize;
  }

  &.bottom-left {
    bottom: -5px;
    left: -5px;
    cursor: sw-resize;
  }

  &.bottom-right {
    bottom: -5px;
    right: -5px;
    cursor: se-resize;
  }

  &:hover {
    background-color: $primary-color;
  }
}

.rotate-handle {
  position: absolute;
  top: -30px;
  left: 50%;
  transform: translateX(-50%);
  width: 24px;
  height: 24px;
  background-color: $bg-primary;
  border: 2px solid $primary-color;
  border-radius: $border-radius-sm;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
  transition: all 0.15s ease;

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
