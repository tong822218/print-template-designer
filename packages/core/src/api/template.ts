/**
 * 模板管理 API
 */
import { http } from '@core/utils/request'
import type {
  Template,
  TemplateListQuery,
  TemplateListResponse,
  SaveTemplateRequest,
  UpdateTemplateRequest,
} from '@core/types/api'

/**
 * 获取模板列表
 */
export const getTemplateList = (params?: TemplateListQuery) => {
  return http.get<TemplateListResponse>('/templates', { params })
}

/**
 * 获取模板详情
 */
export const getTemplateDetail = (id: string) => {
  return http.get<Template>(`/templates/${id}`)
}

/**
 * 保存模板
 */
export const saveTemplate = (data: SaveTemplateRequest) => {
  return http.post<Template>('/templates', data)
}

/**
 * 更新模板
 */
export const updateTemplate = (data: UpdateTemplateRequest) => {
  return http.put<Template>(`/templates/${data.id}`, data)
}

/**
 * 删除模板
 */
export const deleteTemplate = (id: string) => {
  return http.delete<void>(`/templates/${id}`)
}

/**
 * 复制模板
 */
export const copyTemplate = (id: string) => {
  return http.post<Template>(`/templates/${id}/copy`)
}
