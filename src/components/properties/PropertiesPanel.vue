<script setup lang="ts">
/**
 * 属性面板组件
 * 显示和编辑选中元素的属性
 */
import { computed } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import { ElementType } from '@/types'

const canvasStore = useCanvasStore()

/**
 * 当前选中的元素
 */
const selectedElement = computed(() => {
  if (canvasStore.canvas.selectedElementIds.length === 0) return null
  return canvasStore.canvas.elements.find(
    (el) => el.id === canvasStore.canvas.selectedElementIds[0]
  )
})

/**
 * 是否是文本元素
 */
const isTextElement = computed(
  () => selectedElement.value?.type === ElementType.TEXT
)

/**
 * 是否是图片元素
 */
const isImageElement = computed(
  () => selectedElement.value?.type === ElementType.IMAGE
)

/**
 * 是否是图形元素（矩形或圆形）
 */
const isShapeElement = computed(
  () => selectedElement.value?.type === ElementType.RECTANGLE ||
         selectedElement.value?.type === ElementType.CIRCLE
)

/**
 * 文本元素的属性（用于双向绑定）
 */
const textProps = computed(() => {
  if (!isTextElement.value || !selectedElement.value) return null
  return selectedElement.value as any
})

/**
 * 图片元素的属性（用于双向绑定）
 */
const imageProps = computed(() => {
  if (!isImageElement.value || !selectedElement.value) return null
  return selectedElement.value as any
})

/**
 * 图形元素的属性（用于双向绑定）
 */
const shapeProps = computed(() => {
  if (!isShapeElement.value || !selectedElement.value) return null
  return selectedElement.value as any
})

/**
 * 更新元素属性
 */
const updateProp = (key: string, value: any) => {
  if (!selectedElement.value) return
  canvasStore.updateElement(selectedElement.value.id, { [key]: value })
}

/**
 * 字体选项
 */
const fontFamilies = [
  { label: '宋体', value: 'SimSun' },
  { label: '黑体', value: 'SimHei' },
  { label: '微软雅黑', value: 'Microsoft YaHei' },
  { label: 'Arial', value: 'Arial' },
  { label: 'Times New Roman', value: 'Times New Roman' },
  { label: 'Courier New', value: 'Courier New' },
]

/**
 * 水平对齐方式选项
 */
const textAlignOptions = [
  { label: '左对齐', value: 'left' },
  { label: '居中', value: 'center' },
  { label: '右对齐', value: 'right' },
]

/**
 * 垂直对齐方式选项
 */
const verticalAlignOptions = [
  { label: '顶部', value: 'top' },
  { label: '居中', value: 'middle' },
  { label: '底部', value: 'bottom' },
]

/**
 * 图片适配方式选项
 */
const imageFitOptions = [
  { label: '填充', value: 'fill' },
  { label: '包含', value: 'contain' },
  { label: '覆盖', value: 'cover' },
  { label: '原始', value: 'none' },
]
</script>

