<script setup lang="ts">
/**
 * 表格元素组件
 * 渲染单个表格元素，支持调整大小、旋转和Excel粘贴
 */
import { ref, computed } from 'vue'
import type { TableElement, TableCellRange } from '@/types'
import {
  MergeCellsIcon,
  SplitCellsIcon,
  AddRowIcon,
  DeleteRowIcon,
  AddColumnIcon,
  DeleteColumnIcon,
  AlignLeftIcon,
  AlignCenterIcon,
  AlignRightIcon,
  AlignTopIcon,
  AlignMiddleIcon,
  AlignBottomIcon,
} from '@/components/table/icons'

interface Props {
  element: TableElement
  isSelected?: boolean
  isPreview?: boolean // 是否是预览模式（预览时隐藏拖拽和编辑功能）
}

interface Emits {
  (e: 'mousedown', event: MouseEvent): void
  (
    e: 'resize-start',
    data: { elementId: string; direction: string; startX: number; startY: number }
  ): void
  (e: 'rotate-start', data: { elementId: string; startX: number; startY: number }): void
  (e: 'paste', data: string[][]): void
  (
    e: 'update-cell-selection',
    data: {
      elementId: string
      selection: {
        selectedCell?: { row: number; col: number } | null
        selectedCells?: TableCellRange[] | null
      }
    }
  ): void
  (
    e: 'cell-operation',
    data: {
      type: string
      elementId: string
      [key: string]: any
    }
  ): void
  (
    e: 'column-resize-start',
    data: { elementId: string; columnIndex: number; startX: number }
  ): void
  (
    e: 'row-resize-start',
    data: { elementId: string; rowIndex: number; startY: number }
  ): void
}

const props = withDefaults(defineProps<Props>(), {
  isSelected: false,
  isPreview: false,
})

const emit = defineEmits<Emits>()

// 单元格选择状态
const isDraggingCells = ref(false)
const dragStartCell = ref<{ row: number; col: number } | null>(null)

// 是否显示单元格工具栏（单选或多选单元格时都显示）
const showCellToolbar = computed(() => {
  return (
    (props.element.selectedCell !== null && props.element.selectedCell !== undefined) ||
    (props.element.selectedCells && props.element.selectedCells.length > 0)
  )
})

// 判断是否是单个单元格选中（用于禁用合并按钮）
const isSingleCellSelected = computed(() => {
  return props.element.selectedCell !== null && props.element.selectedCell !== undefined
})

// 是否显示拖拽图标（表格被选中或有单元格被选中时，且不是预览模式）
const showDragHandle = computed(() => {
  return !props.isPreview && (props.isSelected || showCellToolbar.value)
})

/**
 * 表格容器的 Grid 模板样式
 */
const tableContainerStyle = computed(() => {
  // 生成 grid-template-columns
  const gridTemplateColumns = props.element.columnWidths
    ? props.element.columnWidths.map(w => `${w}px`).join(' ')
    : `repeat(${props.element.columns}, 100px)`

  // 生成 grid-template-rows
  const gridTemplateRows = props.element.rowHeights
    ? props.element.rowHeights.map(h => `${h}px`).join(' ')
    : `repeat(${props.element.rows}, 50px)`

  return {
    gridTemplateColumns,
    gridTemplateRows,
  }
})

/**
 * 元素样式
 */
const elementStyle = computed(() => {
  const rotation = props.element.rotation || 0
  return {
    left: `${props.element.x}px`,
    top: `${props.element.y}px`,
    width: `${props.element.width}px`,
    height: `${props.element.height}px`,
    transform: `rotate(${rotation}deg)`,
  }
})

/**
 * 计算单元格宽度
 */
const getColumnWidth = (colIndex: number) => {
  return props.element.columnWidths?.[colIndex] || 100
}

/**
 * 计算单元格高度
 */
const getRowHeight = (rowIndex: number) => {
  return props.element.rowHeights?.[rowIndex] || 50
}

/**
 * 计算行底部位置（用于行高调整手柄定位）
 */
