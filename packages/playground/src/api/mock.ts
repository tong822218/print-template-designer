import type { DataField } from '@print-designer/core'

export const mockFields: DataField[] = [
  { name: 'username', displayName: '用户姓名', type: 'text', defaultValue: '张三' },
  { name: 'orderId', displayName: '订单编号', type: 'text', defaultValue: 'ORD-20231001' },
  { name: 'productName', displayName: '商品名称', type: 'text', defaultValue: '高性能机械键盘' },
  { name: 'price', displayName: '价格', type: 'text', defaultValue: '¥ 299.00' },
  { name: 'createTime', displayName: '创建时间', type: 'text', defaultValue: '2023-10-01 12:00:00' },
  { name: 'avatar', displayName: '用户头像', type: 'image', defaultValue: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix' },
  { name: 'qrContent', displayName: '二维码内容', type: 'qrcode', defaultValue: 'https://example.com' }
]

export const mockDataset: Record<string, any>[] = [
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
  },
  {
    username: '王五',
    orderId: 'ORD-20231003',
    productName: '4K显示器',
    price: '¥ 1999.00',
    createTime: '2023-10-03 09:15:00',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob',
    qrContent: 'https://example.com/order/3'
  }
]

export const fetchTemplateFields = (): Promise<DataField[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockFields)
    }, 500)
  })
}

export const fetchPreviewData = (): Promise<Record<string, any>[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockDataset)
    }, 800)
  })
}