<template>
  <div class="properties-panel">
    <div class="panel-header">
      <h3>属性面板</h3>
    </div>

    <div v-if="!selectedElement" class="panel-empty">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
        <circle cx="8.5" cy="8.5" r="1.5"></circle>
        <polyline points="21 15 16 10 5 21"></polyline>
      </svg>
      <p>请选择一个元素</p>
    </div>

    <div v-else class="panel-content">
      <!-- 位置和尺寸 -->
      <div class="property-group">
        <div class="group-title">位置和尺寸</div>
        <div class="property-row">
          <label class="property-label">X 坐标</label>
          <input
            type="number"
            class="property-input"
            :value="Math.round(selectedElement.x)"
            @input="updateProp('x', Number(($event.target as HTMLInputElement).value))"
          />
        </div>
        <div class="property-row">
          <label class="property-label">Y 坐标</label>
          <input
            type="number"
            class="property-input"
            :value="Math.round(selectedElement.y)"
            @input="updateProp('y', Number(($event.target as HTMLInputElement).value))"
          />
        </div>
        <div class="property-row">
          <label class="property-label">宽度</label>
          <input
            type="number"
            class="property-input"
            :value="Math.round(selectedElement.width)"
            @input="updateProp('width', Number(($event.target as HTMLInputElement).value))"
          />
        </div>
        <div class="property-row">
          <label class="property-label">高度</label>
          <input
            type="number"
            class="property-input"
            :value="Math.round(selectedElement.height)"
            @input="updateProp('height', Number(($event.target as HTMLInputElement).value))"
          />
        </div>
        <div class="property-row">
          <label class="property-label">旋转角度</label>
        </div>
        <div class="property-row row-slider">
          <input
            type="range"
            class="property-slider"
            :value="(selectedElement.rotation || 0)"
            min="0"
            max="360"
            step="1"
            @input="updateProp('rotation', Number(($event.target as HTMLInputElement).value))"
          />
          <input
            type="number"
            class="property-input small"
            :value="(selectedElement.rotation || 0)"
            @input="updateProp('rotation', Number(($event.target as HTMLInputElement).value))"
          />
        </div>
      </div>

      <!-- 文本属性 -->
      <div v-if="isTextElement && textProps" class="property-group">
        <div class="group-title">文本属性</div>

        <div class="property-row">
          <label class="property-label">内容</label>
          <input
            type="text"
            class="property-input"
            :value="textProps.content"
            @input="updateProp('content', ($event.target as HTMLInputElement).value)"
          />
        </div>

        <div class="property-row">
          <label class="property-label">字体</label>
          <select
            class="property-select"
            :value="textProps.fontFamily"
            @change="updateProp('fontFamily', ($event.target as HTMLSelectElement).value)"
          >
            <option v-for="font in fontFamilies" :key="font.value" :value="font.value">
              {{ font.label }}
            </option>
          </select>
        </div>

        <div class="property-row">
          <label class="property-label">字号</label>
          <input
            type="number"
            class="property-input"
            :value="textProps.fontSize"
            @input="updateProp('fontSize', Number(($event.target as HTMLInputElement).value))"
            min="8"
            max="200"
          />
        </div>

        <div class="property-row">
          <label class="property-label">文字颜色</label>
          <div class="color-picker-wrapper">
            <input
              type="color"
              class="color-picker"
              :value="textProps.color"
              @input="updateProp('color', ($event.target as HTMLInputElement).value)"
            />
            <input
              type="text"
              class="property-input"
              :value="textProps.color"
              @input="updateProp('color', ($event.target as HTMLInputElement).value)"
            />
          </div>
        </div>

        <div class="property-row">
          <label class="property-label">背景颜色</label>
          <div class="color-picker-wrapper">
            <input
              type="color"
              class="color-picker"
              :value="textProps.backgroundColor || '#ffffff'"
              @input="
                updateProp('backgroundColor', ($event.target as HTMLInputElement).value)
              "
            />
            <input
              type="text"
              class="property-input"
              :value="textProps.backgroundColor || 'transparent'"
              @input="updateProp('backgroundColor', ($event.target as HTMLInputElement).value)"
            />
          </div>
        </div>

        <div class="property-row">
          <label class="property-label">水平对齐</label>
          <select
            class="property-select"
            :value="textProps.textAlign"
            @change="updateProp('textAlign', ($event.target as HTMLSelectElement).value)"
          >
            <option v-for="align in textAlignOptions" :key="align.value" :value="align.value">
              {{ align.label }}
            </option>
          </select>
        </div>

        <div class="property-row">
          <label class="property-label">垂直对齐</label>
          <select
            class="property-select"
            :value="textProps.verticalAlign"
            @change="updateProp('verticalAlign', ($event.target as HTMLSelectElement).value)"
          >
            <option
              v-for="align in verticalAlignOptions"
              :key="align.value"
              :value="align.value"
            >
              {{ align.label }}
            </option>
          </select>
        </div>

        <div class="property-row row-checkbox">
          <label class="checkbox-label">
            <input
              type="checkbox"
              :checked="textProps.bold"
              @change="updateProp('bold', ($event.target as HTMLInputElement).checked)"
            />
            <span>加粗</span>
          </label>
          <label class="checkbox-label">
            <input
              type="checkbox"
              :checked="textProps.italic"
              @change="updateProp('italic', ($event.target as HTMLInputElement).checked)"
            />
            <span>斜体</span>
          </label>
          <label class="checkbox-label">
            <input
              type="checkbox"
              :checked="textProps.underline"
              @change="updateProp('underline', ($event.target as HTMLInputElement).checked)"
            />
            <span>下划线</span>
          </label>
        </div>
      </div>

      <!-- 图片属性 -->
      <div v-if="isImageElement && imageProps" class="property-group">
        <div class="group-title">图片属性</div>

        <div class="property-row">
          <label class="property-label">图片URL</label>
          <input
            type="text"
            class="property-input"
            :value="imageProps.src"
            @input="updateProp('src', ($event.target as HTMLInputElement).value)"
            placeholder="输入图片 URL"
          />
        </div>

        <div class="property-row">
          <label class="property-label">适配方式</label>
          <select
            class="property-select"
            :value="imageProps.fit"
            @change="updateProp('fit', ($event.target as HTMLSelectElement).value)"
          >
            <option v-for="fit in imageFitOptions" :key="fit.value" :value="fit.value">
              {{ fit.label }}
            </option>
          </select>
        </div>
      </div>

      <!-- 图形属性（矩形和圆形） -->
      <div v-if="isShapeElement && shapeProps" class="property-group">
        <div class="group-title">图形属性</div>

        <div class="property-row">
          <label class="property-label">填充颜色</label>
          <div class="color-picker-wrapper">
            <input
              type="color"
              class="color-picker"
              :value="shapeProps.backgroundColor"
              @input="updateProp('backgroundColor', ($event.target as HTMLInputElement).value)"
            />
            <input
              type="text"
              class="property-input"
              :value="shapeProps.backgroundColor"
              @input="updateProp('backgroundColor', ($event.target as HTMLInputElement).value)"
            />
          </div>
        </div>

        <div class="property-row">
          <label class="property-label">边框宽度</label>
          <input
            type="number"
            class="property-input"
            :value="shapeProps.borderWidth || 0"
            @input="updateProp('borderWidth', Number(($event.target as HTMLInputElement).value))"
            min="0"
            max="20"
          />
        </div>

        <div class="property-row">
          <label class="property-label">边框颜色</label>
          <div class="color-picker-wrapper">
            <input
              type="color"
              class="color-picker"
              :value="shapeProps.borderColor || '#000000'"
              @input="updateProp('borderColor', ($event.target as HTMLInputElement).value)"
            />
            <input
              type="text"
              class="property-input"
              :value="shapeProps.borderColor || '#000000'"
              @input="updateProp('borderColor', ($event.target as HTMLInputElement).value)"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.properties-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: $bg-primary;
}

