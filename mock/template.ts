/**
 * 模板管理 Mock 接口
 */
import { MockMethod } from 'vite-plugin-mock'
import Mock from 'mockjs'

const { Random } = Mock

// 模板数据类型
interface Template {
  id: string
  name: string
  description: string
  thumbnail: string
  data: {
    width: number
    height: number
    backgroundColor: string
    elements: unknown[]
  }
  createdAt: string
  updatedAt: string
}

// 生成模拟模板数据
const generateTemplates = (count: number = 20): Template[] => {
  const templates: Template[] = []
  for (let i = 1; i <= count; i++) {
    const widths = [794, 1123, 559, 816, 709] as const
    const heights = [1123, 794, 1587, 1056, 1001] as const
    const width = widths[Math.floor(Math.random() * widths.length)]
    const height = heights[Math.floor(Math.random() * heights.length)]

    templates.push({
      id: `template_${i}`,
      name: `模板 ${i}`,
      description: Random.csentence(10, 30),
      thumbnail: Random.image('200x150', Random.color(), '#FFF', `模板${i}`),
      data: {
        width,
        height,
        backgroundColor: Random.color(),
        elements: [],
      },
      createdAt: Random.datetime('yyyy-MM-dd HH:mm:ss'),
      updatedAt: Random.datetime('yyyy-MM-dd HH:mm:ss'),
    })
  }
  return templates
}

// 初始化模板数据
let templates: Template[] = generateTemplates(20)

export default [
  /**
   * 获取模板列表
   */
  {
    url: '/api/templates',
    method: 'get',
    response: ({ query }: any) => {
      const { page = 1, pageSize = 10, keyword = '' } = query

      let filteredTemplates = templates

      // 关键词搜索
      if (keyword) {
        filteredTemplates = templates.filter(
          (t: any) => t.name.includes(keyword) || t.description?.includes(keyword)
        )
      }

      const total = filteredTemplates.length
      const start = (page - 1) * pageSize
      const end = start + parseInt(pageSize)
      const list = filteredTemplates.slice(start, end)

      return {
        code: 200,
        message: 'success',
        data: {
          list,
          total,
          page: parseInt(page),
          pageSize: parseInt(pageSize),
        },
      }
    },
  },

  /**
   * 获取模板详情
   */
  {
    url: '/api/templates/:id',
    method: 'get',
    response: ({ url }: any) => {
      const id = url.match(/\/api\/templates\/(.+)/)?.[1]
      const template = templates.find((t: any) => t.id === id)

      if (!template) {
        return {
          code: 404,
          message: '模板不存在',
          data: null,
        }
      }

      return {
        code: 200,
        message: 'success',
        data: template,
      }
    },
  },

  /**
   * 保存模板
   */
  {
    url: '/api/templates',
    method: 'post',
    response: ({ body }: any) => {
      const newTemplate = {
        ...body,
        id: `template_${Date.now()}`,
        thumbnail: Random.image('200x150', Random.color(), '#FFF', body.name),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      templates.unshift(newTemplate)

      return {
        code: 200,
        message: '保存成功',
        data: newTemplate,
      }
    },
  },

  /**
   * 更新模板
   */
  {
    url: '/api/templates/:id',
    method: 'put',
    response: ({ url, body }: any) => {
      const id = url.match(/\/api\/templates\/(.+)/)?.[1]
      const index = templates.findIndex((t: any) => t.id === id)

      if (index === -1) {
        return {
          code: 404,
          message: '模板不存在',
          data: null,
        }
      }

      const updatedTemplate = {
        ...templates[index],
        ...body,
        id,
        updatedAt: new Date().toISOString(),
      }

      templates[index] = updatedTemplate

      return {
        code: 200,
        message: '更新成功',
        data: updatedTemplate,
      }
    },
  },

  /**
   * 删除模板
   */
  {
    url: '/api/templates/:id',
    method: 'delete',
    response: ({ url }: any) => {
      const id = url.match(/\/api\/templates\/(.+)/)?.[1]
      const index = templates.findIndex((t: any) => t.id === id)

      if (index === -1) {
        return {
          code: 404,
          message: '模板不存在',
          data: null,
        }
      }

      templates.splice(index, 1)

      return {
        code: 200,
        message: '删除成功',
        data: null,
      }
    },
  },

  /**
   * 复制模板
   */
  {
    url: '/api/templates/:id/copy',
    method: 'post',
    response: ({ url }: any) => {
      const id = url.match(/\/api\/templates\/(.+)\/copy/)?.[1]
      const template = templates.find((t: any) => t.id === id)

      if (!template) {
        return {
          code: 404,
          message: '模板不存在',
          data: null,
        }
      }

      const newTemplate = {
        ...JSON.parse(JSON.stringify(template)),
        id: `template_${Date.now()}`,
        name: `${template.name} - 副本`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      templates.unshift(newTemplate)

      return {
        code: 200,
        message: '复制成功',
        data: newTemplate,
      }
    },
  },
] as MockMethod[]