const getRowBottomPosition = (rowIndex: number) => {
  if (!props.element.rowHeights) return (rowIndex + 1) * 50

  // 累加从第0行到当前行的所有高度
  let totalHeight = 0
  for (let i = 0; i <= rowIndex; i++) {
    totalHeight += props.element.rowHeights[i] || 50
  }
  return totalHeight
}

/**
 * 判断是否是表头行
 */
const isHeaderRow = (rowIndex: number) => {
  return props.element.headerRow && rowIndex === 0
}

/**
 * 判断是否应该应用斑马纹
 */
const shouldApplyZebra = (rowIndex: number) => {
  if (!props.element.zebraStriping) return false
  if (props.element.headerRow && rowIndex === 0) return false
  return rowIndex % 2 === 1
}

/**
 * 获取单元格样式
 */
const getCellStyle = (rowIndex: number, cellIndex: number) => {
  // 计算宽度和高度（考虑合并单元格）
  const spans = getCellSpans(rowIndex, cellIndex)

  // 计算合并单元格的总宽度
  let totalWidth = 0
  for (let i = 0; i < spans.colspan; i++) {
    totalWidth += getColumnWidth(cellIndex + i)
  }

  // 计算合并单元格的总高度
  let totalHeight = 0
  for (let i = 0; i < spans.rowspan; i++) {
    totalHeight += getRowHeight(rowIndex + i)
  }

  // CSS Grid 定位（从1开始计数）
  const gridColumnStart = cellIndex + 1
  const gridColumnEnd = cellIndex + spans.colspan + 1
  const gridRowStart = rowIndex + 1
  const gridRowEnd = rowIndex + spans.rowspan + 1

  // 判断是否是最后一列或最后一行
  const isLastColumn = cellIndex + spans.colspan >= props.element.columns
  const isLastRow = rowIndex + spans.rowspan >= props.element.rows

  const styles: Record<string, string> = {
    width: `${totalWidth}px`,
    height: `${totalHeight}px`,
    // 只显示右边框和下边框，避免重叠（最后一列/行补全四边）
    borderTop: `${props.element.borderWidth}px solid ${props.element.borderColor}`,
    borderLeft: `${props.element.borderWidth}px solid ${props.element.borderColor}`,
    borderRight: isLastColumn ? `${props.element.borderWidth}px solid ${props.element.borderColor}` : 'none',
    borderBottom: isLastRow ? `${props.element.borderWidth}px solid ${props.element.borderColor}` : 'none',
    padding: `${props.element.cellPadding || 4}px`,
    // CSS Grid 定位
    gridColumn: `${gridColumnStart} / ${gridColumnEnd}`,
    gridRow: `${gridRowStart} / ${gridRowEnd}`,
  }

  // 表头样式
  if (isHeaderRow(rowIndex)) {
    styles.backgroundColor = props.element.headerBackgroundColor || '#f0f0f0'
    styles.fontWeight = 'bold'
  }

  // 斑马纹样式
  if (shouldApplyZebra(rowIndex)) {
    styles.backgroundColor = props.element.zebraColor || '#f9f9f9'
  }

  // 单元格级别的样式（对齐等）
  const cellKey = `${rowIndex}-${cellIndex}`
  if (props.element.cellStyles && props.element.cellStyles[cellKey]) {
    const cellStyle = props.element.cellStyles[cellKey]
    if (cellStyle.textAlign) {
      styles.justifyContent = cellStyle.textAlign
      // 同时设置 text-align 以确保文本内容也正确对齐
      styles.textAlign = cellStyle.textAlign
    }
    if (cellStyle.verticalAlign) {
      // 映射垂直对齐值到 CSS align-items
      const alignMap: Record<string, string> = {
        top: 'flex-start',
        middle: 'center',
        bottom: 'flex-end',
      }
      styles.alignItems = alignMap[cellStyle.verticalAlign] || cellStyle.verticalAlign
    }
    if (cellStyle.backgroundColor) {
      styles.backgroundColor = cellStyle.backgroundColor
    }
    if (cellStyle.fontWeight) {
      styles.fontWeight = cellStyle.fontWeight
    }
  }

  return styles
}

