<script setup lang="ts">
/**
 * DraggablePanel 使用示例
 *
 * 本示例展示如何将现有的面板组件包装成可拖拽、可折叠的面板
 */

import { ref } from 'vue'
import DraggablePanel from './DraggablePanel.vue'

// 示例 1: 元素库面板（左侧）
const elementLibraryCollapsed = ref(false)
const handleElementLibraryCollapse = (collapsed: boolean) => {
  elementLibraryCollapsed.value = collapsed
  console.log('元素库面板折叠状态:', collapsed)
}

// 示例 2: 属性面板（右侧）
const propertiesPanelPosition = ref({ x: window.innerWidth - 320, y: 10 })
const handlePropertiesPositionChange = (position: { x: number; y: number }) => {
  propertiesPanelPosition.value = position
  // 可以保存到 localStorage
}

// 示例 3: 图层面板
const layersCollapsed = ref(false)
</script>

<template>
  <div class="example-container">
    <!-- 示例 1: 元素库面板 -->
    <DraggablePanel
      title="元素库"
      :default-x="10"
      :default-y="10"
      :default-width="260"
      :default-height="500"
      :initially-collapsed="false"
      @collapse-change="handleElementLibraryCollapse"
    >
      <!-- 自定义图标插槽 -->
      <template #icon>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6z" stroke-width="2"/>
          <path d="M12 8v8M8 12h8" stroke-width="2"/>
        </svg>
      </template>

      <!-- 自定义内容 -->
      <div class="panel-section">
        <h3>基础元素</h3>
        <div class="element-grid">
          <div class="element-item">文本</div>
          <div class="element-item">图片</div>
          <div class="element-item">矩形</div>
          <div class="element-item">圆形</div>
        </div>
      </div>

      <div class="panel-section">
        <h3>高级元素</h3>
        <div class="element-grid">
          <div class="element-item">表格</div>
          <div class="element-item">条形码</div>
          <div class="element-item">二维码</div>
          <div class="element-item">直线</div>
        </div>
      </div>
    </DraggablePanel>

    <!-- 示例 2: 属性面板（右侧，使用自定义位置） -->
    <DraggablePanel
      title="属性面板"
      :default-x="propertiesPanelPosition.x"
      :default-y="propertiesPanelPosition.y"
      :default-width="280"
      :default-height="600"
      @position-change="handlePropertiesPositionChange"
    >
      <template #icon>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <circle cx="12" cy="12" r="3" stroke-width="2"/>
          <path d="M12 1v6m0 6v6M1 12h6m6 0h6" stroke-width="2"/>
        </svg>
      </template>

      <div class="properties-content">
        <div class="property-group">
          <label>宽度</label>
          <input type="number" value="100" />
        </div>
        <div class="property-group">
          <label>高度</label>
          <input type="number" value="100" />
        </div>
        <div class="property-group">
          <label>X 坐标</label>
          <input type="number" value="10" />
        </div>
        <div class="property-group">
          <label>Y 坐标</label>
          <input type="number" value="10" />
        </div>
      </div>
    </DraggablePanel>

    <!-- 示例 3: 图层面板 -->
    <DraggablePanel
      title="图层"
      :default-x="10"
      :default-y="530"
      :default-width="260"
      :default-height="300"
      :initially-collapsed="false"
      @collapse-change="(val) => layersCollapsed = val"
    >
      <template #icon>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <polygon points="12 2 2 7 12 12 22 7 12 2" stroke-width="2"/>
          <polyline points="2 17 12 22 22 17" stroke-width="2"/>
          <polyline points="2 12 12 17 22 12" stroke-width="2"/>
        </svg>
      </template>

      <div class="layers-list">
        <div class="layer-item active">矩形 1</div>
        <div class="layer-item">文本元素</div>
        <div class="layer-item">背景图片</div>
      </div>
    </DraggablePanel>

    <!-- 示例 4: 不可拖拽、不可折叠的面板 -->
    <DraggablePanel
      title="信息面板"
      :default-x="300"
      :default-y="10"
      :default-width="300"
      :default-height="150"
      :draggable="false"
      :collapsible="false"
    >
      <div class="info-content">
        <p>这是一个不可拖拽、不可折叠的面板示例。</p>
        <p>适用于固定位置的信息展示。</p>
      </div>
    </DraggablePanel>
  </div>
</template>

<style scoped lang="scss">
.example-container {
  width: 100%;
  height: 100vh;
  background: $bg-tertiary;
  position: relative;
  overflow: hidden;
}

.panel-section {
  margin-bottom: $spacing-lg;

  h3 {
    font-size: $font-size-sm;
    font-weight: 500;
    color: $text-primary;
    margin-bottom: $spacing-sm;
  }
}

.element-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: $spacing-sm;
}

.element-item {
  padding: $spacing-md;
  background: $bg-secondary;
  border: 1px solid $border-color;
  border-radius: $radius-sm;
  text-align: center;
  font-size: $font-size-sm;
  color: $text-primary;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: $bg-hover;
    border-color: $primary-color;
    color: $primary-color;
  }
}

.properties-content {
  .property-group {
    margin-bottom: $spacing-md;

    label {
      display: block;
      font-size: $font-size-sm;
      color: $text-secondary;
      margin-bottom: $spacing-xs;
    }

    input {
      width: 100%;
      padding: $spacing-xs $spacing-sm;
      border: 1px solid $border-color;
      border-radius: $radius-sm;
      font-size: $font-size-sm;
      color: $text-primary;
      background: $bg-primary;

      &:focus {
        outline: none;
        border-color: $primary-color;
      }
    }
  }
}

.layers-list {
  .layer-item {
    padding: $spacing-sm $spacing-md;
    margin-bottom: $spacing-xs;
    background: $bg-secondary;
    border: 1px solid $border-color;
    border-radius: $radius-sm;
    font-size: $font-size-sm;
    color: $text-primary;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: $bg-hover;
    }

    &.active {
      background: $primary-color;
      border-color: $primary-color;
      color: white;
    }
  }
}

.info-content {
  p {
    font-size: $font-size-sm;
    color: $text-secondary;
    margin-bottom: $spacing-sm;
    line-height: 1.6;
  }
}
</style>
