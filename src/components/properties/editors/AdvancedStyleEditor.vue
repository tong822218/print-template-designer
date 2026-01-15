<script setup lang="ts">
/**
 * 高级样式编辑器
 * 用于编辑元素的透明度
 */
import { computed } from 'vue'
import type { Element } from '@/types'

interface Props {
  element: Element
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
 * 透明度值
 */
const opacity = computed({
  get: () => props.element.opacity ?? 100,
  set: (value: number) => updateProp('opacity', value),
})
</script>

<template>
  <div class="advanced-style-editor">
    <!-- 透明度 -->
    <div class="style-section">
      <div class="section-title">透明度</div>
      <div class="control-row">
        <label class="control-label">不透明度</label>
        <div class="control-group">
          <input
            type="range"
            v-model.number="opacity"
            min="0"
            max="100"
            class="slider-input"
          />
          <input
            type="number"
            v-model.number="opacity"
            min="0"
            max="100"
            class="number-input"
          />
          <span class="unit">%</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.advanced-style-editor {
  display: flex;
  flex-direction: column;
  gap: $spacing-md;
}

.style-section {
  display: flex;
  flex-direction: column;
  gap: $spacing-sm;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: $text-primary;
  margin-bottom: $spacing-xs;
}

.control-row {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
}

.control-label {
  font-size: 12px;
  color: $text-secondary;
  min-width: 60px;
}

.control-group {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
  flex: 1;
}

.slider-input {
  flex: 1;
  height: 4px;
  background: $border-color;
  border-radius: 2px;
  outline: none;
  cursor: pointer;
}

.number-input {
  width: 60px;
  padding: 4px 8px;
  border: 1px solid $border-color;
  border-radius: $border-radius-sm;
  font-size: 12px;
  text-align: center;
}

.unit {
  font-size: 11px;
  color: $text-secondary;
  min-width: 20px;
}
</style>
