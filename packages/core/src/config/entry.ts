/**
 * 打印模板设计器 - 主入口文件
 *
 * @example
 * ```ts
 * import { createDesigner, setConfig } from 'print-template-designer'
 *
 * // 设置全局配置
 * setConfig({
 *   panels: {
 *     elementPanel: {
 *       defaultWidth: 320,
 *     }
 *   }
 * })
 *
 * // 创建设计器实例
 * const designer = createDesigner({
 *   container: '#app',
 *   // ...其他选项
 * })
 * ```
 */

import { setGlobalConfig, resetGlobalConfig, useConfig } from '@core/composables/useConfig'
import type { DesignerConfig } from '@core/config'
import { defaultConfig } from '@core/config'

/**
 * 设置全局配置
 *
 * @param config 配置对象
 */
export function setConfig(config: Partial<DesignerConfig>) {
  setGlobalConfig(config)
}

/**
 * 重置全局配置为默认值
 */
export function resetConfig() {
  resetGlobalConfig()
}

/**
 * 获取当前配置
 */
export function getConfig() {
  const { config } = useConfig()
  return config.value
}

/**
 * 获取默认配置
 */
export function getDefaultConfig() {
  return { ...defaultConfig }
}

/**
 * 导出类型定义
 */
export type { DesignerConfig } from '@core/config'

/**
 * 导出默认配置
 */
export { defaultConfig }
