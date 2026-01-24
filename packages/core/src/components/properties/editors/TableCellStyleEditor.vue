<script setup lang="ts">
/**
 * 单元格文本属性编辑器
 * 用于编辑表格中单个单元格的文本属性
 */
import { computed } from 'vue'
import type { TableElement } from '@core/types'

interface Props {
  element: TableElement
  onUpdate: (key: string, value: unknown) => void
}

const props = defineProps<Props>()

/**
 * 当前选中的单元格
 */
const selectedCell = computed(() => props.element.selectedCell)

/**
 * 当前选中的单元格范围
 */
const selectedCells = computed(() => props.element.selectedCells)

/**
 * 是否显示单元格编辑器
 */
const showCellEditor = computed(() => {
  return (selectedCell.value !== null && selectedCell.value !== undefined) ||
         (selectedCells.value && selectedCells.value.length > 0)
})

/**
 * 获取第一个选中单元格的文本内容
 */
const firstCellText = computed(() => {
  if (!selectedCell.value && (!selectedCells.value || selectedCells.value.length === 0)) {
    return ''
  }

  let row = 0
  let col = 0

  if (selectedCell.value) {
    row = selectedCell.value.row
    col = selectedCell.value.col
  } else if (selectedCells.value && selectedCells.value.length > 0) {
    const firstCell = selectedCells.value[0]
    row = firstCell.startRow
    col = firstCell.startCol
  }

  // 获取单元格文本内容
  return props.element.data?.[row]?.[col] || ''
})

/**
 * 获取第一个选中单元格的样式
 */
const firstCellStyle = computed(() => {
  if (!selectedCell.value && (!selectedCells.value || selectedCells.value.length === 0)) {
    return null
  }

  let cellKey = ''
  if (selectedCell.value) {
    cellKey = `${selectedCell.value.row}-${selectedCell.value.col}`
  } else if (selectedCells.value && selectedCells.value.length > 0) {
    const firstCell = selectedCells.value[0]
    cellKey = `${firstCell.startRow}-${firstCell.startCol}`
  }

  // 获取单元格样式，如果没有则返回默认样式
  const cellStyle = props.element.cellStyles?.[cellKey]

  // 表格单元格的默认样式
  const defaultCellStyle = {
    textAlign: 'center',
    verticalAlign: 'middle',
    fontSize: 13,
    fontFamily: 'Microsoft YaHei',
    color: '#333333',
    fontWeight: 'normal',
    fontStyle: 'normal',
    textDecoration: 'none',
  }

  return { ...defaultCellStyle, ...cellStyle }
})

/**
 * 更新单元格文本内容
 */
const updateCellText = (text: string) => {
  // 获取当前单元格位置
  let row = 0
  let col = 0

  if (selectedCell.value) {
    row = selectedCell.value.row
    col = selectedCell.value.col
  } else if (selectedCells.value && selectedCells.value.length > 0) {
    const firstCell = selectedCells.value[0]
    row = firstCell.startRow
    col = firstCell.startCol
  }

  // 更新单元格数据
  const newData = [...(props.element.data || [])]
  if (!newData[row]) {
    newData[row] = []
  }
  newData[row][col] = text

  // 调用 onUpdate 来更新表格数据
  props.onUpdate('data', newData)
}

/**
 * 更新单元格属性
 */
