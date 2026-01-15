<script setup lang="ts">
/**
 * 表格元素属性编辑器
 */
import type { TableElement } from '@/types'

interface Props {
  element: TableElement
  onUpdate: (key: string, value: any) => void
}

const props = defineProps<Props>()

/**
 * 更新属性
 */
const updateProp = (key: string, value: any) => {
  props.onUpdate(key, value)
}
</script>

<template>
  <div class="property-group">
    <div class="group-title">表格属性</div>
    <div class="property-row">
      <label class="property-label">行数</label>
      <input
        type="number"
        class="property-input"
        :value="element.rows"
        @input="updateProp('rows', Number(($event.target as HTMLInputElement).value))"
        min="1"
        max="50"
      />
    </div>
    <div class="property-row">
      <label class="property-label">列数</label>
      <input
        type="number"
        class="property-input"
        :value="element.columns"
        @input="updateProp('columns', Number(($event.target as HTMLInputElement).value))"
        min="1"
        max="20"
      />
    </div>
    <div class="property-row">
      <label class="property-label">边框宽度</label>
      <input
        type="number"
        class="property-input"
        :value="element.borderWidth || 0"
        @input="updateProp('borderWidth', Number(($event.target as HTMLInputElement).value))"
        min="0"
        max="10"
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
    <div class="property-row">
      <label class="property-label">单元格内边距</label>
      <input
        type="number"
        class="property-input"
        :value="element.cellPadding || 4"
        @input="updateProp('cellPadding', Number(($event.target as HTMLInputElement).value))"
        min="0"
        max="20"
      />
    </div>
  </div>

  <div class="property-group">
    <div class="group-title">表格样式</div>
    <div class="property-row">
      <label class="property-label">启用表头</label>
      <label class="switch">
        <input
          type="checkbox"
          :checked="element.headerRow || false"
          @change="updateProp('headerRow', ($event.target as HTMLInputElement).checked)"
        />
        <span class="slider"></span>
      </label>
    </div>
    <div class="property-row" v-if="element.headerRow">
      <label class="property-label">表头背景色</label>
      <div class="color-picker-wrapper">
        <input
          type="color"
          class="color-picker"
          :value="element.headerBackgroundColor || '#f0f0f0'"
          @input="updateProp('headerBackgroundColor', ($event.target as HTMLInputElement).value)"
        />
        <input
          type="text"
          class="property-input"
          :value="element.headerBackgroundColor || '#f0f0f0'"
          @input="updateProp('headerBackgroundColor', ($event.target as HTMLInputElement).value)"
        />
      </div>
    </div>
    <div class="property-row">
      <label class="property-label">斑马纹</label>
      <label class="switch">
        <input
          type="checkbox"
          :checked="element.zebraStriping || false"
          @change="updateProp('zebraStriping', ($event.target as HTMLInputElement).checked)"
        />
        <span class="slider"></span>
      </label>
    </div>
    <div class="property-row" v-if="element.zebraStriping">
      <label class="property-label">斑马纹颜色</label>
      <div class="color-picker-wrapper">
        <input
          type="color"
          class="color-picker"
          :value="element.zebraColor || '#f9f9f9'"
          @input="updateProp('zebraColor', ($event.target as HTMLInputElement).value)"
        />
        <input
          type="text"
          class="property-input"
          :value="element.zebraColor || '#f9f9f9'"
          @input="updateProp('zebraColor', ($event.target as HTMLInputElement).value)"
        />
      </div>
    </div>
  </div>

  <div class="property-group">
    <div class="group-title">数据导入</div>
    <div class="help-text">
      <p>💡 从 Excel 或其他表格应用中复制数据，选中表格后按 Ctrl+V 粘贴</p>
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
  width: 100px;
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

.switch {
  position: relative;
  display: inline-block;
  width: 36px;
  height: 20px;

  input {
    opacity: 0;
    width: 0;
    height: 0;
  }

  .slider {
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: $border-color;
    transition: 0.3s;
    border-radius: 20px;

    &:before {
      position: absolute;
      content: '';
      height: 16px;
      width: 16px;
      left: 2px;
      bottom: 2px;
      background-color: white;
      transition: 0.3s;
      border-radius: 50%;
    }
  }

  input:checked + .slider {
    background-color: $primary-color;
  }

  input:checked + .slider:before {
    transform: translateX(16px);
  }
}

.help-text {
  padding: $spacing-sm;
  background-color: $bg-secondary;
  border-radius: $border-radius-sm;
  border-left: 3px solid $primary-color;

  p {
    margin: 0;
    font-size: 12px;
    color: $text-secondary;
    line-height: 1.5;
  }
}
</style>
