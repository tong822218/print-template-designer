<script setup lang="ts">
/**
 * 图层管理面板
 * 管理元素的显示/隐藏、锁定、层级顺序
 */
import { computed, ref } from 'vue'
import { useCanvasStore } from '@core/stores/canvas'
import { ElementType, type Element } from '@core/types'
import DraggablePanel from '@core/components/designer/DraggablePanel.vue'
import { useConfig } from '@core/composables/useConfig'
import SvgIcon from '@core/components/common/SvgIcon.vue'

const canvasStore = useCanvasStore()

// 获取配置
const { layerPanelConfig } = useConfig()

/**
 * 内部 DraggablePanel 引用
 */
const draggablePanelRef = ref<InstanceType<typeof DraggablePanel>>()

/**
 * 所有元素（按zIndex排序）
 */
const elements = computed(() => {
  return [...canvasStore.canvas.elements].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
})

/**
 * 选中的元素ID
 */
const selectedElementIds = computed(() => canvasStore.canvas.selectedElementIds)

/**
 * 切换元素的可见性
 */
const toggleVisibility = (elementId: string, visible: boolean) => {
  canvasStore.updateElement(elementId, { visible: !visible })
}

/**
 * 切换元素的锁定状态
 */
const toggleLock = (elementId: string, locked: boolean) => {
  canvasStore.updateElement(elementId, { locked: !locked })
}

/**
 * 选择元素
 */
const selectElement = (elementId: string, event: MouseEvent) => {
  event.stopPropagation()
  canvasStore.setSelectedElements([elementId])
}

/**
 * 上移图层
 */
const moveLayerUp = (index: number) => {
  if (index <= 0) return
  const sortedElements = elements.value
  const currentElement = sortedElements[index]
  const aboveElement = sortedElements[index - 1]

  // 交换zIndex
  const currentZIndex = currentElement.zIndex || 0
  const aboveZIndex = aboveElement.zIndex || 0

  canvasStore.updateElement(currentElement.id, { zIndex: aboveZIndex })
  canvasStore.updateElement(aboveElement.id, { zIndex: currentZIndex })
}

/**
 * 下移图层
 */
const moveLayerDown = (index: number) => {
  if (index >= elements.value.length - 1) return
  const sortedElements = elements.value
  const currentElement = sortedElements[index]
  const belowElement = sortedElements[index + 1]

  // 交换zIndex
  const currentZIndex = currentElement.zIndex || 0
  const belowZIndex = belowElement.zIndex || 0

  canvasStore.updateElement(currentElement.id, { zIndex: belowZIndex })
  canvasStore.updateElement(belowElement.id, { zIndex: currentZIndex })
}

/**
 * 获取元素名称
 */
const getElementName = (element: Element): string => {
  const typeNames: Record<ElementType, string> = {
    [ElementType.TEXT]: '文本',
    [ElementType.IMAGE]: '图片',
    [ElementType.TABLE]: '表格',
    [ElementType.RECTANGLE]: '矩形',
    [ElementType.CIRCLE]: '圆形',
    [ElementType.LINE]: '直线',
    [ElementType.BARCODE]: '条形码',
    [ElementType.QR_CODE]: '二维码',
  }

  const typeName = typeNames[element.type] || '未知类型'
  const id = element.id.split('-')[1]?.slice(-4) || ''
  return `${typeName} ${id}`
}

/**
 * 获取元素图标
 */
const getElementIcon = (type: ElementType): string => {
  const icons: Record<ElementType, string> = {
    [ElementType.TEXT]: 'elementText',
    [ElementType.IMAGE]: 'elementImage',
    [ElementType.TABLE]: 'elementTable',
    [ElementType.RECTANGLE]: 'elementRectangle',
    [ElementType.CIRCLE]: 'elementCircle',
    [ElementType.LINE]: 'elementLine',
    [ElementType.BARCODE]: 'elementBarcode',
    [ElementType.QR_CODE]: 'elementQRCode',
  }

  return icons[type] || 'elementRectangle'
}

/**
 * 判断是否可以上移
 */
const canMoveUp = (index: number) => {
  return index > 0
}

/**
 * 判断是否可以下移
 */