/**
 * 获取单元格的合并跨度（colspan 和 rowspan）
 */
const getCellSpans = (rowIndex: number, cellIndex: number) => {
  if (!props.element.mergedCells) return { colspan: 1, rowspan: 1 }

  // 查找以当前单元格为起点的合并单元格
  const merged = props.element.mergedCells.find(
    mc => mc.row === rowIndex && mc.col === cellIndex
  )

  return {
    colspan: merged?.colSpan || 1,
    rowspan: merged?.rowSpan || 1,
  }
}

/**
 * 判断单元格是否应该被隐藏（被其他合并单元格覆盖）
 */
const isCellHidden = (rowIndex: number, cellIndex: number) => {
  if (!props.element.mergedCells) return false

  // 检查是否在某个合并单元格的范围内（但不包括起始单元格）
  return props.element.mergedCells.some(mc => {
    const isInRange =
      rowIndex >= mc.row &&
      rowIndex < mc.row + mc.rowSpan &&
      cellIndex >= mc.col &&
      cellIndex < mc.col + mc.colSpan

    // 排除起始单元格本身
    return isInRange && !(rowIndex === mc.row && cellIndex === mc.col)
  })
}

/**
 * 处理粘贴事件（支持Excel数据）
 */
const handlePaste = (event: ClipboardEvent) => {
  event.preventDefault()
  const pastedData = event.clipboardData?.getData('text/plain')
  if (!pastedData) return

  // 解析Excel/表格数据（以制表符分隔列，换行符分隔行）
  const rows = pastedData.split(/\r?\n/).filter(row => row.trim() !== '')
  const tableData: string[][] = []

  for (const row of rows) {
    const cells = row.split('\t').map(cell => cell.trim())
    if (cells.length > 0) {
      tableData.push(cells)
    }
  }

  if (tableData.length > 0) {
    emit('paste', tableData)
  }
}

/**
 * 开始调整大小
 */
const handleResizeStart = (event: MouseEvent, direction: string) => {
  event.stopPropagation()
  emit('resize-start', {
    elementId: props.element.id,
    direction,
    startX: event.clientX,
    startY: event.clientY,
  })
}

/**
 * 开始旋转
 */
const handleRotateStart = (event: MouseEvent) => {
  event.stopPropagation()
  emit('rotate-start', {
    elementId: props.element.id,
    startX: event.clientX,
    startY: event.clientY,
  })
}

/**
 * 处理拖动手柄鼠标按下事件（允许表格拖动）
 */
const handleDragHandleMouseDown = (event: MouseEvent) => {
  // 如果表格还没被选中，先选中表格并清空单元格选中
  if (!props.isSelected) {
    emit('mousedown', event)

    // 清空单元格选中状态
    emit('update-cell-selection', {
      elementId: props.element.id,
      selection: {
        selectedCell: null,
        selectedCells: undefined,
      },
    })
  } else {
    emit('mousedown', event)
  }
}

/**
 * 处理表格容器点击事件（阻止默认拖动，允许单元格选择）
 */
const handleTableContainerClick = (event: MouseEvent) => {
  event.stopPropagation()
}

/**
 * 获取单元格的CSS类名
 */
const getCellClasses = (rowIndex: number, cellIndex: number) => {
  const classes: string[] = []

  // 表头和斑马纹
  if (isHeaderRow(rowIndex)) {
    classes.push('header-cell')
  }
  if (shouldApplyZebra(rowIndex)) {
    classes.push('zebra-cell')
  }

  // 选中状态
  if (props.element.selectedCell) {
    if (
      props.element.selectedCell.row === rowIndex &&
      props.element.selectedCell.col === cellIndex
    ) {
      classes.push('is-selected')
    }
  } else if (props.element.selectedCells && props.element.selectedCells.length > 0) {
    // 检查是否在选中的范围内
    const inRange = props.element.selectedCells.some(range => {
      return (
        rowIndex >= range.startRow &&
        rowIndex <= range.endRow &&
        cellIndex >= range.startCol &&
        cellIndex <= range.endCol
      )
    })
    if (inRange) {
      classes.push('in-selection-range')
    }
  }

  return classes
}

