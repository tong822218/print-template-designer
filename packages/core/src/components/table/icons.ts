/**
 * 表格工具栏图标组件
 * 使用 Vue h() 函数创建 SVG 图标
 */
import { h } from 'vue'

/**
 * 合并单元格图标
 */
export const MergeCellsIcon = () =>
  h(
    'svg',
    {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    [
      h('rect', { x: '3', y: '3', width: '8', height: '8', rx: '1' }),
      h('rect', { x: '13', y: '3', width: '8', height: '8', rx: '1' }),
      h('path', { d: 'M8 11h8M11 8v8' }),
    ]
  )

/**
 * 拆分单元格图标
 */
export const SplitCellsIcon = () =>
  h(
    'svg',
    {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    [
      h('rect', { x: '3', y: '3', width: '18', height: '18', rx: '2' }),
      h('path', { d: 'M12 3v18M3 12h18' }),
    ]
  )

/**
 * 添加行图标
 */
export const AddRowIcon = () =>
  h(
    'svg',
    {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    [
      h('rect', { x: '3', y: '3', width: '18', height: '4', rx: '1' }),
      h('rect', { x: '3', y: '10', width: '18', height: '4', rx: '1' }),
      h('path', { d: 'M12 17v6M9 20h6' }),
    ]
  )

/**
 * 删除行图标
 */
export const DeleteRowIcon = () =>
  h(
    'svg',
    {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    [
      h('rect', { x: '3', y: '3', width: '18', height: '4', rx: '1' }),
      h('rect', { x: '3', y: '10', width: '18', height: '4', rx: '1' }),
      h('line', { x1: '9', y1: '17', x2: '15', y2: '17' }),
    ]
  )

/**
 * 添加列图标
 */
export const AddColumnIcon = () =>
  h(
    'svg',
    {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    [
      h('rect', { x: '3', y: '3', width: '4', height: '18', rx: '1' }),
      h('rect', { x: '10', y: '3', width: '4', height: '18', rx: '1' }),
      h('path', { d: 'M17 12h6M20 9v6' }),
    ]
  )

/**
 * 删除列图标
 */
export const DeleteColumnIcon = () =>
  h(
    'svg',
    {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    [
      h('rect', { x: '3', y: '3', width: '4', height: '18', rx: '1' }),
      h('rect', { x: '10', y: '3', width: '4', height: '18', rx: '1' }),
      h('line', { x1: '17', y1: '9', x2: '17', y2: '15' }),
    ]
  )

/**
 * 左对齐图标
 */
export const AlignLeftIcon = () =>
  h(
    'svg',
    {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    [
      h('line', { x1: '3', y1: '6', x2: '21', y2: '6' }),
      h('line', { x1: '3', y1: '12', x2: '15', y2: '12' }),
      h('line', { x1: '3', y1: '18', x2: '18', y2: '18' }),
    ]
  )

/**
 * 水平居中图标
 */
export const AlignCenterIcon = () =>
  h(
    'svg',
    {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    [
      h('line', { x1: '3', y1: '6', x2: '21', y2: '6' }),
      h('line', { x1: '6', y1: '12', x2: '18', y2: '12' }),
      h('line', { x1: '4', y1: '18', x2: '20', y2: '18' }),
    ]
  )

/**
 * 右对齐图标
 */
export const AlignRightIcon = () =>
  h(
    'svg',
    {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    [
      h('line', { x1: '3', y1: '6', x2: '21', y2: '6' }),
      h('line', { x1: '9', y1: '12', x2: '21', y2: '12' }),
      h('line', { x1: '6', y1: '18', x2: '21', y2: '18' }),
    ]
  )

/**
 * 顶部对齐图标
 */
export const AlignTopIcon = () =>
  h(
    'svg',
    {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    [
      h('line', { x1: '6', y1: '3', x2: '6', y2: '21' }),
      h('line', { x1: '12', y1: '3', x2: '12', y2: '15' }),
      h('line', { x1: '18', y1: '3', x2: '18', y2: '18' }),
    ]
  )

/**
 * 垂直居中图标
 */
export const AlignMiddleIcon = () =>
  h(
    'svg',
    {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    [
      h('line', { x1: '6', y1: '3', x2: '6', y2: '21' }),
      h('line', { x1: '12', y1: '6', x2: '12', y2: '18' }),
      h('line', { x1: '18', y1: '4', x2: '18', y2: '20' }),
    ]
  )

/**
 * 底部对齐图标
 */
export const AlignBottomIcon = () =>
  h(
    'svg',
    {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    [
      h('line', { x1: '6', y1: '3', x2: '6', y2: '21' }),
      h('line', { x1: '12', y1: '9', x2: '12', y2: '21' }),
      h('line', { x1: '18', y1: '6', x2: '18', y2: '21' }),
    ]
  )
