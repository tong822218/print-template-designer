<script setup lang="ts">
/**
 * 设计器主视图
 * 包含工具栏、画布、属性面板等组件
 */
import TopToolbar from '@/components/toolbar/TopToolbar.vue'
import ElementPanel from '@/components/toolbar/ElementPanel.vue'
import CanvasPanel from '@/components/designer/CanvasPanel.vue'
import PropertiesPanel from '@/components/properties/PropertiesPanel.vue'
import LayerPanel from '@/components/properties/LayerPanel.vue'
</script>

<template>
  <div class="designer-container">
    <!-- 顶部工具栏 -->
    <div class="designer-header">
      <TopToolbar />
    </div>

    <!-- 主体内容 -->
    <div class="designer-main">
      <!-- 浮动面板（元素库、属性、图层） -->
      <ElementPanel />
      <PropertiesPanel />
      <LayerPanel />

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
