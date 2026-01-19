/**
 * 类型定义
 * 定义应用中使用的 TypeScript 类型和接口
 */

/**
 * 阴影样式
 */
export interface ShadowStyle {
  enabled: boolean
  color: string
  blur: number
  offsetX: number
  offsetY: number
}

/**
 * 渐变样式
 */
export interface GradientStyle {
  enabled: boolean
  type: 'linear' | 'radial'
  colorStops: Array<{ color: string; position: number }>
  angle?: number // 线性渐变角度
}

/**
 * 设计器元素基础类型
 */
export interface DesignerElement {
  id: string
  type: ElementType
  x: number
  y: number
  width: number
  height: number
  rotation?: number
  zIndex?: number
  locked?: boolean
  visible?: boolean
  opacity?: number // 透明度 (0-100)
  shadow?: ShadowStyle // 阴影样式
  gradient?: GradientStyle // 渐变样式
}

/**
 * 元素类型枚举
 */
export enum ElementType {
  TEXT = 'text',
  IMAGE = 'image',
  TABLE = 'table',
  RECTANGLE = 'rectangle',
  CIRCLE = 'circle',
  LINE = 'line',
  BARCODE = 'barcode',
  QR_CODE = 'qrCode',
}

/**
 * 文本元素属性
 */
export interface TextElement extends DesignerElement {
  type: ElementType.TEXT
  content: string
  fontSize: number
  fontFamily: string
  color: string
  backgroundColor?: string
  bold?: boolean
  italic?: boolean
  underline?: boolean
  textAlign: 'left' | 'center' | 'right'
  verticalAlign: 'top' | 'middle' | 'bottom'
}

/**
 * 图片元素属性
 */
export interface ImageElement extends DesignerElement {
  type: ElementType.IMAGE
  src: string
  fit: 'fill' | 'contain' | 'cover' | 'none'
}

/**
 * 表格单元格选中范围
 */
export interface TableCellRange {
  startRow: number
  startCol: number
  endRow: number
  endCol: number
}

/**
 * 合并的单元格
 */
export interface MergedCell {
  row: number
  col: number
  rowSpan: number
  colSpan: number
}

/**
 * 单元格样式
 */
export interface CellStyle {
  textAlign?: 'left' | 'center' | 'right'
  verticalAlign?: 'top' | 'middle' | 'bottom'
  backgroundColor?: string
  fontWeight?: string
  // 文本相关属性
  fontSize?: number
  fontFamily?: string
  color?: string
  fontStyle?: string
  textDecoration?: string
}

/**
 * 表格元素属性
 */
export interface TableElement extends DesignerElement {
  type: ElementType.TABLE
  rows: number
  columns: number
  data: string[][]
  borderWidth: number
  borderColor: string
  headerRow?: boolean // 是否有表头
  headerBackgroundColor?: string // 表头背景色
  zebraStriping?: boolean // 是否启用斑马纹
  zebraColor?: string // 斑马纹颜色
  cellPadding?: number // 单元格内边距
  // 单元格选中状态
  selectedCell?: { row: number; col: number } | null
  selectedCells?: TableCellRange[]
  // 合并的单元格
  mergedCells?: MergedCell[]
  // 单元格样式
  cellStyles?: Record<string, CellStyle>
  // 列宽（像素）
  columnWidths?: number[]
  // 行高（像素）
  rowHeights?: number[]
}

/**
 * 矩形元素属性
 */
export interface RectangleElement extends DesignerElement {
  type: ElementType.RECTANGLE
  backgroundColor: string
  borderWidth?: number
  borderColor?: string
}

/**
 * 圆形元素属性
 */
export interface CircleElement extends DesignerElement {
  type: ElementType.CIRCLE
  backgroundColor: string
  borderWidth?: number
  borderColor?: string
}

/**
 * 直线元素属性
 * 使用 x, y 作为起点，width 作为长度，height 作为线条粗细，rotation 作为旋转角度
 */
export interface LineElement extends DesignerElement {
  type: ElementType.LINE
  strokeColor: string
  strokeStyle: 'solid' | 'dashed' | 'dotted'
}

/**
 * 条形码元素属性
 */
export interface BarcodeElement extends DesignerElement {
  type: ElementType.BARCODE
  data: string
  format: string
  barWidth: number
  barHeight: number
  displayValue: boolean
  fontSize?: number
  lineColor?: string
  backgroundColor?: string
  margin?: number
}

/**
 * 二维码元素属性
 */
export interface QrCodeElement extends DesignerElement {
  type: ElementType.QR_CODE
  data: string
  darkColor?: string
  lightColor?: string
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H'
  margin?: number
}

/**
 * 元素联合类型
 */
export type Element =
  | TextElement
  | ImageElement
  | TableElement
  | RectangleElement
  | CircleElement
  | LineElement
  | BarcodeElement
  | QrCodeElement

/**
 * 设计器画布状态
 */
export interface CanvasState {
  width: number
  height: number
  backgroundColor: string
  elements: Element[]
  selectedElementIds: string[]
  guides?: {
    h: number[]
    v: number[]
  }
}

/**
 * 设计器历史记录
 */
export interface HistoryState {
  past: CanvasState[]
  present: CanvasState
  future: CanvasState[]
}
