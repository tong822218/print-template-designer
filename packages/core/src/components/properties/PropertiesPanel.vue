<script setup lang="ts">
/**
 * 属性面板组件（重构版）
 * 使用策略模式 + 工厂模式实现
 */
import { computed, markRaw, ref } from 'vue'
import { useCanvasStore } from '@core/stores/canvas'
import { ElementType, type Element } from '@core/types'
import DraggablePanel from '@core/components/designer/DraggablePanel.vue'
import PositionEditor from './editors/common/PositionEditor.vue'
import TextPropertyEditor from './editors/TextPropertyEditor.vue'
import ImagePropertyEditor from './editors/ImagePropertyEditor.vue'
import ShapePropertyEditor from './editors/ShapePropertyEditor.vue'
import TablePropertyEditor from './editors/TablePropertyEditor.vue'
import LinePropertyEditor from './editors/LinePropertyEditor.vue'
import BarcodePropertyEditor from './editors/BarcodePropertyEditor.vue'
import QrCodePropertyEditor from './editors/QrCodePropertyEditor.vue'
import AdvancedStyleEditor from './editors/AdvancedStyleEditor.vue'
import { useConfig } from '@core/composables/useConfig'

const canvasStore = useCanvasStore()

// 获取配置
const { propertiesPanelConfig } = useConfig()

/**
 * 内部 DraggablePanel 引用
 */
const draggablePanelRef = ref<InstanceType<typeof DraggablePanel>>()

/**
 * 当前选中的元素
 */
const selectedElement = computed(() => {
  if (canvasStore.canvas.selectedElementIds.length === 0) return null
  // 多选时不显示单个元素的属性
  if (canvasStore.canvas.selectedElementIds.length > 1) return null
  return canvasStore.canvas.elements.find(el => el.id === canvasStore.canvas.selectedElementIds[0])
})

/**
 * 是否为多选状态
 */
const isMultiSelection = computed(() => {
  return canvasStore.canvas.selectedElementIds.length > 1
})

/**
 * 属性编辑器映射配置
 * 使用 markRaw 避免组件被 Vue 响应式化，提升性能
 */
interface EditorConfig {
  component: any
  priority: number
}

const editorConfigs: Record<ElementType, EditorConfig[]> = {
  [ElementType.TEXT]: [
    { component: markRaw(PositionEditor), priority: 100 },
    { component: markRaw(TextPropertyEditor), priority: 90 },
    { component: markRaw(AdvancedStyleEditor), priority: 80 },
  ],
  [ElementType.IMAGE]: [
    { component: markRaw(PositionEditor), priority: 100 },
    { component: markRaw(ImagePropertyEditor), priority: 90 },
    { component: markRaw(AdvancedStyleEditor), priority: 80 },
  ],
  [ElementType.RECTANGLE]: [
    { component: markRaw(PositionEditor), priority: 100 },
    { component: markRaw(ShapePropertyEditor), priority: 90 },
    { component: markRaw(AdvancedStyleEditor), priority: 80 },
  ],
  [ElementType.CIRCLE]: [
    { component: markRaw(PositionEditor), priority: 100 },
    { component: markRaw(ShapePropertyEditor), priority: 90 },
    { component: markRaw(AdvancedStyleEditor), priority: 80 },
  ],
  [ElementType.TABLE]: [
    { component: markRaw(PositionEditor), priority: 100 },
    { component: markRaw(TablePropertyEditor), priority: 90 },
    // 表格不支持透明度设置
  ],
  [ElementType.LINE]: [
    { component: markRaw(PositionEditor), priority: 100 },
    { component: markRaw(LinePropertyEditor), priority: 90 },
    { component: markRaw(AdvancedStyleEditor), priority: 80 },
  ],
  [ElementType.BARCODE]: [
    { component: markRaw(PositionEditor), priority: 100 },
    { component: markRaw(BarcodePropertyEditor), priority: 90 },
    { component: markRaw(AdvancedStyleEditor), priority: 80 },
  ],
  [ElementType.QR_CODE]: [
    { component: markRaw(PositionEditor), priority: 100 },
    { component: markRaw(QrCodePropertyEditor), priority: 90 },
    { component: markRaw(AdvancedStyleEditor), priority: 80 },
  ],
}

/**
 * 获取当前元素的编辑器列表
 */
const editorComponents = computed(() => {
  if (!selectedElement.value) return []
  const configs = editorConfigs[selectedElement.value.type]
  if (!configs) return []

  // 按优先级排序
  return [...configs].sort((a, b) => b.priority - a.priority).map(config => config.component)
})

/**
 * 更新元素属性
 */
const updateProp = (key: string, value: unknown) => {
  if (!selectedElement.value) return
  canvasStore.updateElement(selectedElement.value.id, { [key]: value } as Partial<Element>)
}

/**
 * 暴露方法供父组件调用
 */
defineExpose({
  showPanel: () => draggablePanelRef.value?.showPanel(),
  closePanel: () => draggablePanelRef.value?.closePanel(),
  getVisibility: () => draggablePanelRef.value?.getVisibility() ?? true,
})
</script>

<template>
  <DraggablePanel
    ref="draggablePanelRef"
    title="属性"
    :default-width="propertiesPanelConfig.defaultWidth"
    :default-height="propertiesPanelConfig.defaultHeight"
    :position="propertiesPanelConfig.position"
    :min-width="propertiesPanelConfig.minWidth"
    :min-height="propertiesPanelConfig.minHeight"
    :initially-collapsed="propertiesPanelConfig.initiallyCollapsed"
    :initially-visible="propertiesPanelConfig.initiallyVisible"
  >
    <template #icon>
      <svg class="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <circle cx="12" cy="12" r="3" stroke-width="2" />
        <path d="M12 1v6m0 6v6M1 12h6m6 0h6" stroke-width="2" />
      </svg>
    </template>

    <div v-if="!selectedElement" class="panel-empty">
      <svg
        width="48"
        height="48"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
      >
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <polyline points="21 15 16 10 5 21" />
      </svg>
      <p v-if="isMultiSelection">
        已选中 {{ canvasStore.canvas.selectedElementIds.length }} 个元素
      </p>
      <p v-else>请选择一个元素</p>
    </div>

    <div v-else class="panel-content">
      <!-- 动态渲染所有适用的属性编辑器 -->
      <component
        :is="EditorComponent"
        v-for="EditorComponent in editorComponents"
        :key="EditorComponent.__name || EditorComponent.name"
        :element="selectedElement"
        :on-update="updateProp"
      />
    </div>
  </DraggablePanel>
</template>

<style scoped lang="scss">
.panel-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: $text-secondary;
  gap: $spacing-md;
  min-height: 200px;

  p {
    margin: 0;
    font-size: 14px;
  }
}

.panel-content {
  padding: $spacing-md;
  padding-bottom: $spacing-xl; // 增加底部内边距，确保最后一个属性完全可见

  // 自定义滚动条
  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: $border-color;
    border-radius: 3px;

    &:hover {
      background: $border-color-hover;
    }
  }
}
</style>
