import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface DataField {
  name: string
  type: 'text' | 'image' | 'barcode' | 'qrcode'
  displayName: string
  defaultValue?: string
}

export const useDataSourceStore = defineStore('dataSource', () => {
  // 定义的字段列表
  const fields = ref<DataField[]>([
    { name: 'username', displayName: '用户姓名', type: 'text', defaultValue: '张三' },
    { name: 'orderId', displayName: '订单编号', type: 'text', defaultValue: 'ORD-20231001' },
    { name: 'productName', displayName: '商品名称', type: 'text', defaultValue: '高性能机械键盘' },
    { name: 'price', displayName: '价格', type: 'text', defaultValue: '¥ 299.00' },
    { name: 'createTime', displayName: '创建时间', type: 'text', defaultValue: '2023-10-01 12:00:00' },
    { name: 'avatar', displayName: '用户头像', type: 'image', defaultValue: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix' },
    { name: 'qrContent', displayName: '二维码内容', type: 'qrcode', defaultValue: 'https://example.com' }
  ])

  // 模拟数据源（多行数据）
  const mockData = ref<Record<string, any>[]>([
    {
      username: '张三',
      orderId: 'ORD-20231001',
      productName: '高性能机械键盘',
      price: '¥ 299.00',
      createTime: '2023-10-01 12:00:00',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
      qrContent: 'https://example.com/order/1'
    },
    {
      username: '李四',
      orderId: 'ORD-20231002',
      productName: '无线鼠标',
      price: '¥ 159.00',
      createTime: '2023-10-02 14:30:00',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
      qrContent: 'https://example.com/order/2'
    }
  ])

  // 当前预览的数据行索引
  const currentDataIndex = ref(0)

  // 当前行数据
  const currentRow = computed(() => mockData.value[currentDataIndex.value] || {})

  // 是否开启预览模式
  const isPreviewMode = ref(false)

  // 切换预览模式
  const togglePreviewMode = () => {
    isPreviewMode.value = !isPreviewMode.value
  }

  // 切换下一条数据
  const nextRow = () => {
    if (currentDataIndex.value < mockData.value.length - 1) {
      currentDataIndex.value++
    } else {
      currentDataIndex.value = 0
    }
  }

  // 切换上一条数据
  const prevRow = () => {
    if (currentDataIndex.value > 0) {
      currentDataIndex.value--
    } else {
      currentDataIndex.value = mockData.value.length - 1
    }
  }

  // 添加新字段
  const addField = (field: DataField) => {
    if (!fields.value.find(f => f.name === field.name)) {
      fields.value.push(field)
      // 为所有模拟数据添加默认值
      mockData.value.forEach(row => {
        row[field.name] = field.defaultValue || ''
      })
    }
  }

  return {
    fields,
    mockData,
    currentDataIndex,
    currentRow,
    isPreviewMode,
    togglePreviewMode,
    nextRow,
    prevRow,
    addField
  }
})
