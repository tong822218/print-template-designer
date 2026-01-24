<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Designer } from '@print-designer/core'
import type { DataField, DesignerConfig } from '@print-designer/core'
import { useRouter } from 'vue-router'

// 定义 props 以接收 App.vue 传递的数据
const props = defineProps<{
  fields?: DataField[]
  data?: Record<string, any>[]
  config?: any
}>()

const router = useRouter()

// 包装配置，注入导航逻辑
const wrappedConfig = {
  ...props.config,
  toolbar: {
    ...props.config?.toolbar,
    // 覆盖默认按钮行为
    onPreview: () => router.push('/preview'),
    onTemplates: () => router.push('/templates')
  }
}

// 监听设计器事件
const handlePreview = () => {
  router.push('/preview')
}

const handleTemplates = () => {
  router.push('/templates')
}
</script>

<template>
  <Designer 
    :fields="props.fields" 
    :data="props.data"
    :config="wrappedConfig"
    @preview="handlePreview"
    @templates="handleTemplates"
  />
</template>