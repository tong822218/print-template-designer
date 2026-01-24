import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { mockFields, mockDataset } from '@core/mock/dataSource'

export interface DataField {
  name: string
  type: 'text' | 'image' | 'barcode' | 'qrcode'
  displayName: string
  defaultValue?: string
}

export const useDataSourceStore = defineStore('dataSource', () => {
  // 定义的字段列表
  const fields = ref<DataField[]>(mockFields)

  // 模拟数据源（多行数据）
  const mockData = ref<Record<string, any>[]>(mockDataset)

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