.panel-header {
  padding: $spacing-md;
  border-bottom: 1px solid $border-color;

  h3 {
    font-size: 15px;
    font-weight: 600;
    color: $text-primary;
    margin: 0;
  }
}

.panel-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: $text-secondary;
  gap: $spacing-md;

  p {
    margin: 0;
    font-size: 14px;
  }
}

.panel-content {
  flex: 1;
  overflow-y: auto;
  padding: $spacing-md;

  // 自定义滚动条
  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: $border-color;
    border-radius: 3px;

    &:hover {
      background: $border-color-hover;
    }
  }
}

.property-group {
  margin-bottom: $spacing-lg;

  &:last-child {
    margin-bottom: 0;
  }
}

.group-title {
  font-size: 14px;
  font-weight: 600;
  color: $text-primary;
  margin-bottom: $spacing-md;
  padding-bottom: $spacing-sm;
  border-bottom: 1px solid $border-color;
}

.property-row {
  display: flex;
  align-items: center;
  margin-bottom: $spacing-md;

  &.row-checkbox {
    flex-wrap: wrap;
    gap: $spacing-md;
  }
}

.property-label {
  width: 80px;
  font-size: 13px;
  color: $text-secondary;
  flex-shrink: 0;
}

.property-input,
.property-select {
  flex: 1;
  height: 32px;
  padding: 0 $spacing-sm;
  border: 1px solid $border-color;
  border-radius: $border-radius-sm;
  font-size: 13px;
  color: $text-primary;
  background-color: $bg-primary;
  transition: all 0.15s ease;

  &.small {
    width: 70px;
    flex: none;
    margin-left: $spacing-sm;
  }

  &:focus {
    outline: none;
    border-color: $primary-color;
    box-shadow: 0 0 0 3px rgba($primary-color, 0.1);
  }

  &:hover {
    border-color: $border-color-hover;
  }

  &::placeholder {
    color: $text-tertiary;
  }
}

.property-select {
  cursor: pointer;
}

.property-slider {
  flex: 1;
  height: 4px;
  border-radius: 2px;
  background: $border-color;
  outline: none;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: darken($border-color, 10%);
  }

  &::-webkit-slider-thumb {
    appearance: none;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: $primary-color;
    cursor: pointer;
    border: 2px solid #fff;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    transition: all 0.15s ease;

    &:hover {
      transform: scale(1.1);
      box-shadow: 0 2px 8px rgba($primary-color, 0.4);
    }
  }

  &::-moz-range-thumb {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: $primary-color;
    cursor: pointer;
    border: 2px solid #fff;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    transition: all 0.15s ease;

    &:hover {
      transform: scale(1.1);
      box-shadow: 0 2px 8px rgba($primary-color, 0.4);
    }
  }
}

.property-row.row-slider {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
}

.unit-label {
  font-size: 13px;
  color: $text-secondary;
  flex-shrink: 0;
}

.checkbox-label {
  display: flex;
  align-items: center;
  font-size: 13px;
  color: $text-primary;
  cursor: pointer;

  input[type='checkbox'] {
    width: 16px;
    height: 16px;
    margin-right: $spacing-xs;
    cursor: pointer;
  }

  span {
    user-select: none;
  }
}

.color-picker-wrapper {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  flex: 1;
  min-width: 0;

  .property-input {
    flex: 1;
    min-width: 0;
  }
}

.color-picker {
  width: 40px;
  height: 32px;
  padding: 0;
  border: 1px solid $border-color;
  border-radius: $border-radius-sm;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.15s ease;

  &:hover {
    border-color: $primary-color;
  }

  &::-webkit-color-swatch-wrapper {
    padding: 2px;
  }

  &::-webkit-color-swatch {
    border: none;
    border-radius: 2px;
  }
}
</style>
