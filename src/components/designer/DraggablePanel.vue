<script setup lang="ts">
/**
 * 可拖拽面板组件
 * 支持拖拽移动、折叠展开等功能
 *
 * @example
 * <DraggablePanel title="元素库" :position="{ left: 10, top: 10 }">
 *   <div class="custom-content">自定义内容</div>
 * </DraggablePanel>
 */
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'

/**
 * 面板位置配置
 */
interface PanelPosition {
  left?: number
  top?: number
  right?: number
  bottom?: number
}

interface Props {
  /** 面板标题 */
  title?: string
  /** 默认宽度（px） */
  defaultWidth?: number
  /** 默认高度（px） */
  defaultHeight?: number
  /** 初始位置 */
  position?: PanelPosition
  /** 初始是否折叠 */
  initiallyCollapsed?: boolean
  /** 初始是否显示 */
  initiallyVisible?: boolean
  /** 是否可折叠 */
  collapsible?: boolean
  /** 是否可拖拽 */
  draggable?: boolean
  /** 最小宽度 */
  minWidth?: number
  /** 最小高度 */
  minHeight?: number
}

const props = withDefaults(defineProps<Props>(), {
  title: '面板',
  defaultWidth: 300,
  defaultHeight: 400,
  position: () => ({ left: 0, top: 0 }),
  initiallyCollapsed: false,
  initiallyVisible: true,
  collapsible: true,
  draggable: true,
  minWidth: 200,
  minHeight: 100,
})

const emit = defineEmits<{
  /** 折叠状态变化 */
  collapseChange: [collapsed: boolean]
  /** 位置变化 */
  positionChange: [position: { x: number; y: number }]
  /** 可见性变化 */
  visibleChange: [visible: boolean]
}>()

/**
 * 是否折叠
 */
const isCollapsed = ref(props.initiallyCollapsed)

/**
 * 是否可见
 */
const isVisible = ref(props.initiallyVisible)

/**
 * 面板引用
 */
const panelRef = ref<HTMLElement>()

/**
 * 从 position 配置计算初始 left/top 值
 */
const calculateInitialPosition = () => {
  const pos = props.position
  let x = 0
  let y = 0

  // 优先使用 left/top，如果没有则根据 right/bottom 计算
  if (pos.left !== undefined) {
    x = pos.left
  } else if (pos.right !== undefined) {
    x = window.innerWidth - props.defaultWidth - pos.right
  }

  if (pos.top !== undefined) {
    y = pos.top
  } else if (pos.bottom !== undefined) {
    y = window.innerHeight - (isCollapsed.value ? 40 : props.defaultHeight) - pos.bottom
  }

  return { x, y }
}

/**
 * 当前位置（使用 left/top 定位）
 */
const currentPosition = ref(calculateInitialPosition())

/**
 * 当前使用的定位方式（left 或 right）
 */
const positioningMode = ref<'left' | 'right'>(
  props.position.left !== undefined ? 'left' : 'right'
)

/**
 * 拖拽状态
 */
const dragState = ref({
  isDragging: false,
  startX: 0,
  startY: 0,
  initialX: 0,
  initialY: 0,
})

/**
 * 监听 position 的变化
 * 仅在非拖拽状态下更新位置，避免拖拽过程中被覆盖
 */
watch(
  () => props.position,
  (newPosition) => {
    // 只在非拖拽状态下更新位置
    if (!dragState.value.isDragging) {
      currentPosition.value = calculateInitialPosition()
      positioningMode.value = newPosition.left !== undefined ? 'left' : 'right'
    }
  },
  { deep: true }
)

/**
 * 切换折叠状态
 */
const toggleCollapse = () => {
  if (!props.collapsible) return
  isCollapsed.value = !isCollapsed.value
}

/**
 * 关闭面板
 */
const closePanel = () => {
  isVisible.value = false
}

/**
 * 显示面板
 */
const showPanel = () => {
  isVisible.value = true
}

/**
 * 处理标题栏鼠标按下（开始拖拽）
 */
const handleMouseDown = (event: MouseEvent) => {
  if (!props.draggable) return
  // 只响应左键
  if (event.button !== 0) return

  const panel = panelRef.value
  if (!panel) return

  dragState.value = {
    isDragging: true,
    startX: event.clientX,
    startY: event.clientY,
    initialX: currentPosition.value.x,
    initialY: currentPosition.value.y,
  }

  // 添加拖拽样式
  panel.style.cursor = 'grabbing'
  panel.style.userSelect = 'none'
}

/**
 * 处理鼠标移动
 */
const handleMouseMove = (event: MouseEvent) => {
  if (!dragState.value.isDragging) return

  event.preventDefault()

  // 计算新位置
  const newX = dragState.value.initialX + (event.clientX - dragState.value.startX)
  const newY = dragState.value.initialY + (event.clientY - dragState.value.startY)

  // 限制在视口内
  const maxX = window.innerWidth - props.defaultWidth
  const maxY = window.innerHeight - (isCollapsed.value ? 40 : props.defaultHeight)

  currentPosition.value = {
    x: Math.max(0, Math.min(newX, maxX)),
    y: Math.max(0, Math.min(newY, maxY)),
  }
}

