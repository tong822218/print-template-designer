<script setup lang="ts">
/**
 * 图片元素属性编辑器
 */
import type { ImageElement } from '@core/types'

interface Props {
  element: ImageElement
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
  <div class="property-group">
    <div class="group-title">图片属性</div>
    <div class="property-row">
      <label class="property-label">图片URL</label>
      <input
        type="text"
        class="property-input"
        :value="element.src"
        placeholder="输入图片 URL"
        @input="updateProp('src', ($event.target as HTMLInputElement).value)"
      />
    </div>
    <div class="property-row">
      <label class="property-label">适配方式</label>
      <select
        class="property-select"
        :value="element.fit"
        @change="updateProp('fit', ($event.target as HTMLSelectElement).value)"
      >
        <option v-for="fit in imageFitOptions" :key="fit.value" :value="fit.value">
          {{ fit.label }}
        </option>
      </select>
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
</style>
