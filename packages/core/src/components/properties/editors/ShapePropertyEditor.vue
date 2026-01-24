<script setup lang="ts">
/**
 * 图形元素属性编辑器（矩形和圆形）
 */
import type { RectangleElement, CircleElement } from '@core/types'

interface Props {
  element: RectangleElement | CircleElement
  onUpdate: (key: string, value: unknown) => void
}

const props = defineProps<Props>()

/**
 * 更新属性
 */
const updateProp = (key: string, value: unknown) => {
  props.onUpdate(key, value)
}
</script>

<template>
  <div class="property-group">
    <div class="group-title">图形属性</div>
    <div class="property-row">
      <label class="property-label">填充颜色</label>
      <div class="color-picker-wrapper">
        <input
          type="color"
          class="color-picker"
          :value="element.backgroundColor"
          @input="updateProp('backgroundColor', ($event.target as HTMLInputElement).value)"
        />
        <input
          type="text"
          class="property-input"
          :value="element.backgroundColor"
          @input="updateProp('backgroundColor', ($event.target as HTMLInputElement).value)"
        />
      </div>
    </div>
    <div class="property-row">
      <label class="property-label">边框宽度</label>
      <input
        type="number"
        class="property-input"
        :value="element.borderWidth || 0"
        min="0"
        max="20"
        @input="updateProp('borderWidth', Number(($event.target as HTMLInputElement).value))"
      />
    </div>
    <div class="property-row">
      <label class="property-label">边框颜色</label>
      <div class="color-picker-wrapper">
        <input
          type="color"
          class="color-picker"
          :value="element.borderColor || '#000000'"
          @input="updateProp('borderColor', ($event.target as HTMLInputElement).value)"
        />
        <input
          type="text"
          class="property-input"
          :value="element.borderColor || '#000000'"
          @input="updateProp('borderColor', ($event.target as HTMLInputElement).value)"
        />
      </div>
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

.property-input {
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
