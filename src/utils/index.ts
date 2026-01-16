/**
 * 工具函数集合
 */

import { toRaw } from 'vue'

/**
 * 生成唯一 ID
 */
export function generateId(prefix: string = 'id'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

/**
 * 深拷贝对象
 */
export function deepClone<T>(obj: T): T {
  const rawObj = (typeof obj === 'object' && obj !== null ? (toRaw(obj as any) as T) : obj) as T

  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(rawObj)
    } catch {
      return JSON.parse(JSON.stringify(rawObj)) as T
    }
  }

  return JSON.parse(JSON.stringify(rawObj)) as T
}

/**
 * 下载文件
 */
export function downloadFile(content: string, filename: string, type: string = 'text/plain') {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

/**
 * 格式化文件大小
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
