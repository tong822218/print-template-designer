<script setup lang="ts">
/**
 * 数据源面板组件
 * 显示可拖拽的字段列表
 */
import { ref, h } from 'vue'
import { ElementType } from '@core/types'
import DraggablePanel from '@core/components/designer/DraggablePanel.vue'
import { useConfig } from '@core/composables/useConfig'
import { useDataSourceStore, type DataField } from '@core/stores/dataSource'

// 获取配置
const { dataPanelConfig } = useConfig()
const dataSourceStore = useDataSourceStore()

/**
 * 内部 DraggablePanel 引用
 */
const draggablePanelRef = ref<InstanceType<typeof DraggablePanel>>()

/**
 * 字段类型图标映射
 */
const FieldIcon = () =>
  h(
    'svg',
    {
      width: '24',
      height: '24',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
    },
    [
      h('path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }),
      h('polyline', { points: '14 2 14 8 20 8' }),
      h('line', { x1: '16', y1: '13', x2: '8', y2: '13' }),
      h('line', { x1: '16', y1: '17', x2: '8', y2: '17' }),
      h('polyline', { points: '10 9 9 9 8 9' }),
    ]
  )

/**
 * 开始拖拽字段
 */
const handleDragStart = (event: DragEvent, field: DataField) => {
  if (event.dataTransfer) {
    // 根据字段类型决定创建什么元素
    let elementType = ElementType.TEXT
    let content = `{{${field.name}}}`
    
    if (field.type === 'image') {
      elementType = ElementType.IMAGE
      // 对于图片，我们可能需要一个占位符或者默认值，这里暂传 content
      content = field.defaultValue || ''
    } else if (field.type === 'barcode') {
      elementType = ElementType.BARCODE
    } else if (field.type === 'qrcode') {
      elementType = ElementType.QR_CODE
    }

    console.log('DragStart:', { elementType, content, field })

    event.dataTransfer.setData('elementType', elementType)
    event.dataTransfer.setData('text/plain', content)
    event.dataTransfer.effectAllowed = 'copy'
  }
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
    title="数据源"
    :default-width="dataPanelConfig.defaultWidth"
    :default-height="dataPanelConfig.defaultHeight"
    :position="dataPanelConfig.position"
    :min-width="dataPanelConfig.minWidth"
    :min-height="dataPanelConfig.minHeight"
    :initially-collapsed="dataPanelConfig.initiallyCollapsed"
    :initially-visible="dataPanelConfig.initiallyVisible"
  >
    <template #icon>
      <svg class="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <ellipse cx="12" cy="5" rx="9" ry="3" stroke-width="2" />
        <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" stroke-width="2" />
        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" stroke-width="2" />
      </svg>
    </template>

    <div class="field-list">
      <div
        v-for="field in dataSourceStore.fields"
        :key="field.name"
        class="field-item"
        draggable="true"
        @dragstart="handleDragStart($event, field)"
      >
        <div class="field-icon">
          <FieldIcon />
        </div>
        <div class="field-info">
          <div class="field-label">
            {{ field.displayName }}
          </div>
          <div class="field-name">
            {{ field.name }}
          </div>
        </div>
        <div class="field-type">
          {{ field.type }}
        </div>
      </div>
    </div>
  </DraggablePanel>
</template>

<style scoped lang="scss">
.field-list {
  display: flex;
  flex-direction: column;
  gap: $spacing-sm;
}

.field-item {
  display: flex;
  align-items: center;
  padding: $spacing-sm $spacing-md;
  background-color: $bg-primary;
  border: 1px solid $border-color;
  border-radius: $border-radius-md;
  cursor: grab;
  transition: all 0.15s ease;

  &:hover {
    border-color: $primary-color;
    background-color: rgba($primary-color, 0.05);
    box-shadow: 0 2px 8px rgba($primary-color, 0.15);
  }

  &:active {
    cursor: grabbing;
    transform: scale(0.98);
  }
}

.field-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: $bg-secondary;
  border-radius: $border-radius-sm;
  margin-right: $spacing-md;
  color: $text-secondary;
  flex-shrink: 0;

  svg {
    width: 18px;
    height: 18px;
  }
}

.field-info {
  flex: 1;
  min-width: 0;
}

.field-label {
  font-size: 14px;
  font-weight: 500;
  color: $text-primary;
  margin-bottom: 2px;
}

.field-name {
  font-size: 12px;
  color: $text-secondary;
  font-family: monospace;
}

.field-type {
  font-size: 11px;
  color: $text-tertiary;
  background-color: $bg-secondary;
  padding: 2px 6px;
  border-radius: 4px;
  text-transform: uppercase;
}
</style>
