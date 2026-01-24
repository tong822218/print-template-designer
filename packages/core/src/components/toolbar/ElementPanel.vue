<script setup lang="ts">
import { ref, h, computed, type CSSProperties } from 'vue'
import { ElementType } from '@core/types'
import type { ElementItem } from '@core/types/config'
import DraggablePanel from '@core/components/designer/DraggablePanel.vue'
import { useConfig } from '@core/composables/useConfig'

// 获取配置
const { elementPanelConfig } = useConfig()

// 动态样式
const listStyle = computed<CSSProperties>(() => {
  if (elementPanelConfig.value.layout === 'list') {
    return {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px'
    }
  }
  return {
    display: 'grid',
    gridTemplateColumns: `repeat(${elementPanelConfig.value.gridColumns}, 1fr)`,
    gap: '8px'
  }
})

const itemStyle = computed<CSSProperties>(() => {
  return {
    height: `${elementPanelConfig.value.itemHeight}px`
  }
})

/**
 * 内部 DraggablePanel 引用
 */
const draggablePanelRef = ref<InstanceType<typeof DraggablePanel>>()

// 图标组件
const TextIcon = () =>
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
    [h('path', { d: 'M4 7V4h16v3' }), h('path', { d: 'M9 20h6' }), h('path', { d: 'M12 4v16' })]
  )

const ImageIcon = () =>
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
      h('rect', { x: '3', y: '3', width: '18', height: '18', rx: '2', ry: '2' }),
      h('circle', { cx: '8.5', cy: '8.5', r: '1.5' }),
      h('polyline', { points: '21 15 16 10 5 21' }),
    ]
  )

const TableIcon = () =>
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
      h('path', {
        d: 'M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4m-12 0V3m0 6v18m0-18h10m-10 18H5a2 2 0 0 1-2-2v-4m18 4v-4M3 13v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
      }),
      h('line', { x1: '9', y1: '9', x2: '9', y2: '21' }),
    ]
  )

const RectangleIcon = () =>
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
    [h('rect', { x: '3', y: '3', width: '18', height: '18', rx: '2', ry: '2' })]
  )

const CircleIcon = () =>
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
    [h('circle', { cx: '12', cy: '12', r: '10' })]
  )

const LineIcon = () =>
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
    [h('line', { x1: '5', y1: '12', x2: '19', y2: '12' })]
  )

const BarcodeIcon = () =>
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
    [h('path', { d: 'M3 5v14h18V5H3zm2 2h2v10H5V7zm4 0h2v10H9V7zm4 0h2v10h-2V7zm4 0h2v10h-2V7z' })]
  )

const QrCodeIcon = () =>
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
      h('rect', { x: '3', y: '3', width: '7', height: '7' }),
      h('rect', { x: '14', y: '3', width: '7', height: '7' }),
      h('rect', { x: '14', y: '14', width: '7', height: '7' }),
      h('rect', { x: '3', y: '14', width: '7', height: '7' }),
      h('rect', { x: '7', y: '7', width: '2', height: '2' }),
      h('rect', { x: '11', y: '7', width: '2', height: '2' }),
      h('rect', { x: '7', y: '11', width: '2', height: '2' }),
    ]
  )

// 默认元素列表
const defaultElements: ElementItem[] = [
  {
    type: ElementType.TEXT,
    title: '文本',
    icon: TextIcon,
    description: '添加文本内容，支持字体、颜色、大小等样式设置',
  },
  {
    type: ElementType.IMAGE,
    title: '图片',
    icon: ImageIcon,
    description: '添加图片，支持本地上传和网络图片',
  },
  {
    type: ElementType.TABLE,
    title: '表格',
    icon: TableIcon,
    description: '添加表格，支持行列自定义',
  },
  {
    type: ElementType.RECTANGLE,
    title: '矩形',
    icon: RectangleIcon,
    description: '添加矩形形状',
  },
  {
    type: ElementType.CIRCLE,
    title: '圆形',
    icon: CircleIcon,
    description: '添加圆形形状',
  },
  {
    type: ElementType.LINE,
    title: '直线',
    icon: LineIcon,
    description: '添加直线，支持拖拽端点调整',
  },
  {
    type: ElementType.BARCODE,
    title: '条形码',
    icon: BarcodeIcon,
    description: '添加条形码，支持多种格式',
  },
  {
    type: ElementType.QR_CODE,
    title: '二维码',
    icon: QrCodeIcon,
    description: '添加二维码，支持自定义内容',
  },
]

// 可用的元素列表：优先使用配置中的 items，否则使用默认列表
const elements = computed(() => elementPanelConfig.value.items || defaultElements)

/**
 * 开始拖拽元素
 */
const handleDragStart = (event: DragEvent, type: string) => {
  if (event.dataTransfer) {
    event.dataTransfer.setData('elementType', type)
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
    :title="elementPanelConfig.title"
    :default-width="260"
    :default-height="600"
    :position="{ left: 20, top: 80 }"
    :min-width="200"
    :min-height="300"
    :initially-collapsed="false"
    :initially-visible="elementPanelConfig.visible"
    :style="elementPanelConfig.style"
  >
    <template #icon>
      <svg class="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <rect x="3" y="3" width="18" height="18" rx="2" stroke-width="2" />
        <path d="M12 8v8M8 12h8" stroke-width="2" />
      </svg>
    </template>

    <div class="element-list" :style="listStyle">
      <div
        v-for="element in elements"
        :key="element.type"
        class="element-item"
        :style="itemStyle"
        draggable="true"
        @dragstart="handleDragStart($event, element.type)"
      >
        <div class="element-icon">
          <component :is="element.icon" />
        </div>
        <div class="element-info">
          <div class="element-label">
            {{ element.title }}
          </div>
        </div>
      </div>
    </div>
  </DraggablePanel>
</template>

<style scoped lang="scss">
.element-list {
  // 样式由 computed listStyle 控制
}

.element-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: $spacing-md $spacing-sm;
  background-color: $bg-primary;
  border: 1px solid $border-color;
  border-radius: $border-radius-md;
  cursor: grab;
  transition: all 0.15s ease;
  // height 由 computed itemStyle 控制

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

.element-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(
    135deg,
    rgba($primary-color, 0.1) 0%,
    rgba($primary-color, 0.05) 100%
  );
  border-radius: $border-radius-md;
  margin-bottom: $spacing-sm;
  color: $primary-color;
  flex-shrink: 0;

  svg {
    width: 20px;
    height: 20px;
  }
}

.element-info {
  width: 100%;
  text-align: center;
}

.element-label {
  font-size: 13px;
  font-weight: 500;
  color: $text-primary;
}
</style>
