<script setup lang="ts">
/**
 * 文本元素属性编辑器
 */
import type { TextElement } from '@core/types'

interface Props {
  element: TextElement
  onUpdate: (key: string, value: unknown) => void
}

const props = defineProps<Props>()

/**
 * 更新属性
 */
const updateProp = (key: string, value: unknown) => {
  props.onUpdate(key, value)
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
</script>

<template>
  <div class="property-group">
    <div class="group-title">文本属性</div>
    <div class="property-row">
      <label class="property-label">内容</label>
      <input
        type="text"
        class="property-input"
        :value="element.content"
        @input="updateProp('content', ($event.target as HTMLInputElement).value)"
      />
    </div>
    <div class="property-row">
      <label class="property-label">字体</label>
      <select
        class="property-select"
        :value="element.fontFamily"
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
        :value="element.fontSize"
        min="8"
        max="200"
        @input="updateProp('fontSize', Number(($event.target as HTMLInputElement).value))"
      />
    </div>
    <div class="property-row">
      <label class="property-label">文字颜色</label>
      <div class="color-picker-wrapper">
        <input
          type="color"
          class="color-picker"
          :value="element.color"
          @input="updateProp('color', ($event.target as HTMLInputElement).value)"
        />
        <input
          type="text"
          class="property-input"
          :value="element.color"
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
          :value="element.backgroundColor || '#ffffff'"
          @input="updateProp('backgroundColor', ($event.target as HTMLInputElement).value)"
        />
        <input
          type="text"
          class="property-input"
          :value="element.backgroundColor || 'transparent'"
          @input="updateProp('backgroundColor', ($event.target as HTMLInputElement).value)"
        />
      </div>
    </div>
    <div class="property-row">
      <label class="property-label">水平对齐</label>
      <select
        class="property-select"
        :value="element.textAlign"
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
        :value="element.verticalAlign"
        @change="updateProp('verticalAlign', ($event.target as HTMLSelectElement).value)"
      >
        <option v-for="align in verticalAlignOptions" :key="align.value" :value="align.value">
          {{ align.label }}
        </option>
      </select>
    </div>
    <div class="property-row row-checkbox">
      <label class="checkbox-label">
        <input
          type="checkbox"
          :checked="element.bold"
          @change="updateProp('bold', ($event.target as HTMLInputElement).checked)"
        />
        <span>加粗</span>
      </label>
      <label class="checkbox-label">
        <input
          type="checkbox"
          :checked="element.italic"
          @change="updateProp('italic', ($event.target as HTMLInputElement).checked)"
        />
        <span>斜体</span>
      </label>
      <label class="checkbox-label">
        <input
          type="checkbox"
          :checked="element.underline"
          @change="updateProp('underline', ($event.target as HTMLInputElement).checked)"
        />
        <span>下划线</span>
      </label>
    </div>
  </div>
</template>

<style scoped lang="scss">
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
