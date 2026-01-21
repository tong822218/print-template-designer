# API 接口架构说明

## 概述

项目已经集成了 axios 和 mock 接口，实现了前后端分离的架构。当前使用 mock 数据模拟后端接口，后续可以轻松切换到真实后端。

## 技术栈

- **请求库**: axios 1.13.2
- **Mock**: vite-plugin-mock 3.0.2 + mockjs 1.1.0
- **类型**: TypeScript 5.6+

## 目录结构

```
src/
├── api/                    # API 接口
│   └── template.ts         # 模板管理接口
├── utils/                  # 工具函数
│   └── request.ts          # axios 封装
├── types/                  # 类型定义
│   └── api.ts              # API 相关类型
└── stores/                 # 状态管理
    └── templates.ts        # 模板 Store（使用 API）
mock/                       # Mock 数据
    └── template.ts         # 模板 Mock 接口
```

## API 接口使用

### 1. 请求封装 (`src/utils/request.ts`)

统一的 axios 实例，包含请求/响应拦截器：

```typescript
import { http } from '@/utils/request'

// GET 请求
const data = await http.get<ResponseType>('/api/path')

// POST 请求
const result = await http.post<ResultType>('/api/path', { data })

// PUT 请求
const updated = await http.put<UpdatedType>('/api/path/:id', { data })

// DELETE 请求
await http.delete('/api/path/:id')
```

### 2. 模板管理 API (`src/api/template.ts`)

已封装好的模板管理接口：

```typescript
import * as templateApi from '@/api/template'

// 获取模板列表
const list = await templateApi.getTemplateList({
  page: 1,
  pageSize: 10,
  keyword: '搜索词'
})

// 获取模板详情
const template = await templateApi.getTemplateDetail('template_id')

// 保存模板
const newTemplate = await templateApi.saveTemplate({
  name: '模板名称',
  description: '模板描述',
  data: {
    width: 794,
    height: 1123,
    backgroundColor: '#ffffff',
    elements: []
  }
})

// 更新模板
const updated = await templateApi.updateTemplate({
  id: 'template_id',
  name: '新名称',
  description: '新描述'
})

// 删除模板
await templateApi.deleteTemplate('template_id')

// 复制模板
const copied = await templateApi.copyTemplate('template_id')
```

### 3. Store 中使用 API (`src/stores/templates.ts`)

模板 Store 已经重构为使用 API 接口：

```typescript
import { useTemplatesStore } from '@/stores/templates'

const templatesStore = useTemplatesStore()

// 获取模板列表
await templatesStore.fetchTemplatesList({
  page: 1,
  pageSize: 10
})

// 保存当前画布为模板
const { success, id } = await templatesStore.saveTemplate(
  '模板名称',
  '模板描述'
)

// 加载模板到画布
await templatesStore.loadTemplate('template_id')

// 更新模板
await templatesStore.updateTemplate(
  'template_id',
  '新名称',
  '新描述'
)

// 删除模板
await templatesStore.deleteTemplate('template_id')

// 复制模板
const { id: newId } = await templatesStore.copyTemplate('template_id')

// 导出模板
await templatesStore.exportTemplate('template_id')

// 导入模板
await templatesStore.importTemplate(file)
```

## Mock 接口

### Mock 文件位置

`mock/template.ts` - 模板管理 Mock 接口

### Mock 数据特点

- 自动生成 20 个模拟模板
- 支持分页查询
- 支持关键词搜索
- 随机生成画布尺寸、背景颜色
- 每个请求独立，修改不影响其他请求

### Mock 接口列表

1. **GET /api/templates** - 获取模板列表
   - 支持分页参数：`page`, `pageSize`
   - 支持搜索参数：`keyword`

2. **GET /api/templates/:id** - 获取模板详情

3. **POST /api/templates** - 保存新模板

4. **PUT /api/templates/:id** - 更新模板

5. **DELETE /api/templates/:id** - 删除模板

6. **POST /api/templates/:id/copy** - 复制模板

## 切换到真实后端

### 步骤 1: 配置环境变量

创建 `.env.development` 和 `.env.production`：

```env
# .env.development
VITE_API_BASE_URL=http://localhost:3000/api

# .env.production
VITE_API_BASE_URL=https://your-api.com/api
```

### 步骤 2: 更新请求配置

修改 `src/utils/request.ts`：

```typescript
const service: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json;charset=UTF-8',
  },
})
```

### 步骤 3: 添加认证

在请求拦截器中添加 token：

```typescript
service.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  }
)
```

### 步骤 4: 禁用 Mock

修改 `vite.config.ts`：

```typescript
viteMockServe({
  mockPath: 'mock',
  enable: import.meta.env.DEV, // 仅开发环境启用
})
```

### 步骤 5: 移除或更新 Mock

可以保留 Mock 作为本地开发使用，或者完全删除 `mock` 目录。

## API 类型定义

所有 API 相关类型定义在 `src/types/api.ts`：

```typescript
// 模板数据接口
interface TemplateData {
  width: number
  height: number
  backgroundColor: string
  elements: unknown[]
}

// 模板接口
interface Template {
  id: string
  name: string
  description?: string
  thumbnail?: string
  data: TemplateData
  createdAt: string
  updatedAt: string
}

// 查询参数
interface TemplateListQuery {
  page?: number
  pageSize?: number
  keyword?: string
}

// 请求/响应类型
interface SaveTemplateRequest { ... }
interface UpdateTemplateRequest { ... }
interface TemplateListResponse { ... }
```

## 错误处理

### 统一错误响应格式

```typescript
{
  code: number,
  message: string,
  data: T
}
```

### 错误处理示例

```typescript
try {
  await templatesStore.fetchTemplatesList()
} catch (error) {
  console.error('获取模板列表失败:', error)
  // 显示错误提示
  alert('获取模板列表失败，请稍后重试')
}
```

## 注意事项

1. **类型安全**：所有 API 接口都有完整的 TypeScript 类型定义
2. **错误处理**：所有 API 调用都应该使用 try-catch 包裹
3. **异步操作**：Store 中的所有 API 方法都是异步的，需要使用 await
4. **数据转换**：Mock 返回的数据可能与真实后端略有差异，切换时注意数据格式
5. **认证**：当前未实现认证，后续可以在请求拦截器中添加

## 后续优化建议

1. **添加请求重试机制**
2. **实现请求缓存**
3. **添加请求取消功能**
4. **优化错误提示**
5. **添加请求日志**
6. **实现文件上传/下载进度**
