<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Designer } from '@print-designer/core'
import { fetchTemplateFields, fetchPreviewData } from '@/api/mock'
import type { DataField, DesignerConfig } from '@print-designer/core'

const fields = ref<DataField[]>([])
const dataset = ref<Record<string, any>[]>([])
const loading = ref(true)

// 辅助类型
type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

// 自定义配置
const config = ref<DeepPartial<DesignerConfig>>({
  elementPanel: {
    title: '工具箱',
    layout: 'grid',
    gridColumns: 3, // 测试 3 列布局
  },
  toolbar: {
    buttons: ['save', 'preview', 'clear', 'my-custom-btn'],
    customButtons: [
      {
        id: 'my-custom-btn',
        type: 'button',
        title: '自定义按钮',
        icon: 'star',
        action: () => alert('点击了自定义按钮！')
      }
    ]
  }
})

onMounted(async () => {
  try {
    loading.value = true
    const [fieldsData, previewData] = await Promise.all([
      fetchTemplateFields(),
      fetchPreviewData()
    ])
    
    fields.value = fieldsData
    dataset.value = previewData
  } catch (error) {
    console.error('Failed to load data:', error)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="playground-container">
    <div v-if="loading" class="loading-state">
      加载数据中...
    </div>
    <router-view 
      v-else
      :fields="fields" 
      :data="dataset"
      :config="config"
    />
  </div>
</template>

<style>
body {
  margin: 0;
  padding: 0;
}
.playground-container {
  width: 100vw;
  height: 100vh;
}
.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 16px;
  color: #666;
}
</style>
