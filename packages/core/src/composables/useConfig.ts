/**
 * 全局配置管理
 * 提供配置读取和更新功能
 */
import { ref, computed, type Ref } from 'vue'
import type { DesignerConfig } from '@core/types/config'

// 默认配置
const defaultDesignerConfig: DesignerConfig = {
  elementPanel: {
    visible: true,
    title: '组件库',
    layout: 'grid',
    gridColumns: 2,
    itemHeight: 84
  },
  toolbar: {
    visible: true,
    buttons: ['preview', 'save', 'load', 'export', 'templates', 'clear', 'undo', 'redo', 'zoom', 'alignment']
  },
  panels: {
    element: { title: '组件库', visible: true },
    layer: { 
      title: '图层管理', 
      visible: true,
      defaultWidth: 260,
      defaultHeight: 400,
      minWidth: 200,
      minHeight: 200,
      position: { left: 20, bottom: 20 }
    },
    properties: { 
      title: '属性设置', 
      visible: true,
      defaultWidth: 300,
      defaultHeight: 600,
      minWidth: 250,
      minHeight: 300,
      position: { right: 20, top: 500 }
    },
    data: { title: '数据源', visible: true }
  },
  ruler: {
    visible: true,
    thickness: 20,
    minorStep: 10,
    majorStep: 100
  }
}

/**
 * 全局配置状态
 */
const config = ref<DesignerConfig>({ ...defaultDesignerConfig }) as Ref<DesignerConfig>

/**
 * 配置管理 Composable
 */
export function useConfig() {
  /**
   * 获取当前配置
   */
  const getConfig = computed(() => config.value)

  /**
   * 更新配置（深度合并）
   *
   * @param newConfig 新的配置对象
   */
  const setConfig = (newConfig: DeepPartial<DesignerConfig>) => {
    config.value = deepMerge(config.value, newConfig)
  }

  /**
   * 重置配置为默认值
   */
  const resetConfig = () => {
    config.value = { ...defaultDesignerConfig }
  }

  /**
   * 获取面板配置
   */
  const panelsConfig = computed(() => config.value.panels)

  /**
   * 获取元素面板配置
   */
  const elementPanelConfig = computed(() => config.value.elementPanel)

  /**
   * 获取工具栏配置
   */
  const toolbarConfig = computed(() => config.value.toolbar)

  /**
   * 获取数据面板配置
   */
  const dataPanelConfig = computed(() => config.value.panels.data)

  /**
   * 获取属性面板配置
   */
  const propertiesPanelConfig = computed(() => config.value.panels.properties)

  /**
   * 获取图层面板配置
   */
  const layerPanelConfig = computed(() => config.value.panels.layer)

  /**
   * 获取标尺配置
   */
  const rulerConfig = computed(() => config.value.ruler)

  return {
    config: getConfig,
    setConfig,
    resetConfig,
    panelsConfig,
    elementPanelConfig,
    toolbarConfig,
    dataPanelConfig,
    propertiesPanelConfig,
    layerPanelConfig,
    rulerConfig
  }
}

// 类型定义：深度 Partial
type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

/**
 * 深度合并对象
 *
 * @param target 目标对象
 * @param source 源对象
 * @returns 合并后的对象
 */
function deepMerge<T extends Record<string, any>>(
  target: T,
  source: DeepPartial<T>
): T {
  const result = { ...target } as any

  for (const key in source) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      const sourceValue = source[key]
      const targetValue = result[key]

      if (
        sourceValue !== null &&
        typeof sourceValue === 'object' &&
        !Array.isArray(sourceValue) &&
        targetValue !== null &&
        typeof targetValue === 'object' &&
        !Array.isArray(targetValue)
      ) {
        // 递归合并嵌套对象
        result[key] = deepMerge(targetValue, sourceValue)
      } else if (sourceValue !== undefined) {
        // 直接赋值（覆盖原值）
        result[key] = sourceValue
      }
    }
  }

  return result as T
}

/**
 * 导出全局配置设置函数（供外部使用）
 */
export function setGlobalConfig(newConfig: DeepPartial<DesignerConfig>) {
  const { setConfig } = useConfig()
  setConfig(newConfig)
}

/**
 * 导出全局配置重置函数（供外部使用）
 */
export function resetGlobalConfig() {
  const { resetConfig } = useConfig()
  resetConfig()
}
