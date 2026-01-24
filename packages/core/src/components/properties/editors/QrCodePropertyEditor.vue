<script setup lang="ts">
/**
 * 二维码元素属性编辑器
 */
import type { QrCodeElement } from '@core/types'

interface Props {
  element: QrCodeElement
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
 * 纠错级别选项
 */
const errorCorrectionLevelOptions = [
  { label: '低 (L ~7%)', value: 'L' },
  { label: '中 (M ~15%)', value: 'M' },
  { label: '高 (Q ~25%)', value: 'Q' },
  { label: '极高 (H ~30%)', value: 'H' },
]
</script>

<template>
  <div class="property-group">
    <div class="group-title">二维码属性</div>
    <div class="property-row">
      <label class="property-label">数据</label>
      <input
        type="text"
        class="property-input"
        :value="element.data"
        placeholder="输入二维码内容或URL"
        @input="updateProp('data', ($event.target as HTMLInputElement).value)"
      />
    </div>
    <div class="property-row">
      <label class="property-label">纠错级别</label>
      <select
        class="property-select"
        :value="element.errorCorrectionLevel || 'M'"
        @change="updateProp('errorCorrectionLevel', ($event.target as HTMLSelectElement).value)"
      >
        <option
          v-for="level in errorCorrectionLevelOptions"
          :key="level.value"
          :value="level.value"
        >
          {{ level.label }}
        </option>
      </select>
    </div>
    <div class="property-row">
      <label class="property-label">前景颜色</label>
      <div class="color-picker-wrapper">
        <input
          type="color"
          class="color-picker"
          :value="element.darkColor || '#000000'"
          @input="updateProp('darkColor', ($event.target as HTMLInputElement).value)"
        />
        <input
          type="text"
          class="property-input"
          :value="element.darkColor || '#000000'"
          @input="updateProp('darkColor', ($event.target as HTMLInputElement).value)"
        />
      </div>
    </div>
    <div class="property-row">
      <label class="property-label">背景颜色</label>
      <div class="color-picker-wrapper">
        <input
          type="color"
          class="color-picker"
          :value="element.lightColor || '#ffffff'"
          @input="updateProp('lightColor', ($event.target as HTMLInputElement).value)"
        />
        <input
          type="text"
          class="property-input"
          :value="element.lightColor || '#ffffff'"
          @input="updateProp('lightColor', ($event.target as HTMLInputElement).value)"
        />
      </div>
    </div>
    <div class="property-row">
      <label class="property-label">边距</label>
      <input
        type="number"
        class="property-input"
        :value="element.margin || 1"
        min="0"
        max="10"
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
