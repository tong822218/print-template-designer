import type { CSSProperties, Component } from 'vue'

export interface ElementItem {
  type: string
  title: string
  icon?: string | Component
  description?: string
}

export interface ToolbarButton {
  id: string
  type: 'button' | 'separator'
  title?: string
  icon?: string | Component
  action?: () => void
  disabled?: boolean | (() => boolean)
}

export interface PanelConfig {
  title: string
  visible: boolean
  defaultWidth?: number
  defaultHeight?: number
  minWidth?: number
  minHeight?: number
  position?: { left?: number; top?: number; right?: number; bottom?: number }
  style?: CSSProperties
  initiallyCollapsed?: boolean
  initiallyVisible?: boolean
}

export interface RulerConfig {
  visible: boolean
  thickness: number
  minorStep: number
  majorStep: number
  theme?: {
    bg?: string
    fg?: string
    border?: string
  }
}

export interface DesignerConfig {
  // 元素面板配置
  elementPanel: {
    visible: boolean
    title: string
    layout: 'grid' | 'list'
    gridColumns: number
    itemHeight: number
    items?: ElementItem[] // 如果未提供，使用默认列表
    style?: CSSProperties
  }

  // 工具栏配置
  toolbar: {
    visible: boolean
    buttons: string[] // 'preview' | 'save' | 'export' | 'clear' | ...
    customButtons?: ToolbarButton[]
    style?: CSSProperties
  }

  // 各个面板的通用配置
  panels: {
    element: PanelConfig
    layer: PanelConfig
    properties: PanelConfig
    data: PanelConfig
  }

  // 标尺配置
  ruler: RulerConfig
}
