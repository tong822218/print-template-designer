/**
 * API 相关类型定义
 */

/**
 * 模板数据接口
 */
export interface TemplateData {
  width: number
  height: number
  backgroundColor: string
  elements: unknown[]
}

/**
 * 模板接口
 */
export interface Template {
  id: string
  name: string
  description?: string
  thumbnail?: string
  data: TemplateData
  createdAt: string
  updatedAt: string
}

/**
 * 模板列表查询参数
 */
export interface TemplateListQuery {
  page?: number
  pageSize?: number
  keyword?: string
}

/**
 * 模板列表响应
 */
export interface TemplateListResponse {
  list: Template[]
  total: number
  page: number
  pageSize: number
}

/**
 * 保存模板请求
 */
export interface SaveTemplateRequest {
  name: string
  description?: string
  data: TemplateData
}

/**
 * 更新模板请求
 */
export interface UpdateTemplateRequest {
  id: string
  name?: string
  description?: string
  data?: TemplateData
}
