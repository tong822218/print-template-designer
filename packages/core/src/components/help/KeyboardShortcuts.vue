<script setup lang="ts">
/**
 * 快捷键帮助对话框组件
 * 显示所有可用的键盘快捷键
 */
import { ref } from 'vue'

/**
 * 对话框显示状态
 */
const isVisible = ref(false)

/**
 * 快捷键列表
 */
interface Shortcut {
  key: string
  description: string
  category: string
}

const shortcuts: Shortcut[] = [
  {
    key: 'Ctrl/Cmd + C',
    description: '复制选中的元素',
    category: '编辑操作',
  },
  {
    key: 'Ctrl/Cmd + V',
    description: '粘贴元素',
    category: '编辑操作',
  },
  {
    key: 'Ctrl/Cmd + X',
    description: '剪切选中的元素',
    category: '编辑操作',
  },
  {
    key: 'Ctrl/Cmd + Z',
    description: '撤销上一步操作',
    category: '编辑操作',
  },
  {
    key: 'Ctrl/Cmd + Shift + Z',
    description: '重做操作',
    category: '编辑操作',
  },
  {
    key: 'Ctrl/Cmd + Y',
    description: '重做操作',
    category: '编辑操作',
  },
  {
    key: 'Delete / Backspace',
    description: '删除选中的元素',
    category: '编辑操作',
  },
  {
    key: 'Ctrl/Cmd + Plus (+)',
    description: '放大画布',
    category: '视图操作',
  },
  {
    key: 'Ctrl/Cmd + Minus (-)',
    description: '缩小画布',
    category: '视图操作',
  },
  {
    key: 'Ctrl/Cmd + 0',
    description: '重置缩放为 100%',
    category: '视图操作',
  },
  {
    key: 'Ctrl/Cmd + 滚轮',
    description: '缩放画布',
    category: '视图操作',
  },
  {
    key: 'Shift + 点击',
    description: '多选元素',
    category: '选择操作',
  },
  {
    key: '鼠标拖拽',
    description: '框选多个元素',
    category: '选择操作',
  },
  {
    key: '鼠标拖拽元素',
    description: '移动元素',
    category: '元素操作',
  },
  {
    key: '拖拽调整手柄',
    description: '调整元素大小',
    category: '元素操作',
  },
  {
    key: '拖拽旋转手柄',
    description: '旋转元素',
    category: '元素操作',
  },
  {
    key: '双击文本元素',
    description: '编辑文本内容',
    category: '元素操作',
  },
]

/**
 * 按分类分组快捷键
 */
const categorizedShortcuts = computed(() => {
  const categories = Array.from(new Set(shortcuts.map(s => s.category)))
  return categories.map(category => ({
    category,
    items: shortcuts.filter(s => s.category === category),
  }))
})

/**
 * 显示对话框
 */
const show = () => {
  isVisible.value = true
}

/**
 * 隐藏对话框
 */
const hide = () => {
  isVisible.value = false
}

// 暴露方法给父组件
defineExpose({
  show,
  hide,
})
</script>

<template>
  <Teleport to="body">
    <div
v-if="isVisible" class="dialog-overlay"
@click.self="hide"
>
      <div class="dialog-content">
        <div class="dialog-header">
          <h2>键盘快捷键</h2>
          <button
class="close-btn" @click="hide"
title="关闭"
>
            <svg
viewBox="0 0 24 24" fill="none"
stroke="currentColor" stroke-width="2"
>
              <line
x1="18" y1="6" x2="6" y2="18" />
              <line
x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div class="dialog-body">
          <div
v-for="group in categorizedShortcuts" :key="group.category"
class="shortcut-group"
>
            <h3 class="group-title">
              {{ group.category }}
            </h3>
            <div class="shortcut-list">
              <div
v-for="item in group.items" :key="item.key"
class="shortcut-item"
>
                <kbd class="shortcut-key">{{ item.key }}</kbd>
                <span class="shortcut-description">{{ item.description }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="dialog-footer">
          <button
class="dialog-btn" @click="hide">关闭</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script lang="ts">
import { computed } from 'vue'

export default {
  name: 'KeyboardShortcuts',
}
</script>

<style scoped lang="scss">
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog-content {
  background-color: $bg-primary;
  border-radius: $border-radius-md;
  box-shadow: $shadow-lg;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $spacing-md $spacing-lg;
  border-bottom: 1px solid $border-color;

  h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    color: $text-primary;
  }

  .close-btn {
    background: none;
    border: none;
    color: $text-secondary;
    cursor: pointer;
    padding: $spacing-xs;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: $border-radius-sm;
    transition: all 0.15s ease;

    svg {
      width: 20px;
      height: 20px;
    }

    &:hover {
      background-color: $bg-secondary;
      color: $text-primary;
    }
  }
}

.dialog-body {
  flex: 1;
  overflow-y: auto;
  padding: $spacing-lg;
}

.shortcut-group {
  margin-bottom: $spacing-lg;

  &:last-child {
    margin-bottom: 0;
  }
}

.group-title {
  font-size: 14px;
  font-weight: 600;
  color: $text-primary;
  margin: 0 0 $spacing-sm 0;
  padding-bottom: $spacing-xs;
  border-bottom: 1px solid $border-color;
}

.shortcut-list {
  display: flex;
  flex-direction: column;
  gap: $spacing-sm;
}

.shortcut-item {
  display: flex;
  align-items: center;
  gap: $spacing-md;
  padding: $spacing-xs 0;
}

.shortcut-key {
  display: inline-block;
  padding: $spacing-xs $spacing-sm;
  background-color: $bg-secondary;
  border: 1px solid $border-color;
  border-radius: $border-radius-sm;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  font-weight: 500;
  color: $text-primary;
  white-space: nowrap;
  min-width: 120px;
  text-align: center;
}

.shortcut-description {
  font-size: 13px;
  color: $text-secondary;
  flex: 1;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  padding: $spacing-md $spacing-lg;
  border-top: 1px solid $border-color;
}

.dialog-btn {
  padding: $spacing-xs $spacing-md;
  border: 1px solid $border-color;
  border-radius: $border-radius-sm;
  background-color: transparent;
  font-size: 13px;
  font-weight: 500;
  color: $text-primary;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background-color: $bg-secondary;
  }
}
</style>
