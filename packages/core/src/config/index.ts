/**
 * 全局配置类型定义
 */

/**
 * 面板位置配置
 */
export interface PanelPosition {
  /** 距离左边的距离（px） */
  left?: number
  /** 距离顶部的距离（px） */
  top?: number
  /** 距离右边的距离（px） */
  right?: number
  /** 距离底部的距离（px） */
  bottom?: number
}

/**
 * 面板配置
 */
export interface PanelConfig {
  /** 元素面板配置 */
  elementPanel: {
    /** 默认宽度 */
    defaultWidth: number
    /** 默认高度 */
    defaultHeight: number
    /** 初始位置 */
    position: PanelPosition
    /** 最小宽度 */
    minWidth: number
    /** 最小高度 */
    minHeight: number
    /** 初始是否折叠 */
    initiallyCollapsed: boolean
    /** 初始是否显示 */
    initiallyVisible: boolean
  }
  /** 属性面板配置 */
  propertiesPanel: {
    /** 默认宽度 */
    defaultWidth: number
    /** 默认高度 */
    defaultHeight: number
    /** 初始位置 */
    position: PanelPosition
    /** 最小宽度 */
    minWidth: number
    /** 最小高度 */
    minHeight: number
    /** 初始是否折叠 */
    initiallyCollapsed: boolean
    /** 初始是否显示 */
    initiallyVisible: boolean
  }
  /** 图层面板配置 */
  layerPanel: {
    /** 默认宽度 */
    defaultWidth: number
    /** 默认高度 */
    defaultHeight: number
    /** 初始位置 */
    position: PanelPosition
    /** 最小宽度 */
    minWidth: number
    /** 最小高度 */
    minHeight: number
    /** 初始是否折叠 */
    initiallyCollapsed: boolean
    /** 初始是否显示 */
    initiallyVisible: boolean
  }
  /** 数据面板配置 */
  dataPanel: {
    /** 默认宽度 */
    defaultWidth: number
    /** 默认高度 */
    defaultHeight: number
    /** 初始位置 */
    position: PanelPosition
    /** 最小宽度 */
    minWidth: number
    /** 最小高度 */
    minHeight: number
    /** 初始是否折叠 */
    initiallyCollapsed: boolean
    /** 初始是否显示 */
    initiallyVisible: boolean
  }
}

/**
 * 标尺配置
 */
export interface RulerConfig {
  /** 标尺厚度 */
  thickness: number
  /** 次要刻度步长 */
  minorStep: number
  /** 主要刻度步长 */
  majorStep: number
  /** 是否默认显示标尺 */
  showRuler: boolean
}

/**
 * 画布配置
 */
export interface CanvasConfig {
  /** 默认画布宽度 */
  defaultWidth: number
  /** 默认画布高度 */
  defaultHeight: number
  /** 默认背景色 */
  defaultBackgroundColor: string
  /** 最小缩放比例 */
  minZoomScale: number
  /** 最大缩放比例 */
  maxZoomScale: number
  /** 默认缩放比例 */
  defaultZoomScale: number
  /** 缩放步长 */
  zoomStep: number
}

/**
 * 交互配置
 */
export interface InteractionConfig {
  /** 框选阈值（像素） */
  selectionThreshold: number
  /** 吸附距离（像素） */
  snapDistance: number
  /** 是否启用吸附 */
  enableSnapping: boolean
  /** 是否启用辅助线 */
  enableGuides: boolean
  /** 最大辅助线数量 */
  maxGuides: number
}

/**
 * UI配置
 */
export interface UIConfig {
  /** 面板标题栏高度 */
  headerHeight: number
  /** 面板最小宽度 */
  panelMinWidth: number
  /** 面板最小高度 */
  panelMinHeight: number
  /** 动画持续时间（毫秒） */
  animationDuration: number
}

/**
 * 画布尺寸预设
 */
export interface CanvasPreset {
  name: string
  width: number
  height: number
  description?: string
}

/**
 * 主配置接口
 */
export interface DesignerConfig {
  /** 面板配置 */
  panels: PanelConfig
  /** 标尺配置 */
  ruler: RulerConfig
  /** 画布配置 */
  canvas: CanvasConfig
  /** 交互配置 */
  interaction: InteractionConfig
  /** UI配置 */
  ui: UIConfig
  /** 画布尺寸预设 */
  canvasPresets: CanvasPreset[]
}

/**
 * 默认配置
 */
export const defaultConfig: DesignerConfig = {
  panels: {
    elementPanel: {
      defaultWidth: 280,
      defaultHeight: 440,
      position: { left: 100, top: 135 },
      minWidth: 200,
      minHeight: 200,
      initiallyCollapsed: false,
      initiallyVisible: true,
    },
    propertiesPanel: {
      defaultWidth: 300,
      defaultHeight: 700,
      position: { right: 100, top: 135 },
      minWidth: 250,
      minHeight: 400,
      initiallyCollapsed: false,
      initiallyVisible: true,
    },
    layerPanel: {
      defaultWidth: 300,
      defaultHeight: 400,
      position: { right: 100, top: 750 },
      minWidth: 250,
      minHeight: 300,
      initiallyCollapsed: false,
      initiallyVisible: false,
    },
    dataPanel: {
      defaultWidth: 280,
      defaultHeight: 500,
      position: { left: 100, top: 600 },
      minWidth: 200,
      minHeight: 300,
      initiallyCollapsed: false,
      initiallyVisible: true,
    },
  },
  ruler: {
    thickness: 20,
    minorStep: 10,
    majorStep: 50,
    showRuler: true,
  },
  canvas: {
    defaultWidth: 794, // A4 宽度 (210mm @ 96 DPI)
    defaultHeight: 1123, // A4 高度 (297mm @ 96 DPI)
    defaultBackgroundColor: '#ffffff',
    minZoomScale: 0.1,
    maxZoomScale: 5.0,
    defaultZoomScale: 1.0,
    zoomStep: 0.1,
  },
  interaction: {
    selectionThreshold: 5,
    snapDistance: 5,
    enableSnapping: true,
    enableGuides: true,
    maxGuides: 20,
  },
  ui: {
    headerHeight: 40,
    panelMinWidth: 200,
    panelMinHeight: 100,
    animationDuration: 300,
  },
  canvasPresets: [
    { name: 'A4', width: 794, height: 1123, description: '210 × 297 mm' },
    { name: 'A3', width: 1123, height: 1587, description: '297 × 420 mm' },
    { name: 'A5', width: 559, height: 794, description: '148 × 210 mm' },
    { name: 'Letter', width: 816, height: 1056, description: '8.5 × 11 in' },
    { name: 'Legal', width: 816, height: 1344, description: '8.5 × 14 in' },
    { name: '自定义', width: 794, height: 1123, description: '自定义尺寸' },
  ],
}
