/**
 * 模板管理 Store
 * 管理打印模板的保存、加载、删除、导入、导出
 */
import { defineStore } from 'pinia'
import { useCanvasStore } from './canvas'

/**
 * 模板元数据
 */
export interface TemplateMetadata {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  thumbnail?: string // base64 缩略图（可选）
}

/**
 * 模板数据
 */
export interface TemplateData extends TemplateMetadata {
  canvas: {
    width: number
    height: number
    backgroundColor: string
    elements: any[]
  }
}

const TEMPLATES_STORAGE_KEY = 'printTemplates'

export const useTemplatesStore = defineStore('templates', {
  state: () => ({
    templates: [] as TemplateMetadata[],
    isLoading: false,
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
     * 从 localStorage 加载模板列表
     */
    loadTemplatesList() {
      try {
        const data = localStorage.getItem(TEMPLATES_STORAGE_KEY)
        if (data) {
          this.templates = JSON.parse(data)
        }
      } catch (error) {
        console.error('加载模板列表失败:', error)
        this.templates = []
      }
    },

    /**
     * 保存模板列表到 localStorage
     */
    saveTemplatesList() {
      try {
        localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(this.templates))
      } catch (error) {
        console.error('保存模板列表失败:', error)
        throw new Error('保存模板列表失败')
      }
    },

    /**
     * 保存当前画布为新模板
     */
    async saveTemplate(name: string) {
      const canvasStore = useCanvasStore()

      // 生成模板ID
      const id = `template-${Date.now()}`

      // 创建模板元数据
      const metadata: TemplateMetadata = {
        id,
        name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      // 创建完整模板数据
      const templateData: TemplateData = {
        ...metadata,
        canvas: {
          width: canvasStore.canvas.width,
          height: canvasStore.canvas.height,
          backgroundColor: canvasStore.canvas.backgroundColor,
          elements: canvasStore.canvas.elements,
        },
      }

      try {
        // 保存模板数据到 localStorage
        localStorage.setItem(`template_${id}`, JSON.stringify(templateData))

        // 更新模板列表
        this.templates.push(metadata)
        this.saveTemplatesList()

        return { success: true, id }
      } catch (error) {
        console.error('保存模板失败:', error)
        throw new Error('保存模板失败，可能存储空间不足')
      }
    },

    /**
     * 加载模板
     */
    async loadTemplate(id: string) {
      try {
        const data = localStorage.getItem(`template_${id}`)
        if (!data) {
          throw new Error('模板不存在')
        }

        const template: TemplateData = JSON.parse(data)

        // 应用到画布
        const canvasStore = useCanvasStore()
        canvasStore.canvas.width = template.canvas.width
        canvasStore.canvas.height = template.canvas.height
        canvasStore.canvas.backgroundColor = template.canvas.backgroundColor
        canvasStore.canvas.elements = template.canvas.elements
        canvasStore.canvas.selectedElementIds = []

        return { success: true }
      } catch (error) {
        console.error('加载模板失败:', error)
        throw new Error('加载模板失败')
      }
    },

    /**
     * 删除模板
     */
    async deleteTemplate(id: string) {
      try {
        // 从 localStorage 删除模板数据
        localStorage.removeItem(`template_${id}`)

        // 从列表中移除
        this.templates = this.templates.filter((t) => t.id !== id)
        this.saveTemplatesList()

        return { success: true }
      } catch (error) {
        console.error('删除模板失败:', error)
        throw new Error('删除模板失败')
      }
    },

    /**
     * 重命名模板
     */
    async renameTemplate(id: string, newName: string) {
      try {
        // 加载模板数据
        const data = localStorage.getItem(`template_${id}`)
        if (!data) {
          throw new Error('模板不存在')
        }

        const template: TemplateData = JSON.parse(data)

        // 更新名称和修改时间
        template.name = newName
        template.updatedAt = new Date().toISOString()

        // 保存模板数据
        localStorage.setItem(`template_${id}`, JSON.stringify(template))

        // 更新列表中的元数据
        const index = this.templates.findIndex((t) => t.id === id)
        if (index !== -1) {
          this.templates[index].name = newName
          this.templates[index].updatedAt = new Date().toISOString()
          this.saveTemplatesList()
        }

        return { success: true }
      } catch (error) {
        console.error('重命名模板失败:', error)
        throw new Error('重命名模板失败')
      }
    },

    /**
     * 导出模板为 JSON 文件
     */
    exportTemplate(id: string) {
      try {
        const data = localStorage.getItem(`template_${id}`)
        if (!data) {
          throw new Error('模板不存在')
        }

        const template: TemplateData = JSON.parse(data)

        // 创建 Blob 并下载
        const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `${template.name}.json`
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
     */
    async importTemplate(file: File) {
      try {
        // 读取文件
        const text = await file.text()
        const template = JSON.parse(text) as TemplateData

        // 验证模板数据
        if (!template.canvas || !template.name) {
          throw new Error('无效的模板文件')
        }

        // 生成新ID（避免冲突）
        const newId = `template-${Date.now()}`
        template.id = newId
        template.createdAt = new Date().toISOString()
        template.updatedAt = new Date().toISOString()

        // 保存模板
        localStorage.setItem(`template_${newId}`, JSON.stringify(template))

        // 更新列表
        this.templates.push({
          id: newId,
          name: template.name,
          createdAt: template.createdAt,
          updatedAt: template.updatedAt,
        })
        this.saveTemplatesList()

        return { success: true, id: newId }
      } catch (error) {
        console.error('导入模板失败:', error)
        throw new Error('导入模板失败，请检查文件格式')
      }
    },
  },
})
