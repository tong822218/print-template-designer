<script setup lang="ts">
/**
 * 二维码元素组件
 * 使用 qrcode 库生成二维码
 */
import { ref, onMounted, watch, computed } from 'vue'
// @ts-expect-error - qrcode 没有类型定义
import QRCode from 'qrcode'
import type { QrCodeElement } from '@core/types'

interface Props {
  element: QrCodeElement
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

const qrCodeDataUrl = ref<string>('')

/**
 * 二维码样式
 */
const qrCodeStyle = computed(() => {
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
    backgroundColor: props.element.lightColor || '#ffffff',
    padding: '10px',
    boxSizing: 'border-box' as const,
  }
})

/**
 * 生成二维码
 */
const generateQrCode = async () => {
  try {
    const dataUrl = await QRCode.toDataURL(props.element.data, {
      width: Math.min(props.element.width, props.element.height) - 20,
      margin: props.element.margin || 1,
      color: {
        dark: props.element.darkColor || '#000000',
        light: props.element.lightColor || '#ffffff',
      },
      errorCorrectionLevel: props.element.errorCorrectionLevel || 'M',
    })
    qrCodeDataUrl.value = dataUrl
  } catch (error) {
    console.error('Failed to generate QR code:', error)
  }
}

/**
 * 组件挂载时生成二维码
 */
onMounted(() => {
  generateQrCode()
})

/**
 * 监听二维码属性变化，重新生成
 */
watch(
  () => [
    props.element.data,
    props.element.darkColor,
    props.element.lightColor,
    props.element.errorCorrectionLevel,
    props.element.margin,
  ],
  () => {
    generateQrCode()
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
  <div :style="qrCodeStyle" class="qrcode-element" @mousedown="handleMouseDown">
    <img v-if="qrCodeDataUrl" :src="qrCodeDataUrl" alt="QR Code" class="qrcode-image" />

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
.qrcode-element {
  position: absolute;
  user-select: none;

  .qrcode-image {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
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
