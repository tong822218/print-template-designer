<script setup lang="ts">
/**
 * 通用位置和尺寸编辑器
 * 所有元素类型都会使用此编辑器
 */
import { computed } from 'vue'
import { ElementType } from '@core/types'
import type { Element } from '@core/types'

interface Props {
  element: Element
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
 * 判断是否支持旋转（表格不支持旋转）
 */
const supportRotation = computed(() => {
  return props.element.type !== ElementType.TABLE
})
</script>

<template>
  <div class="property-group">
    <div class="group-title">位置和尺寸</div>
    <div class="property-row">
      <label class="property-label">X 坐标</label>
      <input
        type="number"
        class="property-input"
        :value="Math.round(element.x)"
        @input="updateProp('x', Number(($event.target as HTMLInputElement).value))"
      />
    </div>
    <div class="property-row">
      <label class="property-label">Y 坐标</label>
      <input
        type="number"
        class="property-input"
        :value="Math.round(element.y)"
        @input="updateProp('y', Number(($event.target as HTMLInputElement).value))"
      />
    </div>
    <div class="property-row">
      <label class="property-label">宽度</label>
      <input
        type="number"
        class="property-input"
        :value="Math.round(element.width)"
        @input="updateProp('width', Number(($event.target as HTMLInputElement).value))"
      />
    </div>
    <div class="property-row">
      <label class="property-label">高度</label>
      <input
        type="number"
        class="property-input"
        :value="Math.round(element.height)"
        @input="updateProp('height', Number(($event.target as HTMLInputElement).value))"
      />
    </div>
    <template v-if="supportRotation">
      <div class="property-row">
        <label class="property-label">旋转角度</label>
      </div>
      <div class="property-row row-slider">
        <input
          type="range"
          class="property-slider"
          :value="element.rotation || 0"
          min="0"
          max="360"
          step="1"
          @input="updateProp('rotation', Number(($event.target as HTMLInputElement).value))"
        />
        <input
          type="number"
          class="property-input small"
          :value="element.rotation || 0"
          @input="updateProp('rotation', Number(($event.target as HTMLInputElement).value))"
        />
      </div>
    </template>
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
