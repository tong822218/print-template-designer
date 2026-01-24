<script setup lang="ts">
/**
 * 文本元素组件
 * 渲染单个文本元素，支持编辑、选择、旋转、调整大小
 */
import { computed, ref, nextTick } from 'vue'
import type { TextElement } from '@core/types'
import { useDataSourceStore } from '@core/stores/dataSource'

interface Props {
  element: TextElement
  isSelected?: boolean
}

interface Emits {
  (e: 'update:element', element: TextElement): void
  (
    e: 'resize-start',
    data: { elementId: string; direction: string; startX: number; startY: number }
  ): void
  (e: 'rotate-start', data: { elementId: string; startX: number; startY: number }): void
}

const props = withDefaults(defineProps<Props>(), {
  isSelected: false,
})

const emit = defineEmits<Emits>()
const dataSourceStore = useDataSourceStore()

// 是否在编辑模式
const isEditing = ref(false)
// 编辑内容
const editContent = ref('')
// 输入框引用
const inputRef = ref<HTMLInputElement>()

/**
 * 显示文本（处理变量替换）
 */
const displayText = computed(() => {
  let text = props.element.content
  
  if (dataSourceStore.isPreviewMode) {
    // 替换 {{ key }} 为真实数据
    text = text.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, key) => {
      const value = dataSourceStore.currentRow[key]
      return value !== undefined ? String(value) : match
    })
  }
  
  return text
})

/**
 * 元素样式
 */
const elementStyle = computed(() => {
  const rotation = props.element.rotation || 0
  const opacity = props.element.opacity ?? 100

  return {
    left: `${props.element.x}px`,
    top: `${props.element.y}px`,
    width: `${props.element.width}px`,
    height: `${props.element.height}px`,
    fontSize: `${props.element.fontSize}px`,
    fontFamily: props.element.fontFamily,
    color: props.element.color,
    backgroundColor: props.element.backgroundColor || 'transparent',
    fontWeight: props.element.bold ? 'bold' : 'normal',
    fontStyle: props.element.italic ? 'italic' : 'normal',
    textDecoration: props.element.underline ? 'underline' : 'none',
    transform: `rotate(${rotation}deg)`,
    opacity: opacity / 100,
  }
})

/**
 * 文本容器样式（用于垂直对齐）
 */
const textContainerStyle = computed(() => {
  const alignMap = {
    top: 'flex-start',
    middle: 'center',
    bottom: 'flex-end',
  }
  return {
    display: 'flex',
    alignItems: alignMap[props.element.verticalAlign],
    justifyContent:
      props.element.textAlign === 'left'
        ? 'flex-start'
        : props.element.textAlign === 'center'
          ? 'center'
          : 'flex-end',
    height: '100%',
    padding: '4px',
    textAlign: props.element.textAlign,
  }
})

/**
 * 开始双击编辑
 */
const handleDoubleClick = () => {
  if (!props.isSelected) return

  isEditing.value = true
  editContent.value = props.element.content

  nextTick(() => {
    inputRef.value?.focus()
    inputRef.value?.select()
  })
}

/**
 * 完成编辑
 */
const finishEdit = () => {
  if (!isEditing.value) return

  isEditing.value = false

  // 只要内容发生变化就保存（包括空格等）
  if (editContent.value !== props.element.content) {
    const updated = { ...props.element, content: editContent.value }
    emit('update:element', updated)
  }
}

/**
 * 处理键盘事件
 */
const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Enter') {
    event.preventDefault()
    finishEdit()
  } else if (event.key === 'Escape') {
    isEditing.value = false
  }
}

/**
 * 失去焦点时完成编辑
 */
const handleBlur = () => {
  finishEdit()
}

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
    class="text-element"
    :class="{ 'is-selected': isSelected, 'is-editing': isEditing }"
    :style="elementStyle"
    @dblclick="handleDoubleClick"
  >
    <!-- 编辑模式 -->
    <input
      v-if="isEditing"
      ref="inputRef"
      v-model="editContent"
      type="text"
      class="edit-input"
      @keydown="handleKeydown"
      @blur="handleBlur"
    />

    <!-- 显示模式 -->
    <div v-else class="text-content" :style="textContainerStyle">
      {{ displayText }}
    </div>

    <!-- 选中时的控制 -->
    <div v-if="isSelected && !isEditing" class="selection-controls">
      <!-- 边框 -->
      <div class="selection-border" />

      <!-- 调整大小的控制点 -->
      <div class="resize-handle top-left" @mousedown.stop="handleResizeStart($event, 'top-left')" />
      <div
        class="resize-handle top-center"
        @mousedown.stop="handleResizeStart($event, 'top-center')"
      />
      <div
        class="resize-handle top-right"
        @mousedown.stop="handleResizeStart($event, 'top-right')"
      />
      <div
        class="resize-handle middle-left"
        @mousedown.stop="handleResizeStart($event, 'middle-left')"
      />
      <div
        class="resize-handle middle-right"
        @mousedown.stop="handleResizeStart($event, 'middle-right')"
      />
      <div
        class="resize-handle bottom-left"
        @mousedown.stop="handleResizeStart($event, 'bottom-left')"
      />
      <div
        class="resize-handle bottom-center"
        @mousedown.stop="handleResizeStart($event, 'bottom-center')"
      />
      <div
        class="resize-handle bottom-right"
        @mousedown.stop="handleResizeStart($event, 'bottom-right')"
      />

      <!-- 旋转控制点 -->
      <div class="rotate-handle" @mousedown.stop="handleRotateStart($event)" />
      <div class="rotate-line" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.text-element {
  position: absolute;
  cursor: move;
  user-select: none;
  box-sizing: border-box;
  overflow: visible;

  &.is-selected {
    outline: 2px solid transparent;
    outline-offset: -1px;
  }

  &.is-editing {
    cursor: text;
  }
}

.edit-input {
  width: 100%;
  height: 100%;
  border: 2px solid $primary-color;
  border-radius: $border-radius-sm;
  padding: 4px;
  font-size: inherit;
  font-family: inherit;
  color: inherit;
  background-color: #fff;
  outline: none;
}

.text-content {
  width: 100%;
  white-space: pre-wrap;
  word-break: break-word;
  pointer-events: none;
}

.selection-controls {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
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
  cursor: pointer;
  pointer-events: auto;
  z-index: 1;
  transition: all 0.15s ease;

  &:hover {
    background-color: $primary-color;
  }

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
