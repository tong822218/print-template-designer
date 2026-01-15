<script setup lang="ts">
/**
 * 直线元素属性编辑器
 */
import type { LineElement } from '@/types'

interface Props {
  element: LineElement
  onUpdate: (key: string, value: any) => void
}

const props = defineProps<Props>()

/**
 * 更新属性
 */
const updateProp = (key: string, value: any) => {
  props.onUpdate(key, value)
}

/**
 * 线条样式选项
 */
const strokeStyleOptions = [
  { label: '实线', value: 'solid' },
  { label: '虚线', value: 'dashed' },
  { label: '点线', value: 'dotted' },
]
</script>

<template>
  <div class="property-group">
    <div class="group-title">直线属性</div>
    <div class="property-row">
      <label class="property-label">线条颜色</label>
      <div class="color-picker-wrapper">
        <input
          type="color"
          class="color-picker"
          :value="element.strokeColor"
          @input="updateProp('strokeColor', ($event.target as HTMLInputElement).value)"
        />
        <input
          type="text"
          class="property-input"
          :value="element.strokeColor"
          @input="updateProp('strokeColor', ($event.target as HTMLInputElement).value)"
        />
      </div>
    </div>
    <div class="property-row">
      <label class="property-label">线条宽度</label>
      <input
        type="number"
        class="property-input"
        :value="element.strokeWidth"
        @input="updateProp('strokeWidth', Number(($event.target as HTMLInputElement).value))"
        min="1"
        max="20"
      />
    </div>
    <div class="property-row">
      <label class="property-label">线条样式</label>
      <select
        class="property-select"
        :value="element.strokeStyle"
        @change="updateProp('strokeStyle', ($event.target as HTMLSelectElement).value)"
      >
        <option
          v-for="style in strokeStyleOptions"
          :key="style.value"
          :value="style.value"
        >
          {{ style.label }}
        </option>
      </select>
    </div>
    <div class="property-row">
      <label class="property-label">起点X</label>
      <input
        type="number"
        class="property-input"
        :value="Math.round(element.startX)"
        @input="updateProp('startX', Number(($event.target as HTMLInputElement).value))"
      />
    </div>
    <div class="property-row">
      <label class="property-label">起点Y</label>
      <input
        type="number"
        class="property-input"
        :value="Math.round(element.startY)"
        @input="updateProp('startY', Number(($event.target as HTMLInputElement).value))"
      />
    </div>
    <div class="property-row">
      <label class="property-label">终点X</label>
      <input
        type="number"
        class="property-input"
        :value="Math.round(element.endX)"
        @input="updateProp('endX', Number(($event.target as HTMLInputElement).value))"
      />
    </div>
    <div class="property-row">
      <label class="property-label">终点Y</label>
      <input
        type="number"
        class="property-input"
        :value="Math.round(element.endY)"
        @input="updateProp('endY', Number(($event.target as HTMLInputElement).value))"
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
