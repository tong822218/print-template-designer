/**
 * 模板管理 Store
 * 管理打印模板的保存、加载、删除、导入、导出
 * 使用 API 接口进行数据交互
 */
import { defineStore } from 'pinia'
import { useCanvasStore } from './canvas'
import * as templateApi from '@core/api/template'
import type { TemplateListQuery } from '@core/types/api'
import type { Element } from '@core/types'

/**
 * 模板元数据（简化版，用于列表显示）
 */
export interface TemplateMetadata {
  id: string
  name: string
  description?: string
  thumbnail?: string
  createdAt: string
  updatedAt: string
}

/**
 * 模板数据（完整版，用于导出）
 */
export interface TemplateData extends TemplateMetadata {
  canvas: {
    width: number
    height: number
    backgroundColor: string
    elements: Element[]
  }
}

export const useTemplatesStore = defineStore('templates', {
  state: () => ({
    templates: [] as TemplateMetadata[],
    isLoading: false as boolean,
    pagination: {
      page: 1,
      pageSize: 10,
      total: 0,
    } as { page: number; pageSize: number; total: number },
  }),

  getters: {
    /**
     * 获取模板数量
     */
    templateCount(): number {
      return this.templates.length
    },
  },

  actions: {
    /**
     * 从 API 获取模板列表
     */
    async fetchTemplatesList(params?: TemplateListQuery) {
      try {
        this.isLoading = true
        const response = await templateApi.getTemplateList(params)

        this.templates = response.list.map((t) => ({
          id: t.id,
          name: t.name,
          description: t.description,
          thumbnail: t.thumbnail,
          createdAt: t.createdAt,
          updatedAt: t.updatedAt,
        }))

        this.pagination = {
          page: response.page,
          pageSize: response.pageSize,
          total: response.total,
        }

        return { success: true }
      } catch (error) {
        console.error('获取模板列表失败:', error)
        throw new Error('获取模板列表失败')
      } finally {
        this.isLoading = false
      }
    },

    /**
     * 保存当前画布为新模板
     */
    async saveTemplate(name: string, description?: string) {
      const canvasStore = useCanvasStore()

      const saveData = {
        name,
        description,
        data: {
          width: canvasStore.canvas.width,
          height: canvasStore.canvas.height,
          backgroundColor: canvasStore.canvas.backgroundColor,
          elements: canvasStore.canvas.elements,
        },
      }

      try {
        const response = await templateApi.saveTemplate(saveData)

        // 将新模板添加到列表开头
        const newTemplate: TemplateMetadata = {
          id: response.id,
          name: response.name,
          description: response.description,
          thumbnail: response.thumbnail,
          createdAt: response.createdAt,
          updatedAt: response.updatedAt,
        }

        this.templates.unshift(newTemplate)
        this.pagination.total++

        return { success: true, id: response.id }
      } catch (error) {
        console.error('保存模板失败:', error)
        throw new Error('保存模板失败')
      }
    },

    /**
     * 从 API 加载模板详情并应用到画布
     */
    async loadTemplate(id: string) {
      try {
        const response = await templateApi.getTemplateDetail(id)

        // 应用到画布
        const canvasStore = useCanvasStore()
        canvasStore.loadCanvas({
          width: response.data.width,
          height: response.data.height,
          backgroundColor: response.data.backgroundColor,
          elements: response.data.elements as Element[],
          selectedElementIds: [],
        })

        return { success: true }
      } catch (error) {
        console.error('加载模板失败:', error)
        throw new Error('加载模板失败')
      }
    },

    /**
     * 更新模板
     */
    async updateTemplate(id: string, name?: string, description?: string) {
      try {
        const response = await templateApi.updateTemplate({
          id,
          name,
          description,
        })

        // 更新列表中的模板信息
        const index = this.templates.findIndex((t) => t.id === id)
        if (index !== -1) {
          this.templates[index] = {
            id: response.id,
            name: response.name,
            description: response.description,
            thumbnail: response.thumbnail,
            createdAt: response.createdAt,
            updatedAt: response.updatedAt,
          }
        }

        return { success: true }
      } catch (error) {
        console.error('更新模板失败:', error)
        throw new Error('更新模板失败')
      }
    },

    /**
     * 删除模板
     */
    async deleteTemplate(id: string) {
      try {
        await templateApi.deleteTemplate(id)

        // 从列表中移除
        this.templates = this.templates.filter((t) => t.id !== id)
        this.pagination.total--

        return { success: true }
      } catch (error) {
        console.error('删除模板失败:', error)
        throw new Error('删除模板失败')
      }
    },

    /**
     * 复制模板
     */
    async copyTemplate(id: string) {
      try {
        const response = await templateApi.copyTemplate(id)

        // 将复制的模板添加到列表开头
        const newTemplate: TemplateMetadata = {
          id: response.id,
          name: response.name,
          description: response.description,
          thumbnail: response.thumbnail,
          createdAt: response.createdAt,
          updatedAt: response.updatedAt,
        }

        this.templates.unshift(newTemplate)
        this.pagination.total++

        return { success: true, id: response.id }
      } catch (error) {
        console.error('复制模板失败:', error)
        throw new Error('复制模板失败')
      }
    },

    /**
     * 导出模板为 JSON 文件
     * 通过 API 获取完整模板数据
     */
    async exportTemplate(id: string) {
      try {
        const response = await templateApi.getTemplateDetail(id)

        const templateData: TemplateData = {
          id: response.id,
          name: response.name,
          description: response.description,
          thumbnail: response.thumbnail,
          createdAt: response.createdAt,
          updatedAt: response.updatedAt,
          canvas: {
            width: response.data.width,
            height: response.data.height,
            backgroundColor: response.data.backgroundColor,
            elements: response.data.elements as Element[],
          },
        }

        // 创建 Blob 并下载
        const blob = new Blob([JSON.stringify(templateData, null, 2)], {
          type: 'application/json',
        })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `${templateData.name}.json`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)

        return { success: true }
      } catch (error) {
        console.error('导出模板失败:', error)
        throw new Error('导出模板失败')
      }
    },

    /**
     * 导入模板从 JSON 文件
     * 保留原有的导入功能
     */
    async importTemplate(file: File) {
      try {
        // 读取文件
        const text = await file.text()
        const importedData = JSON.parse(text) as TemplateData

        // 验证模板数据
        if (!importedData.canvas || !importedData.name) {
          throw new Error('无效的模板文件')
        }

        // 调用 API 保存为新模板
        const response = await templateApi.saveTemplate({
          name: importedData.name,
          description: importedData.description,
          data: importedData.canvas,
        })

        // 将新模板添加到列表开头
        const newTemplate: TemplateMetadata = {
          id: response.id,
          name: response.name,
          description: response.description,
          thumbnail: response.thumbnail,
          createdAt: response.createdAt,
          updatedAt: response.updatedAt,
        }

        this.templates.unshift(newTemplate)
        this.pagination.total++

        return { success: true, id: response.id }
      } catch (error) {
        console.error('导入模板失败:', error)
        throw new Error('导入模板失败，请检查文件格式')
      }
    },
  },
})
