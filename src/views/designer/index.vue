<script setup lang="ts">
/**
 * 设计器主视图
 * 包含工具栏、画布、属性面板等组件
 */
import { ref } from 'vue'
import TopToolbar from '@/components/toolbar/TopToolbar.vue'
import ElementPanel from '@/components/toolbar/ElementPanel.vue'
import CanvasPanel from '@/components/designer/CanvasPanel.vue'
import PropertiesPanel from '@/components/properties/PropertiesPanel.vue'
import LayerPanel from '@/components/properties/LayerPanel.vue'

/**
 * 右侧面板当前激活的标签
 */
type RightPanelTab = 'properties' | 'layers'
const activeTab = ref<RightPanelTab>('properties')
</script>

<template>
  <div class="designer-container">
    <!-- 顶部工具栏 -->
    <div class="designer-header">
      <TopToolbar />
    </div>

    <!-- 主体内容 -->
    <div class="designer-main">
      <!-- 左侧元素面板 -->
      <div class="designer-sidebar">
        <ElementPanel />
      </div>

      <!-- 中间画布区域 -->
      <div class="designer-canvas">
        <CanvasPanel />
      </div>

      <!-- 右侧属性面板和图层面板 -->
      <div class="designer-properties">
        <!-- 标签切换 -->
        <div class="panel-tabs">
          <button
            class="tab-btn"
            :class="{ 'is-active': activeTab === 'properties' }"
            @click="activeTab = 'properties'"
          >
            属性
          </button>
          <button
            class="tab-btn"
            :class="{ 'is-active': activeTab === 'layers' }"
            @click="activeTab = 'layers'"
          >
            图层
          </button>
        </div>

        <!-- 属性面板 -->
        <PropertiesPanel v-show="activeTab === 'properties'" />

        <!-- 图层面板 -->
        <LayerPanel v-show="activeTab === 'layers'" />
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
  height: $header-height;
  background-color: $bg-primary;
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
  display: flex;
  overflow: hidden;
}

.designer-sidebar {
  width: $sidebar-width;
  background-color: $bg-primary;
  border-right: 1px solid $border-color;
}

.designer-canvas {
  flex: 1;
  background-color: $bg-tertiary;
  overflow: hidden;
}

.designer-properties {
  width: $properties-panel-width;
  background-color: $bg-primary;
  border-left: 1px solid $border-color;
  display: flex;
  flex-direction: column;
}

.panel-tabs {
  display: flex;
  border-bottom: 1px solid $border-color;

  .tab-btn {
    flex: 1;
    padding: $spacing-sm;
    background-color: transparent;
    border: none;
    border-bottom: 2px solid transparent;
    cursor: pointer;
    font-size: 13px;
    font-weight: 500;
    color: $text-secondary;
    transition: all 0.15s ease;

    &:hover {
      color: $text-primary;
      background-color: $bg-secondary;
    }

    &.is-active {
      color: $primary-color;
      border-bottom-color: $primary-color;
    }
  }
}
</style>