/**
 * 处理鼠标抬起
 */
const handleMouseUp = () => {
  if (!dragState.value.isDragging) return

  const panel = panelRef.value
  if (panel) {
    panel.style.cursor = ''
    panel.style.userSelect = ''
  }

  dragState.value.isDragging = false
}

/**
 * 面板样式
 */
const panelStyle = computed(() => {
  return {
    left: `${currentPosition.value.x}px`,
    top: `${currentPosition.value.y}px`,
    width: `${props.defaultWidth}px`,
    height: isCollapsed.value ? '40px' : `${props.defaultHeight}px`,
    minWidth: `${props.minWidth}px`,
    display: isVisible.value ? 'block' : 'none',
  }
})

/**
 * 标题栏样式
 */
const headerStyle = computed(() => ({
  cursor: props.draggable ? 'grab' : 'default',
}))

/**
 * 监听折叠状态变化
 */
watch(isCollapsed, (newVal) => {
  emit('collapseChange', newVal)
})

/**
 * 监听可见性变化
 */
watch(isVisible, (newVal) => {
  emit('visibleChange', newVal)
})

/**
 * 监听位置变化
 */
watch(currentPosition, (newVal) => {
  emit('positionChange', newVal)
})

/**
 * 注册全局事件监听
 */
onMounted(() => {
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('mouseup', handleMouseUp)
})

/**
 * 获取面板可见性状态
 */
const getVisibility = () => isVisible.value

/**
 * 暴露方法供父组件调用
 */
defineExpose({
  showPanel,
  closePanel,
  getVisibility,
})

/**
 * 移除全局事件监听
 */
onBeforeUnmount(() => {
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('mouseup', handleMouseUp)
})
</script>

<template>
  <div
    ref="panelRef"
    class="draggable-panel"
    :class="{ collapsed: isCollapsed, dragging: dragState.isDragging }"
    :style="panelStyle"
  >
    <!-- 标题栏 -->
    <div
      class="panel-header"
      :style="headerStyle"
      @mousedown="handleMouseDown"
    >
      <div class="header-left">
        <slot name="icon">
          <svg class="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <rect x="3" y="3" width="18" height="18" rx="2" stroke-width="2"/>
          </svg>
        </slot>
        <span class="header-title">{{ title }}</span>
      </div>

      <div class="header-right">
        <!-- 关闭按钮 -->
        <button
          class="header-button"
          title="关闭"
          @click.stop="closePanel"
        >
          <svg
            class="close-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <line x1="18" y1="6" x2="6" y2="18" stroke-width="2"/>
            <line x1="6" y1="6" x2="18" y2="18" stroke-width="2"/>
          </svg>
        </button>

        <!-- 折叠按钮 -->
        <button
          v-if="collapsible"
          class="header-button"
          :title="isCollapsed ? '展开' : '折叠'"
          @click.stop="toggleCollapse"
        >
          <svg
            class="collapse-icon"
            :class="{ collapsed: isCollapsed }"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <polyline points="6 9 12 15 18 9" stroke-width="2"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- 面板内容 -->
    <div class="panel-content">
      <slot></slot>
    </div>
  </div>
</template>

<style scoped lang="scss">
.draggable-panel {
  position: absolute;
  background: $bg-primary;
  border: 1px solid $border-color;
  border-radius: $border-radius-md;
  box-shadow: $shadow-lg;
  overflow: hidden;
  transition: height 0.3s ease, width 0.3s ease, box-shadow 0.2s ease;
  z-index: 100;

  &.dragging {
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    opacity: 0.95;
  }
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 40px;
  padding: 0 $spacing-md;
  background: $bg-secondary;
  border-bottom: 1px solid $border-color;
  user-select: none;
  transition: background 0.2s ease;

  &:hover {
    background: darken($bg-secondary, 2%);
  }
}

.header-left {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  flex: 1;
  overflow: hidden;

  // 使用 :deep() 让样式作用于 slot 内容
  :deep(.header-icon) {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
    color: $text-secondary;
  }
}

.header-title {
  font-size: 14px;
  font-weight: 500;
  color: $text-primary;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.header-right {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
  flex-shrink: 0;
}

.header-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: $border-radius-sm;
  color: $text-secondary;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: $bg-tertiary;
    color: $text-primary;
  }

  &:active {
    transform: scale(0.95);
  }
}

.close-icon {
  width: 16px;
  height: 16px;
}

.collapse-icon {
  width: 16px;
  height: 16px;
  transition: transform 0.3s ease;

  &.collapsed {
    transform: rotate(-90deg);
  }
}

.panel-content {
  height: calc(100% - 40px);
  overflow: auto;
  padding: $spacing-md;
  transition: opacity 0.25s ease 0.05s;
  opacity: 1;

  // 折叠状态
  .draggable-panel.collapsed & {
    height: 0;
    padding-top: 0;
    padding-bottom: 0;
    opacity: 0;
    overflow: hidden;
    transition: opacity 0.2s ease;
  }

  // 自定义滚动条样式
  &::-webkit-scrollbar {
    width: 6px;
    height: 6px;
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
