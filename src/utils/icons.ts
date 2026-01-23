/**
 * SVG 图标统一管理
 * 将所有 SVG 图标的内容集中管理
 */

export interface SvgIcon {
  name: string
  content: string
  viewBox?: string
  /** 是否为填充型图标（而非描边型） */
  fill?: boolean
}

export const icons: Record<string, SvgIcon> = {
  // 工具栏图标
  save: {
    name: 'save',
    viewBox: '0 0 24 24',
    content:
      '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" />',
  },
  load: {
    name: 'load',
    viewBox: '0 0 24 24',
    content:
      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />',
  },
  preview: {
    name: 'preview',
    viewBox: '0 0 24 24',
    content:
      '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />',
  },
  export: {
    name: 'export',
    viewBox: '0 0 24 24',
    content:
      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />',
  },
  template: {
    name: 'template',
    viewBox: '0 0 24 24',
    content:
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" />',
  },
  undo: {
    name: 'undo',
    viewBox: '0 0 24 24',
    content:
      '<polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />',
  },
  redo: {
    name: 'redo',
    viewBox: '0 0 24 24',
    content:
      '<polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />',
  },
  ruler: {
    name: 'ruler',
    viewBox: '0 0 24 24',
    content:
      '<path d="M2 12h20" /><path d="M2 17h20" /><path d="M2 7h20" /><path d="M6 7v10" /><path d="M10 7v10" /><path d="M14 7v10" /><path d="M18 7v10" />',
  },
  help: {
    name: 'help',
    viewBox: '0 0 24 24',
    content:
      '<circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" />',
  },

  // 面板图标
  element: {
    name: 'element',
    viewBox: '0 0 24 24',
    content:
      '<rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><path d="M12 8v8M8 12h8" />',
  },
  properties: {
    name: 'properties',
    viewBox: '0 0 24 24',
    content:
      '<circle cx="12" cy="12" r="3" /><path d="M12 1v6m0 6v6M1 12h6m6 0h6" />',
  },
  layers: {
    name: 'layers',
    viewBox: '0 0 24 24',
    content:
      '<polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" />',
  },

  // 元素图标
  text: {
    name: 'text',
    viewBox: '0 0 24 24',
    content:
      '<path d="M4 7V4h16v3" /><path d="M9 20h6" /><path d="M12 4v16" />',
  },
  image: {
    name: 'image',
    viewBox: '0 0 24 24',
    content:
      '<rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />',
  },
  table: {
    name: 'table',
    viewBox: '0 0 24 24',
    content:
      '<path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4m-12 0V3m0 6v18m0-18h10m-10 18H5a2 2 0 0 1-2-2v-4m18 4v-4M3 13v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4" /><line x1="9" y1="9" x2="9" y2="21" />',
  },
  rectangle: {
    name: 'rectangle',
    viewBox: '0 0 24 24',
    content: '<rect x="3" y="3" width="18" height="18" rx="2" ry="2" />',
  },
  circle: {
    name: 'circle',
    viewBox: '0 0 24 24',
    content: '<circle cx="12" cy="12" r="10" />',
  },
  line: {
    name: 'line',
    viewBox: '0 0 24 24',
    content: '<line x1="5" y1="12" x2="19" y2="12" />',
  },
  barcode: {
    name: 'barcode',
    viewBox: '0 0 24 24',
    content:
      '<path d="M3 5v14h18V5H3zm2 2h2v10H5V7zm4 0h2v10H9V7zm3 0h2v12h-2V7zm2 0h2v12h-2V7zm3 0h1v12h-1V7z" />',
  },
  qrcode: {
    name: 'qrcode',
    viewBox: '0 0 24 24',
    content:
      '<rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="7" y="7" width="2" height="2" /><rect x="11" y="7" width="2" height="2" /><rect x="7" y="11" width="2" height="2" />',
  },

  // 操作图标
  close: {
    name: 'close',
    viewBox: '0 0 24 24',
    content: '<line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />',
  },
  collapse: {
    name: 'collapse',
    viewBox: '0 0 24 24',
    content: '<polyline points="6 9 12 15 18 9" />',
  },
  expand: {
    name: 'expand',
    viewBox: '0 0 24 24',
    content: '<polyline points="15 3 9 9 15 15" />',
  },
  check: {
    name: 'check',
    viewBox: '0 0 24 24',
    content: '<polyline points="20 6 9 17 4 12" />',
  },
  trash: {
    name: 'trash',
    viewBox: '0 0 24 24',
    content:
      '<polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" />',
  },
  edit: {
    name: 'edit',
    viewBox: '0 0 24 24',
    content:
      '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 3.5-3.5a2.121 2.121 0 0 1 3-3z" />',
  },
  copy: {
    name: 'copy',
    viewBox: '0 0 24 24',
    content:
      '<rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />',
  },

  // 状态图标
  visible: {
    name: 'visible',
    viewBox: '0 0 24 24',
    content:
      '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />',
  },
  invisible: {
    name: 'invisible',
    viewBox: '0 0 24 24',
    content:
      '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 0 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" />',
  },
  locked: {
    name: 'locked',
    viewBox: '0 0 24 24',
    content: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />',
  },
  unlocked: {
    name: 'unlocked',
    viewBox: '0 0 24 24',
    content: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 9.9-1" />',
  },

  // 方向图标
  chevronUp: {
    name: 'chevronUp',
    viewBox: '0 0 24 24',
    content: '<polyline points="18 15 12 9 6 15" />',
  },
  chevronDown: {
    name: 'chevronDown',
    viewBox: '0 0 24 24',
    content: '<polyline points="6 9 12 18 18 9" />',
  },
  chevronLeft: {
    name: 'chevronLeft',
    viewBox: '0 0 24 24',
    content: '<polyline points="15 18 9 12 15 6" />',
  },
  chevronRight: {
    name: 'chevronRight',
    viewBox: '0 0 24 24',
    content: '<polyline points="9 18 15 12 9 6" />',
  },

  // 其他图标
  plus: {
    name: 'plus',
    viewBox: '0 0 24 24',
    content: '<line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />',
  },
  minus: {
    name: 'minus',
    viewBox: '0 0 24 24',
    content: '<line x1="5" y1="12" x2="19" y2="12" />',
  },
  grid: {
    name: 'grid',
    viewBox: '0 0 24 24',
    content:
      '<rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />',
  },
  canvas: {
    name: 'canvas',
    viewBox: '0 0 24 24',
    content:
      '<rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="3" y1="15" x2="21" y2="15" /><line x1="9" y1="3" x2="9" y2="21" /><line x1="15" y1="3" x2="15" y2="21" />',
  },

  // 填充型图标
  minusFill: {
    name: 'minusFill',
    viewBox: '0 0 24 24',
    content: '<path d="M19 13H5v-2h14v2z"/>',
    fill: true,
  },
  plusFill: {
    name: 'plusFill',
    viewBox: '0 0 24 24',
    content: '<path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>',
    fill: true,
  },

  // 对齐图标
  alignLeft: {
    name: 'alignLeft',
    viewBox: '0 0 24 24',
    content: '<path d="M3 21h18M5 21V7h3v14H5zM10 7v14" />',
  },
  alignCenterH: {
    name: 'alignCenterH',
    viewBox: '0 0 24 24',
    content: '<path d="M12 3v18M3 12h18" />',
  },
  alignRight: {
    name: 'alignRight',
    viewBox: '0 0 24 24',
    content: '<path d="M3 21h18M16 7v14h3V7h-3z" />',
  },
  alignTop: {
    name: 'alignTop',
    viewBox: '0 0 24 24',
    content: '<path d="M21 3H3v3h18V3zM21 10v14" />',
  },
  alignCenterV: {
    name: 'alignCenterV',
    viewBox: '0 0 24 24',
    content: '<path d="M3 12h18M12 3v18" />',
  },
  alignBottom: {
    name: 'alignBottom',
    viewBox: '0 0 24 24',
    content: '<path d="M21 21H3v-3h18v3zM21 14V10" />',
  },
  distributeH: {
    name: 'distributeH',
    viewBox: '0 0 24 24',
    content: '<path d="M3 12h18M3 12l3-3m12 0l3 3" />',
  },
  distributeV: {
    name: 'distributeV',
    viewBox: '0 0 24 24',
    content: '<path d="M12 3v18M12 21l-3-3m0-12l3 3" />',
  },

  // 图层操作图标
  chevronUpDouble: {
    name: 'chevronUpDouble',
    viewBox: '0 0 24 24',
    content: '<path d="M8 14l4-4 4 4M8 18l4-4 4 4" />',
  },
  chevronDownDouble: {
    name: 'chevronDownDouble',
    viewBox: '0 0 24 24',
    content: '<path d="M8 6l4 4 4-4M8 10l4 4 4-4" />',
  },

  // 元素类型图标（图层专用）
  elementText: {
    name: 'elementText',
    viewBox: '0 0 24 24',
    content: '<path d="M4 4h16v16H4V4zm2 2v12h12V6H6zm2 2h8v2H8V8zm0 4h8v2H8v-2zm0 4h5v2H8v-2z" />',
  },

  // 文本对齐图标
  alignLeftText: {
    name: 'alignLeftText',
    viewBox: '0 0 24 24',
    content: '<line x1="17" y1="10" x2="3" y2="10" /><line x1="21" y1="6" x2="3" y2="6" /><line x1="21" y1="14" x2="3" y2="14" /><line x1="17" y1="18" x2="3" y2="18" />',
  },
  alignCenterText: {
    name: 'alignCenterText',
    viewBox: '0 0 24 24',
    content: '<line x1="21" y1="6" x2="3" y2="6" /><line x1="17" y1="10" x2="7" y2="10" /><line x1="21" y1="14" x2="3" y2="14" /><line x1="17" y1="18" x2="7" y2="18" />',
  },
  alignRightText: {
    name: 'alignRightText',
    viewBox: '0 0 24 24',
    content: '<line x1="21" y1="6" x2="3" y2="6" /><line x1="21" y1="10" x2="7" y2="10" /><line x1="21" y1="14" x2="3" y2="14" /><line x1="21" y1="18" x2="3" y2="18" />',
  },
  alignTopText: {
    name: 'alignTopText',
    viewBox: '0 0 24 24',
    content: '<line x1="6" y1="21" x2="6" y2="3" /><line x1="10" y1="21" x2="10" y2="3" /><line x1="14" y1="21" x2="14" y2="3" /><line x1="18" y1="21" x2="18" y2="3" />',
  },
  alignMiddleText: {
    name: 'alignMiddleText',
    viewBox: '0 0 24 24',
    content: '<line x1="6" y1="21" x2="6" y2="7" /><line x1="10" y1="21" x2="10" y2="3" /><line x1="14" y1="21" x2="14" y2="3" /><line x1="18" y1="21" x2="18" y2="7" />',
  },
  alignBottomText: {
    name: 'alignBottomText',
    viewBox: '0 0 24 24',
    content: '<line x1="6" y1="21" x2="6" y2="3" /><line x1="10" y1="21" x2="10" y2="7" /><line x1="14" y1="21" x2="14" y2="3" /><line x1="18" y1="21" x2="18" y2="3" />',
  },

  // 清空画布图标
  clear: {
    name: 'clear',
    viewBox: '0 0 24 24',
    content: '<polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" />',
  },
  elementImage: {
    name: 'elementImage',
    viewBox: '0 0 24 24',
    content: '<path d="M4 4h16v16H4V4zm2 2v12h12V6H6zm2 2 3 3 2-2 4 4v1H8v-6z" />',
  },
  elementTable: {
    name: 'elementTable',
    viewBox: '0 0 24 24',
    content: '<path d="M4 4h16v16H4V4zm2 2v4h12V6H6zm0 6v4h5v-4H6zm7 0v4h5v-4h-5zM6 18v2h12v-2H6z" />',
  },
  elementRectangle: {
    name: 'elementRectangle',
    viewBox: '0 0 24 24',
    content: '<path d="M4 4h16v16H4V4z" />',
  },
  elementCircle: {
    name: 'elementCircle',
    viewBox: '0 0 24 24',
    content: '<path d="M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z" />',
  },
  elementLine: {
    name: 'elementLine',
    viewBox: '0 0 24 24',
    content: '<path d="M4 20L20 4" />',
  },
  elementBarcode: {
    name: 'elementBarcode',
    viewBox: '0 0 24 24',
    content: '<path d="M4 6h1v12H4V6zm2 0h1v12H6V6zm2 0h2v12H8V6zm3 0h1v12h-1V6zm2 0h2v12h-2V6zm3 0h1v12h-1V6z" />',
  },
  elementQRCode: {
    name: 'elementQRCode',
    viewBox: '0 0 24 24',
    content: '<path d="M4 4h6v6H4V4zm8 0h6v6h-6V4zM4 14h6v6H4v-6zm8 0h2v2h-2v-2zm3 0h2v2h-2v-2z" />',
  },
  database: {
    name: 'database',
    viewBox: '0 0 24 24',
    content: '<ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />',
  },
  eye: {
    name: 'eye',
    viewBox: '0 0 24 24',
    content: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />',
  },
  arrowLeft: {
    name: 'arrowLeft',
    viewBox: '0 0 24 24',
    content: '<line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />',
  },
  arrowRight: {
    name: 'arrowRight',
    viewBox: '0 0 24 24',
    content: '<line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />',
  },
}

/**
 * 获取图标
 */
export function getIcon(name: string): SvgIcon | undefined {
  return icons[name]
}

/**
 * 渲染 SVG
 */
export function renderIcon(name: string, size = 16, color = 'currentColor'): string {
  const icon = icons[name]
  if (!icon) {
    console.warn(`Icon "${name}" not found`)
    return ''
  }

  return `<svg viewBox="${icon.viewBox || '0 0 24 24'}" fill="none" stroke="${color}" stroke-width="2" width="${size}" height="${size}">${icon.content}</svg>`
}
