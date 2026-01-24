<script setup lang="ts">
/**
 * 右键菜单组件
 * 提供元素的常用操作
 */
import { computed } from 'vue'
import type { Element } from '@core/types'

interface Props {
  visible: boolean
  x: number
  y: number
  element?: Element | null
  selectedCount: number
  hasClipboard: boolean
}

interface Emits {
  (e: 'close'): void
  (e: 'copy'): void
  (e: 'paste'): void
  (e: 'delete'): void
  (e: 'bring-to-front'): void
  (e: 'bring-forward'): void
  (e: 'send-backward'): void
  (e: 'send-to-back'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

/**
 * 菜单样式
 */
const menuStyle = computed(() => ({
  left: `${props.x}px`,
  top: `${props.y}px`,
}))

/**
 * 菜单项配置
 */
const menuItems = computed(() => {
  const hasElement = props.element !== null && props.element !== undefined

  return [
    {
      label: '复制',
      icon: 'M8 17.929H6c-1.105 0-2-.912-2-2.036V5.036C4 3.91 4.895 3 6 3h8c1.105 0 2 .911 2 2.036v1.866m-6 .17h8c1.105 0 2 .91 2 2.035v10.857C20 21.09 19.105 22 18 22h-8c-1.105 0-2-.911-2-2.036V9.107c0-1.124.895-2.036 2-2.036z',
      action: 'copy',
      disabled: !hasElement,
      shortcut: 'Ctrl+C',
    },
    {
      label: '粘贴',
      icon: 'M19 20H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1m2 13a2 2 0 0 1-2-2V7m2 13a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z',
      action: 'paste',
      disabled: !props.hasClipboard,
      shortcut: 'Ctrl+V',
    },
    {
      label: '删除',
      icon: 'M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',
      action: 'delete',
      disabled: !hasElement,
      shortcut: 'Delete',
      danger: true,
    },
    { type: 'divider' },
    {
      label: '置顶',
      icon: 'M5 11l7-7 7 7M5 19l7-7 7 7',
      action: 'bring-to-front',
      disabled: !hasElement,
    },
    {
      label: '上移一层',
      icon: 'M5 15l7-7 7 7',
      action: 'bring-forward',
      disabled: !hasElement,
    },
    {
      label: '下移一层',
      icon: 'M19 9l-7 7-7-7',
      action: 'send-backward',
      disabled: !hasElement,
    },
    {
      label: '置底',
      icon: 'M19 13l-7 7-7-7M19 5l-7 7-7-7',
      action: 'send-to-back',
      disabled: !hasElement,
    },
  ]
})

/**
 * 处理菜单项点击
 */
const handleItemClick = (action: string) => {
  switch (action) {
    case 'copy':
      emit('copy')
      break
    case 'paste':
      emit('paste')
      break
    case 'delete':
      emit('delete')
      break
    case 'bring-to-front':
      emit('bring-to-front')
      break
    case 'bring-forward':
      emit('bring-forward')
      break
    case 'send-backward':
      emit('send-backward')
      break
    case 'send-to-back':
      emit('send-to-back')
      break
  }
  emit('close')
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="visible"
      class="context-menu-overlay"
      @click="emit('close')"
    >
      <div
        class="context-menu"
        :style="menuStyle"
        @click.stop
      >
        <div
          v-for="(item, index) in menuItems"
          :key="index"
          class="menu-item"
          :class="{
            'menu-item-disabled': item.disabled,
            'menu-item-danger': item.danger,
            'menu-divider': item.type === 'divider',
          }"
          @click="!item.disabled && item.type !== 'divider' && item.action && handleItemClick(item.action)"
        >
          <template v-if="item.type !== 'divider'">
            <svg class="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path :d="item.icon" />
            </svg>
            <span class="menu-label">{{ item.label }}</span>
            <span v-if="item.shortcut" class="menu-shortcut">{{ item.shortcut }}</span>
          </template>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped lang="scss">
.context-menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10000;
  pointer-events: auto;
}

.context-menu {
  position: absolute;
  min-width: 200px;
  background-color: $bg-primary;
  border: 1px solid $border-color;
  border-radius: $border-radius-md;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  padding: 4px;
  z-index: 10001;
  animation: menuFadeIn 0.15s ease-out;
}

@keyframes menuFadeIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.menu-item {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  padding: 8px 12px;
  border-radius: $border-radius-sm;
  cursor: pointer;
  transition: all 0.15s ease;
  color: $text-primary;
  font-size: 13px;

  &:not(.menu-item-disabled):not(.menu-divider):hover {
    background-color: rgba($primary-color, 0.08);
    color: $primary-color;
  }

  &.menu-item-disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  &.menu-item-danger:not(.menu-item-disabled):hover {
    background-color: rgba(239, 68, 68, 0.1);
    color: #ef4444;
  }

  &.menu-divider {
    height: 1px;
    background-color: $border-color;
    margin: 4px 0;
    padding: 0;
    pointer-events: none;
  }
}

.menu-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.menu-label {
  flex: 1;
  font-weight: 500;
}

.menu-shortcut {
  font-size: 11px;
  color: $text-tertiary;
  margin-left: auto;
}
</style>