/**
 * 处理单元格鼠标按下事件
 */
const handleCellMouseDown = (row: number, col: number, event: MouseEvent) => {
  if (event.button !== 0) return // 只响应左键

  event.stopPropagation()

  if (event.shiftKey && props.element.selectedCell) {
    // Shift+Click: 扩展选择范围
    selectRange(props.element.selectedCell, { row, col })
  } else {
    // 开始新选择
    isDraggingCells.value = true
    dragStartCell.value = { row, col }
    selectSingleCell(row, col)
  }
}

/**
 * 处理单元格鼠标进入事件（拖动选择）
 */
const handleCellMouseEnter = (row: number, col: number) => {
  if (!isDraggingCells.value || !dragStartCell.value) return

  // 拖动时更新选择范围
  selectRange(dragStartCell.value, { row, col })
}

/**
 * 处理单元格鼠标松开事件
 */
const handleCellMouseUp = () => {
  isDraggingCells.value = false
}

/**
 * 选中单个单元格
 */
const selectSingleCell = (row: number, col: number) => {
  emit('update-cell-selection', {
    elementId: props.element.id,
    selection: {
      selectedCell: { row, col },
      selectedCells: undefined,
    },
  })
}

/**
 * 选中单元格范围
 */
const selectRange = (
  start: { row: number; col: number },
  end: { row: number; col: number }
) => {
  const range: TableCellRange = {
    startRow: Math.min(start.row, end.row),
    startCol: Math.min(start.col, end.col),
    endRow: Math.max(start.row, end.row),
    endCol: Math.max(start.col, end.col),
  }

  emit('update-cell-selection', {
    elementId: props.element.id,
    selection: {
      selectedCell: null,
      selectedCells: [range],
    },
  })
}

/**
 * 获取当前选中的范围（用于工具栏操作）
 * 支持单选和多选单元格
 */
const getSelectedRange = computed<TableCellRange | null>(() => {
  // 多选单元格
  if (props.element.selectedCells && props.element.selectedCells.length > 0) {
    return props.element.selectedCells[0]
  }

  // 单选单元格
  if (props.element.selectedCell) {
    return {
      startRow: props.element.selectedCell.row,
      startCol: props.element.selectedCell.col,
      endRow: props.element.selectedCell.row,
      endCol: props.element.selectedCell.col,
    }
  }

  return null
})

/**
 * 合并单元格
 */
const handleMergeCells = () => {
  const range = getSelectedRange.value
  if (!range) return
  emit('cell-operation', {
    type: 'merge',
    elementId: props.element.id,
    range,
  })
}

/**
 * 拆分单元格
 */
const handleSplitCells = () => {
  const range = getSelectedRange.value
  if (!range) return
  emit('cell-operation', {
    type: 'split',
    elementId: props.element.id,
    cell: { row: range.startRow, col: range.startCol },
  })
}

/**
 * 添加行
 */
const handleAddRow = () => {
  const range = getSelectedRange.value
  if (!range) return
  emit('cell-operation', {
    type: 'add-row',
    elementId: props.element.id,
    position: 'below',
    rowIndex: range.endRow,
  })
}

/**
 * 删除行
 */
const handleDeleteRow = () => {
  const range = getSelectedRange.value
  if (!range) return

  // 删除选中范围内的所有行（从后往前删除，避免索引变化）
  for (let i = range.endRow; i >= range.startRow; i--) {
    emit('cell-operation', {
      type: 'delete-row',
      elementId: props.element.id,
      rowIndex: i,
    })
  }
}

/**
 * 添加列
 */
const handleAddColumn = () => {
  const range = getSelectedRange.value
  if (!range) return
  emit('cell-operation', {
    type: 'add-column',
    elementId: props.element.id,
    position: 'after',
    colIndex: range.endCol,
  })
}

/**
 * 删除列
 */