const canMoveDown = (index: number) => {
  return index < elements.value.length - 1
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
    title="图层"
    :default-width="layerPanelConfig.defaultWidth"
    :default-height="layerPanelConfig.defaultHeight"
    :position="layerPanelConfig.position"
    :min-width="layerPanelConfig.minWidth"
    :min-height="layerPanelConfig.minHeight"
    :initially-collapsed="layerPanelConfig.initiallyCollapsed"
    :initially-visible="layerPanelConfig.initiallyVisible"
  >
    <template #icon>
      <SvgIcon name="layers" :size="18" class="header-icon" />
    </template>

    <template #default>
      <div class="layer-header">
        <div class="layer-count">{{ elements.length }} 个图层</div>
      </div>

      <div class="layer-list">
        <div
          v-for="(element, index) in elements"
          :key="element.id"
          class="layer-item"
          :class="{ 'is-selected': selectedElementIds.includes(element.id) }"
          @click="selectElement(element.id, $event)"
        >
          <!-- 元素图标 -->
          <div class="layer-icon">
            <SvgIcon :name="getElementIcon(element.type)" :size="16" />
          </div>

          <!-- 元素名称 -->
          <div class="layer-name">
            {{ getElementName(element) }}
          </div>

          <!-- 操作按钮 -->
          <div class="layer-actions" @click.stop>
            <!-- 上移按钮 -->
            <button
              class="action-btn"
              :disabled="!canMoveUp(index)"
              title="上移图层"
              @click="moveLayerUp(index)"
            >
              <SvgIcon name="chevronUpDouble" :size="14" />
            </button>

            <!-- 下移按钮 -->
            <button
              class="action-btn"
              :disabled="!canMoveDown(index)"
              title="下移图层"
              @click="moveLayerDown(index)"
            >
              <SvgIcon name="chevronDownDouble" :size="14" />
            </button>

            <!-- 可见性切换 -->
            <button
              class="action-btn"
              :class="{ 'is-active': element.visible !== false }"
              title="显示/隐藏"
              @click="toggleVisibility(element.id, element.visible !== false)"
            >
              <SvgIcon :name="element.visible !== false ? 'visible' : 'invisible'" :size="14" />
            </button>

            <!-- 锁定切换 -->
            <button
              class="action-btn"
              :class="{ 'is-active': element.locked }"
              title="锁定/解锁"
              @click="toggleLock(element.id, element.locked || false)"
            >
              <SvgIcon :name="element.locked ? 'locked' : 'unlocked'" :size="14" />
            </button>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-if="elements.length === 0" class="empty-state">
          <SvgIcon name="layers" :size="48" />
          <p>暂无图层</p>
          <p class="empty-hint">从左侧拖拽元素到画布</p>
        </div>
      </div>
    </template>
  </DraggablePanel>
</template>

<style scoped lang="scss">
.layer-header {
  margin-bottom: $spacing-md;
  padding: 0 $spacing-sm;

  .layer-count {
    font-size: 12px;
    color: $text-secondary;
    background-color: $bg-secondary;
    padding: 4px $spacing-sm;
    border-radius: $border-radius-sm;
    text-align: center;
  }
}

.layer-list {
  max-height: calc(100% - 40px);
  overflow-y: auto;
  padding: $spacing-xs;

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

.layer-item {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  padding: $spacing-sm;
  border-radius: $border-radius-sm;
  cursor: pointer;
  transition: all 0.15s ease;
  user-select: none;

  &:hover {
    background-color: $bg-secondary;
  }

  &.is-selected {
    background-color: rgba($primary-color, 0.1);
    border: 1px solid $primary-color;
  }
}

.layer-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $text-secondary;
  flex-shrink: 0;

  svg {
    width: 16px;
    height: 16px;
  }
}

.layer-name {
  flex: 1;
  font-size: 13px;
  color: $text-primary;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.layer-actions {
  display: flex;
  gap: 2px;
  opacity: 0;
  transition: opacity 0.15s ease;

  .layer-item:hover & {
    opacity: 1;
  }
}

.action-btn {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: transparent;
  border: none;
  border-radius: $border-radius-sm;
  cursor: pointer;
  color: $text-secondary;
  transition: all 0.15s ease;

  svg {
    width: 14px;
    height: 14px;
  }

  &:hover:not(:disabled) {
    background-color: $bg-tertiary;
    color: $text-primary;
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  &.is-active {
    color: $primary-color;
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: $spacing-xl;
  color: $text-secondary;
  gap: $spacing-sm;

  svg {
    width: 48px;
    height: 48px;
    opacity: 0.5;
  }

  p {
    margin: 0;
    font-size: 13px;
  }

  .empty-hint {
    font-size: 12px;
    opacity: 0.7;
  }
}
</style>