const updateCellProp = (key: string, value: unknown) => {
  // 获取所有需要更新的单元格
  const cellsToUpdate: Array<{ row: number; col: number }> = []

  if (selectedCell.value) {
    cellsToUpdate.push({ row: selectedCell.value.row, col: selectedCell.value.col })
  } else if (selectedCells.value && selectedCells.value.length > 0) {
    selectedCells.value.forEach(range => {
      for (let row = range.startRow; row <= range.endRow; row++) {
        for (let col = range.startCol; col <= range.endCol; col++) {
          cellsToUpdate.push({ row, col })
        }
      }
    })
  }

  if (cellsToUpdate.length === 0) return

  // 触发自定义事件来更新单元格样式
  const event = new CustomEvent('update-cell-style', {
    detail: {
      elementId: props.element.id,
      cells: cellsToUpdate,
      style: { [key]: value }
    }
  })
  window.dispatchEvent(event)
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
  <div v-if="showCellEditor" class="property-group">
    <div class="group-title">单元格文本属性</div>

    <!-- 文本内容 -->
    <div class="property-row">
      <label class="property-label">文本内容</label>
      <textarea
        class="property-textarea"
        :value="firstCellText"
        @input="updateCellText(($event.target as HTMLTextAreaElement).value)"
        rows="3"
        placeholder="请输入单元格文本内容"
      />
    </div>

    <div class="property-row">
      <label class="property-label">字体</label>
      <select
        class="property-select"
        :value="firstCellStyle?.fontFamily"
        @change="updateCellProp('fontFamily', ($event.target as HTMLSelectElement).value)"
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
        :value="firstCellStyle?.fontSize"
        min="8"
        max="200"
        @input="updateCellProp('fontSize', Number(($event.target as HTMLInputElement).value))"
      />
    </div>

    <div class="property-row">
      <label class="property-label">文字颜色</label>
      <div class="color-picker-wrapper">
        <input
          type="color"
          class="color-picker"
          :value="firstCellStyle?.color"
          @input="updateCellProp('color', ($event.target as HTMLInputElement).value)"
        />
        <input
          type="text"
          class="property-input"
          :value="firstCellStyle?.color"
          @input="updateCellProp('color', ($event.target as HTMLInputElement).value)"
        />
      </div>
    </div>

    <div class="property-row">
      <label class="property-label">水平对齐</label>
      <select
        class="property-select"
        :value="firstCellStyle?.textAlign"
        @change="updateCellProp('textAlign', ($event.target as HTMLSelectElement).value)"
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
        :value="firstCellStyle?.verticalAlign"
        @change="updateCellProp('verticalAlign', ($event.target as HTMLSelectElement).value)"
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
          :checked="firstCellStyle?.fontWeight === 'bold'"
          @change="updateCellProp('fontWeight', ($event.target as HTMLInputElement).checked ? 'bold' : 'normal')"
        />
        <span>加粗</span>
      </label>
      <label class="checkbox-label">
        <input
          type="checkbox"
          :checked="firstCellStyle?.fontStyle === 'italic'"
          @change="updateCellProp('fontStyle', ($event.target as HTMLInputElement).checked ? 'italic' : 'normal')"
        />
        <span>斜体</span>
      </label>
      <label class="checkbox-label">
        <input
          type="checkbox"
          :checked="firstCellStyle?.textDecoration === 'underline'"
          @change="updateCellProp('textDecoration', ($event.target as HTMLInputElement).checked ? 'underline' : 'none')"
        />
        <span>下划线</span>
      </label>
    </div>
  </div>

  <div v-else class="property-group empty-state">
    <div class="empty-hint">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <line x1="9" y1="3" x2="9" y2="21" />
        <line x1="3" y1="9" x2="21" y2="9" />
      </svg>
      <p>请点击选择一个单元格以编辑其属性</p>
    </div>
  </div>
</template>

<style scoped lang="scss">
.property-group {
  margin-bottom: $spacing-lg;

  &:last-child {
    margin-bottom: 0;
  }

  &.empty-state {
    padding: $spacing-xl 0;
    text-align: center;
  }
}

.empty-hint {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $spacing-sm;
  color: $text-secondary;

  svg {
    color: $text-tertiary;
  }

  p {
    font-size: 13px;
    margin: 0;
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
.property-select,
.property-textarea {
  flex: 1;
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

.property-input,
.property-select {
  height: 32px;
}

.property-textarea {
  height: auto;
  min-height: 60px;
  padding: $spacing-sm;
  resize: vertical;
  line-height: 1.5;
  font-family: inherit;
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