const handleDeleteColumn = () => {
  const range = getSelectedRange.value
  if (!range) return

  // 删除选中范围内的所有列（从后往前删除，避免索引变化）
  for (let i = range.endCol; i >= range.startCol; i--) {
    emit('cell-operation', {
      type: 'delete-column',
      elementId: props.element.id,
      colIndex: i,
    })
  }
}

/**
 * 水平对齐
 */
const handleAlign = (align: 'left' | 'center' | 'right') => {
  const range = getSelectedRange.value
  if (!range) return
  emit('cell-operation', {
    type: 'align',
    elementId: props.element.id,
    range,
    alignType: 'textAlign',
    value: align,
  })
}

/**
 * 垂直对齐
 */
const handleVerticalAlign = (align: 'top' | 'middle' | 'bottom') => {
  const range = getSelectedRange.value
  if (!range) return
  emit('cell-operation', {
    type: 'align',
    elementId: props.element.id,
    range,
    alignType: 'verticalAlign',
    value: align,
  })
}

/**
 * 开始调整列宽
 */
const handleColumnResizeStart = (columnIndex: number, event: MouseEvent) => {
  // 如果正在拖动选择单元格，不触发 resize
  if (isDraggingCells.value) return

  event.stopPropagation()
  emit('column-resize-start', {
    elementId: props.element.id,
    columnIndex,
    startX: event.clientX,
  })
}

/**
 * 开始调整行高
 */
const handleRowResizeStart = (rowIndex: number, event: MouseEvent) => {
  // 如果正在拖动选择单元格，不触发 resize
  if (isDraggingCells.value) return

  event.stopPropagation()
  emit('row-resize-start', {
    elementId: props.element.id,
    rowIndex,
    startY: event.clientY,
  })
}
</script>

