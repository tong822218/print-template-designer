<script setup lang="ts">
/**
 * 条形码元素属性编辑器
 */
import type { BarcodeElement } from '@core/types'

interface Props {
  element: BarcodeElement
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
 * 条形码格式选项
 */
const formatOptions = [
  { label: 'CODE128', value: 'CODE128' },
  { label: 'CODE39', value: 'CODE39' },
  { label: 'EAN13', value: 'EAN13' },
  { label: 'EAN8', value: 'EAN8' },
  { label: 'UPC', value: 'UPC' },
  { label: 'ITF14', value: 'ITF14' },
]
</script>

<template>
  <div class="property-group">
    <div class="group-title">条形码属性</div>
    <div class="property-row">
      <label class="property-label">数据</label>
      <input
        type="text"
        class="property-input"
        :value="element.data"
        placeholder="输入条形码数据"
        @input="updateProp('data', ($event.target as HTMLInputElement).value)"
      />
    </div>
    <div class="property-row">
      <label class="property-label">格式</label>
      <select
        class="property-select"
        :value="element.format"
        @change="updateProp('format', ($event.target as HTMLSelectElement).value)"
      >
        <option v-for="format in formatOptions" :key="format.value" :value="format.value">
          {{ format.label }}
        </option>
      </select>
    </div>
    <div class="property-row">
      <label class="property-label">条形宽度</label>
      <input
        type="number"
        class="property-input"
        :value="element.barWidth"
        min="1"
        max="10"
        @input="updateProp('barWidth', Number(($event.target as HTMLInputElement).value))"
      />
    </div>
    <div class="property-row">
      <label class="property-label">条形高度</label>
      <input
        type="number"
        class="property-input"
        :value="element.barHeight"
        min="10"
        max="200"
        @input="updateProp('barHeight', Number(($event.target as HTMLInputElement).value))"
      />
    </div>
    <div class="property-row">
      <label class="property-label">显示数值</label>
      <input
        type="checkbox"
        :checked="element.displayValue"
        @change="updateProp('displayValue', ($event.target as HTMLInputElement).checked)"
      />
    </div>
    <div class="property-row">
      <label class="property-label">字号</label>
      <input
        type="number"
        class="property-input"
        :value="element.fontSize || 12"
        min="8"
        max="48"
        @input="updateProp('fontSize', Number(($event.target as HTMLInputElement).value))"
      />
    </div>
    <div class="property-row">
      <label class="property-label">条形颜色</label>
      <div class="color-picker-wrapper">
        <input
          type="color"
          class="color-picker"
          :value="element.lineColor || '#000000'"
          @input="updateProp('lineColor', ($event.target as HTMLInputElement).value)"
        />
        <input
          type="text"
          class="property-input"
          :value="element.lineColor || '#000000'"
          @input="updateProp('lineColor', ($event.target as HTMLInputElement).value)"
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
          :value="element.backgroundColor || '#ffffff'"
          @input="updateProp('backgroundColor', ($event.target as HTMLInputElement).value)"
        />
      </div>
    </div>
    <div class="property-row">
      <label class="property-label">边距</label>
      <input
        type="number"
        class="property-input"
        :value="element.margin || 10"
        min="0"
        max="50"
        @input="updateProp('margin', Number(($event.target as HTMLInputElement).value))"
      />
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
