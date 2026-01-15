/**
 * 属性编辑器注册中心
 * 使用单例模式管理所有元素类型的属性编辑器
 */

import { defineComponent, type Component } from 'vue'
import { ElementType } from '@/types'

/**
 * 属性编辑器元数据
 */
export interface PropertyEditorMeta {
  /** 元素类型 */
  type: ElementType
  /** 编辑器组件 */
  component: Component
  /** 编辑器标题 */
  title: string
  /** 优先级（用于排序） */
  priority?: number
}

/**
 * 编辑器注册中心类
 */
class PropertyEditorRegistry {
  private editors: Map<ElementType, PropertyEditorMeta[]> = new Map()

  /**
   * 注册编辑器
   */
  register(meta: PropertyEditorMeta): void {
    const { type } = meta
    if (!this.editors.has(type)) {
      this.editors.set(type, [])
    }
    this.editors.get(type)!.push(meta)
  }

  /**
   * 批量注册编辑器
   */
  registerAll(editors: PropertyEditorMeta[]): void {
    editors.forEach((editor) => this.register(editor))
  }

  /**
   * 获取指定类型的所有编辑器
   */
  getEditors(type: ElementType): PropertyEditorMeta[] {
    const editors = this.editors.get(type) || []
    // 按优先级排序
    return editors.sort((a, b) => (b.priority || 0) - (a.priority || 0))
  }

  /**
   * 检查指定类型是否有注册的编辑器
   */
  hasEditors(type: ElementType): boolean {
    const editors = this.editors.get(type)
    return editors !== undefined && editors.length > 0
  }

  /**
   * 清空所有注册的编辑器
   */
  clear(): void {
    this.editors.clear()
  }
}

/**
 * 导出单例实例
 */
export const propertyEditorRegistry = new PropertyEditorRegistry()

/**
 * 便捷的编辑器注册装饰器（用于类组件）
 */
export function RegisterPropertyEditor(meta: PropertyEditorMeta) {
  return function <T extends { new (...args: any[]): Component }>(constructor: T) {
    propertyEditorRegistry.register(meta)
    return constructor
  }
}