<template>
  <div
    class="table-element"
    :class="{ 'is-selected': isSelected }"
    :style="elementStyle"
    @paste="handlePaste"
  >
    <!-- 单元格操作工具栏 -->
    <div v-if="showCellToolbar" class="cell-selection-toolbar">
      <!-- 合并/拆分 -->
      <div class="toolbar-section">
        <button
          class="toolbar-btn"
          :disabled="isSingleCellSelected"
          :class="{ disabled: isSingleCellSelected }"
          @click="handleMergeCells"
          title="合并单元格"
        >
          <MergeCellsIcon />
        </button>
        <button class="toolbar-btn" @click="handleSplitCells" title="拆分单元格">
          <SplitCellsIcon />
        </button>
      </div>

      <div class="toolbar-divider" />

      <!-- 行操作 -->
      <div class="toolbar-section">
        <button class="toolbar-btn" @click="handleAddRow" title="添加行">
          <AddRowIcon />
        </button>
        <button class="toolbar-btn" @click="handleDeleteRow" title="删除行">
          <DeleteRowIcon />
        </button>
      </div>

      <!-- 列操作 -->
      <div class="toolbar-section">
        <button class="toolbar-btn" @click="handleAddColumn" title="添加列">
          <AddColumnIcon />
        </button>
        <button class="toolbar-btn" @click="handleDeleteColumn" title="删除列">
          <DeleteColumnIcon />
        </button>
      </div>

      <div class="toolbar-divider" />

      <!-- 水平对齐 -->
      <div class="toolbar-section">
        <button class="toolbar-btn" @click.stop="handleAlign('left')" title="左对齐">
          <AlignLeftIcon />
        </button>
        <button class="toolbar-btn" @click.stop="handleAlign('center')" title="水平居中">
          <AlignCenterIcon />
        </button>
        <button class="toolbar-btn" @click.stop="handleAlign('right')" title="右对齐">
          <AlignRightIcon />
        </button>
      </div>

      <div class="toolbar-divider" />

      <!-- 垂直对齐 -->
      <div class="toolbar-section">
        <button class="toolbar-btn" @click.stop="handleVerticalAlign('top')" title="顶部对齐">
          <AlignTopIcon />
        </button>
        <button
          class="toolbar-btn"
          @click.stop="handleVerticalAlign('middle')"
          title="垂直居中"
        >
          <AlignMiddleIcon />
        </button>
        <button
          class="toolbar-btn"
          @click.stop="handleVerticalAlign('bottom')"
          title="底部对齐"
        >
          <AlignBottomIcon />
        </button>
      </div>
    </div>

    <!-- 表格 -->
    <div class="table-container" :style="tableContainerStyle" @mousedown.stop="handleTableContainerClick" @click.stop>
      <!-- 行高调整手柄（每行底部） -->
      <template v-if="!isPreview">
        <div
          v-for="(row, rowIndex) in element.data"
          :key="`row-resize-${rowIndex}`"
          v-show="!isDraggingCells"
          class="row-resize-handle"
          :style="{
            top: `${getRowBottomPosition(rowIndex)}px`,
            left: '0',
            width: '100%',
          }"
          @mousedown.stop="handleRowResizeStart(rowIndex, $event)"
        />
      </template>

      <template v-for="(row, rowIndex) in element.data" :key="`row-${rowIndex}`">
        <div
          v-for="(cell, cellIndex) in row"
          :key="`${rowIndex}-${cellIndex}`"
          v-show="!isCellHidden(rowIndex, cellIndex)"
          class="table-cell"
          :class="getCellClasses(rowIndex, cellIndex)"
          :style="getCellStyle(rowIndex, cellIndex)"
          @mousedown.stop="handleCellMouseDown(rowIndex, cellIndex, $event)"
          @mouseenter="handleCellMouseEnter(rowIndex, cellIndex)"
          @mouseup="handleCellMouseUp"
        >
          {{ cell }}
        </div>
      </template>

      <!-- 列宽调整手柄（每列右侧） -->
      <template v-if="!isPreview">
        <div
          v-for="(_, colIndex) in element.columns"
          :key="`col-resize-${colIndex}`"
          v-show="!isDraggingCells"
          class="column-resize-handle"
          :style="{
            left: `${element.columnWidths?.slice(0, colIndex + 1).reduce((a, b) => a + b, 0) || (colIndex + 1) * 100}px`,
            top: '0',
            height: '100%',
          }"
          @mousedown.stop="handleColumnResizeStart(colIndex, $event)"
        />
      </template>
    </div>

    <!-- 拖动手柄（始终显示，用于选中和拖动表格） -->
    <div
      v-if="showDragHandle"
      class="drag-handle"
      @mousedown.stop="handleDragHandleMouseDown"
    />

    <!-- 选中时显示的旋转控制点 -->
    <template v-if="isSelected && !isPreview">
      <div class="rotate-handle" @mousedown.stop="handleRotateStart($event)" />
      <div class="rotate-line" />
    </template>
  </div>
</template>

<style scoped lang="scss">
.table-element {
  position: absolute;
  cursor: default;
  user-select: none;
  box-sizing: border-box;
  overflow: visible;
}

// 单元格操作工具栏
.cell-selection-toolbar {
  position: absolute;
  top: -50px;
  left: 20px;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 8px;
  background-color: white;
  border: 1px solid $border-color;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 100;

  .toolbar-section {
    display: flex;
    gap: 2px;
  }

  .toolbar-btn {
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: transparent;
    border: 1px solid transparent;
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.15s ease;

    svg {
      width: 16px;
      height: 16px;
      color: $text-secondary;
    }

    &:hover {
      background-color: $bg-secondary;
      border-color: $border-color;

      svg {
        color: $text-primary;
      }
    }

    &:active {
      transform: scale(0.95);
    }

    &.disabled {
      cursor: not-allowed;
      opacity: 0.4;

      &:hover {
        background-color: transparent;
        border-color: transparent;

        svg {
          color: $text-secondary;
        }
      }

      &:active {
        transform: none;
      }
    }
  }

  .toolbar-divider {
    width: 1px;
    height: 20px;
    background-color: $border-color;
    margin: 0 4px;
  }
}

