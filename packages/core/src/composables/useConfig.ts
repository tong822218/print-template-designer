/**
 * 全局配置管理
 * 提供配置读取和更新功能
 */
import { ref, computed, type Ref } from 'vue'
import type { DesignerConfig } from '@core/config'
import { defaultConfig } from '@core/config'

/**
 * 全局配置状态
 */
const config = ref<DesignerConfig>({ ...defaultConfig }) as Ref<DesignerConfig>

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
  const setConfig = (newConfig: Partial<DesignerConfig>) => {
    config.value = deepMerge(config.value, newConfig)
  }

  /**
   * 重置配置为默认值
   */
  const resetConfig = () => {
    config.value = { ...defaultConfig }
  }

  /**
   * 获取面板配置
   */
  const panelConfig = computed(() => config.value.panels)

  /**
   * 获取元素面板配置
   */
  const elementPanelConfig = computed(() => config.value.panels.elementPanel)

  /**
   * 获取属性面板配置
   */
  const propertiesPanelConfig = computed(() => config.value.panels.propertiesPanel)

  /**
   * 获取图层面板配置
   */
  const layerPanelConfig = computed(() => config.value.panels.layerPanel)

  /**
   * 获取数据面板配置
   */
  const dataPanelConfig = computed(() => config.value.panels.dataPanel)

  /**
   * 获取标尺配置
   */
  const rulerConfig = computed(() => config.value.ruler)

  /**
   * 获取画布配置
   */
  const canvasConfig = computed(() => config.value.canvas)

  /**
   * 获取交互配置
   */
  const interactionConfig = computed(() => config.value.interaction)

  /**
   * 获取UI配置
   */
  const uiConfig = computed(() => config.value.ui)

  /**
   * 获取画布尺寸预设
   */
  const canvasPresets = computed(() => config.value.canvasPresets)

  return {
    config: getConfig,
    setConfig,
    resetConfig,
    panelConfig,
    elementPanelConfig,
    propertiesPanelConfig,
    layerPanelConfig,
    dataPanelConfig,
    rulerConfig,
    canvasConfig,
    interactionConfig,
    uiConfig,
    canvasPresets,
  }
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
  source: Partial<T>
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
 *
 * @example
 * ```ts
 * import { setGlobalConfig } from '@core/composables/useConfig'
 *
 * setGlobalConfig({
 *   panels: {
 *     elementPanel: {
 *       defaultWidth: 320,
 *       defaultHeight: 600,
 *     }
 *   }
 * })
 * ```
 */
export function setGlobalConfig(newConfig: Partial<DesignerConfig>) {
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
