<script setup lang="ts">
/**
 * 设计器主视图
 * 包含工具栏、画布、属性面板等组件
 */
import { ref, watch } from 'vue'
import { useDataSourceStore, type DataField } from '@core/stores/dataSource'
import { useConfig } from '@core/composables/useConfig'
import type { DesignerConfig } from '@core/types/config'
import TopToolbar from '@core/components/toolbar/TopToolbar.vue'
import ElementPanel from '@core/components/toolbar/ElementPanel.vue'
import DataPanel from '@core/components/toolbar/DataPanel.vue'
import CanvasPanel from '@core/components/designer/CanvasPanel.vue'
import PropertiesPanel from '@core/components/properties/PropertiesPanel.vue'
import LayerPanel from '@core/components/properties/LayerPanel.vue'

/**
 * 外部注入的 Props
 */
interface Props {
  fields?: DataField[]
  data?: Record<string, any>[]
  config?: DeepPartial<DesignerConfig>
}

// 辅助类型
type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

const props = withDefaults(defineProps<Props>(), {
  fields: () => [],
  data: () => [],
  config: () => ({}),
})
const emit = defineEmits<{
  (e: 'preview'): void
  (e: 'templates'): void
}>()

const dataSourceStore = useDataSourceStore()
const { setConfig } = useConfig()

/**
 * 初始化或更新数据
 */
watch(
  () => props.fields,
  newFields => {
    dataSourceStore.setFields(newFields)
  },
  { immediate: true }
)

watch(
  () => props.data,
  newData => {
    dataSourceStore.setData(newData)
  },
  { immediate: true }
)

watch(
  () => props.config,
  newConfig => {
    if (newConfig) {
      setConfig(newConfig)
    }
  },
  { immediate: true }
)

/**
 * 暴露方法供外部调用
 */
defineExpose({
  setFields: dataSourceStore.setFields,
  setData: dataSourceStore.setData,
})

/**
 * 面板引用
 * 用于 TopToolbar 控制面板的显示/隐藏
 */
const elementPanelRef = ref<InstanceType<typeof ElementPanel>>()
const dataPanelRef = ref<InstanceType<typeof DataPanel>>()
const propertiesPanelRef = ref<InstanceType<typeof PropertiesPanel>>()
const layerPanelRef = ref<InstanceType<typeof LayerPanel>>()

/**
 * 面板引用对象
 * 传递给 TopToolbar 用于控制面板
 */
const panelRefs = {
  get elementPanel() {
    return elementPanelRef.value
  },
  get dataPanel() {
    return dataPanelRef.value
  },
  get propertiesPanel() {
    return propertiesPanelRef.value
  },
  get layerPanel() {
    return layerPanelRef.value
  },
}

const handlePreview = () => {
  emit('preview')
}

const handleTemplates = () => {
  emit('templates')
}
</script>

<template>
  <div class="designer-container">
    <!-- 顶部工具栏 -->
    <div class="designer-header">
      <slot name="toolbar-start" />
      <TopToolbar :panel-refs="panelRefs" @preview="handlePreview" @templates="handleTemplates" />
      <slot name="toolbar-end" />
    </div>

    <!-- 主体内容 -->
    <div class="designer-main">
      <!-- 浮动面板（元素库、属性、图层） -->
      <slot name="element-panel">
        <ElementPanel ref="elementPanelRef" />
      </slot>
      <DataPanel ref="dataPanelRef" />
      <PropertiesPanel ref="propertiesPanelRef" />
      <LayerPanel ref="layerPanelRef" />

      <!-- 画布区域 -->
      <div class="designer-canvas">
        <CanvasPanel />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.designer-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background-color: $bg-secondary;
}

.designer-header {
  // 两行工具栏高度：主行($header-height) + 副行(40px)
  height: calc($header-height + 40px);
  // background-color: $bg-primary;
  border-bottom: 1px solid $border-color;
  display: flex;
  align-items: center;
  padding: 0 $spacing-md;

  h1 {
    font-size: 18px;
    font-weight: 600;
    color: $text-primary;
    margin: 0;
  }
}

.designer-main {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.designer-canvas {
  width: 100%;
  height: 100%;
  background-color: $bg-tertiary;
  overflow: hidden;
}
</style>