.table-container {
  width: 100%;
  height: 100%;
  display: grid;
  background-color: #fff;
  // Grid 模板会在运行时通过内联样式动态设置
}

.table-row {
  display: none; // 不再使用，保留以避免破坏旧代码
}

.table-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  color: $text-primary;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  box-sizing: border-box;
  transition: background-color 0.15s ease;
  // 重要：确保单元格不会超出网格区域
  min-width: 0;
  min-height: 0;

  &.header-cell {
    font-weight: 600;
  }

  &.is-selected {
    background-color: rgba($primary-color, 0.15) !important;
    outline: 2px solid $primary-color;
    outline-offset: -2px;
  }

  &.in-selection-range {
    background-color: rgba($primary-color, 0.1);
  }
}

.selection-controls {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.selection-border {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border: 2px solid $primary-color;
  pointer-events: none;
}

.resize-handle {
  position: absolute;
  width: 10px;
  height: 10px;
  background-color: #fff;
  border: 2px solid $primary-color;
  border-radius: 2px;
  cursor: pointer;
  pointer-events: auto;
  z-index: 1;
  transition: all 0.15s ease;

  &:hover {
    background-color: $primary-color;
  }

  &.top-left {
    top: -5px;
    left: -5px;
    cursor: nwse-resize;
  }

  &.top-center {
    top: -5px;
    left: 50%;
    transform: translateX(-50%);
    cursor: ns-resize;
  }

  &.top-right {
    top: -5px;
    right: -5px;
    cursor: nesw-resize;
  }

  &.middle-left {
    top: 50%;
    left: -5px;
    transform: translateY(-50%);
    cursor: ew-resize;
  }

  &.middle-right {
    top: 50%;
    right: -5px;
    transform: translateY(-50%);
    cursor: ew-resize;
  }

  &.bottom-left {
    bottom: -5px;
    left: -5px;
    cursor: nesw-resize;
  }

  &.bottom-center {
    bottom: -5px;
    left: 50%;
    transform: translateX(-50%);
    cursor: ns-resize;
  }

  &.bottom-right {
    bottom: -5px;
    right: -5px;
    cursor: nwse-resize;
  }
}

.rotate-line {
  position: absolute;
  top: -30px;
  left: 50%;
  width: 2px;
  height: 30px;
  background-color: $primary-color;
  transform: translateX(-50%);
  pointer-events: none;
}

.rotate-handle {
  position: absolute;
  top: -36px;
  left: 50%;
  transform: translateX(-50%);
  width: 12px;
  height: 12px;
  background-color: #fff;
  border: 2px solid $primary-color;
  border-radius: 50%;
  cursor: grab;
  pointer-events: auto;
  z-index: 1;

  &:active {
    cursor: grabbing;
  }

  &::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 6px;
    height: 6px;
    background-color: $primary-color;
    border-radius: 50%;
  }
}

.drag-handle {
  position: absolute;
  top: -6px;
  left: -6px;
  width: 16px;
  height: 16px;
  background-color: #fff;
  border: 2px solid $primary-color;
  border-radius: 2px;
  cursor: grab;
  pointer-events: auto;
  z-index: 10;
  transition: all 0.15s ease;

  &::after {
    content: '⋕';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-size: 10px;
    color: $primary-color;
  }

  &:hover {
    background-color: $primary-color;
    &::after {
      color: #fff;
    }
  }

  &:active {
    cursor: grabbing;
  }
}

// 列宽调整手柄
.column-resize-handle {
  position: absolute;
  top: 0;
  width: 5px;
  height: 100%;
  cursor: col-resize;
  pointer-events: auto;
  z-index: 5;
  transition: background-color 0.15s ease;
  background-color: transparent;

  &:hover {
    background-color: $primary-color;
  }
}

// 行高调整手柄
.row-resize-handle {
  position: absolute;
  left: 0;
  width: 100%;
  height: 5px;
  cursor: row-resize;
  pointer-events: auto;
  z-index: 5;
  transition: background-color 0.15s ease;
  background-color: transparent;

  &:hover {
    background-color: $primary-color;
  }
}
</style>
