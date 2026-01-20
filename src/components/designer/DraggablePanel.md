# DraggablePanel 组件使用文档

## 功能特性

DraggablePanel 是一个通用的可拖拽、可折叠的面板组件，适用于元素库面板、属性面板、图层面板等各种浮动面板。

### 主要功能

✅ **拖拽移动** - 通过标题栏拖拽面板到任意位置
✅ **折叠展开** - 点击折叠按钮收起/展开面板内容
✅ **边界限制** - 自动限制面板在可视窗口内
✅ **自定义内容** - 通过 slot 传入任意自定义内容
✅ **状态持久化** - 可选的面板位置和状态保存
✅ **响应式设计** - 支持自定义宽高和最小尺寸

## Props 参数

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `title` | `string` | `'面板'` | 面板标题 |
| `defaultWidth` | `number` | `300` | 默认宽度（px） |
| `defaultHeight` | `number` | `400` | 默认高度（px） |
| `defaultX` | `number` | `0` | 初始X坐标（px） |
| `defaultY` | `number` | `0` | 初始Y坐标（px） |
| `initiallyCollapsed` | `boolean` | `false` | 初始是否折叠 |
| `collapsible` | `boolean` | `true` | 是否可折叠 |
| `draggable` | `boolean` | `true` | 是否可拖拽 |
| `minWidth` | `number` | `200` | 最小宽度（px） |
| `minHeight` | `number` | `100` | 最小高度（px） |

## Events 事件

| 事件名 | 参数 | 说明 |
|--------|------|------|
| `collapse-change` | `(collapsed: boolean)` | 折叠状态变化时触发 |
| `position-change` | `(position: {x: number, y: number})` | 面板位置变化时触发 |

## Slots 插槽

| 插槽名 | 说明 |
|--------|------|
| `default` | 面板主要内容 |
| `icon` | 标题栏图标（可选） |

## 基础用法

### 1. 最简单的用法

```vue
<script setup>
import DraggablePanel from '@/components/designer/DraggablePanel.vue'
</script>

<template>
  <DraggablePanel title="我的面板">
    <div>面板内容</div>
  </DraggablePanel>
</template>
```

### 2. 自定义尺寸和位置

```vue
<DraggablePanel
  title="元素库"
  :default-x="10"
  :default-y="10"
  :default-width="300"
  :default-height="500"
>
  <div>元素列表...</div>
</DraggablePanel>
```

### 3. 自定义图标

```vue
<DraggablePanel title="属性面板">
  <template #icon>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <circle cx="12" cy="12" r="3" stroke-width="2"/>
      <path d="M12 1v6m0 6v6M1 12h6m6 0h6" stroke-width="2"/>
    </svg>
  </template>

  <div>属性内容...</div>
</DraggablePanel>
```

### 4. 监听状态变化

```vue
<script setup>
import { ref } from 'vue'
import DraggablePanel from '@/components/designer/DraggablePanel.vue'

const isCollapsed = ref(false)
const panelPosition = ref({ x: 0, y: 0 })

const handleCollapseChange = (collapsed) => {
  isCollapsed.value = collapsed
  console.log('面板折叠状态:', collapsed)
}

const handlePositionChange = (position) => {
  panelPosition.value = position
  console.log('面板位置:', position)
  // 可以保存到 localStorage
  localStorage.setItem('panelPosition', JSON.stringify(position))
}
</script>

<template>
  <DraggablePanel
    title="图层面板"
    @collapse-change="handleCollapseChange"
    @position-change="handlePositionChange"
  >
    <div>图层列表...</div>
  </DraggablePanel>
</template>
```

### 5. 固定位置面板（不可拖拽）

```vue
<DraggablePanel
  title="信息面板"
  :draggable="false"
  :collapsible="false"
>
  <div>这是固定位置的面板</div>
</DraggablePanel>
```

### 6. 初始折叠状态

```vue
<DraggablePanel
  title="设置面板"
  :initially-collapsed="true"
>
  <div>设置选项...</div>
</DraggablePanel>
```

## 实际应用示例

### 元素库面板

```vue
<DraggablePanel
  title="元素库"
  :default-x="10"
  :default-y="10"
  :default-width="260"
  :default-height="500"
>
  <template #icon>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <rect x="3" y="3" width="18" height="18" rx="2" stroke-width="2"/>
    </svg>
  </template>

  <div class="element-list">
    <div class="element-item">📝 文本</div>
    <div class="element-item">🖼️ 图片</div>
    <div class="element-item">⬜ 矩形</div>
    <div class="element-item">⭕ 圆形</div>
  </div>
</DraggablePanel>
```

### 属性面板（右侧定位）

```vue
<script setup>
import { ref, onMounted } from 'vue'

const panelX = ref(0)

onMounted(() => {
  // 将面板定位在右侧
  panelX.value = window.innerWidth - 320
})
</script>

<template>
  <DraggablePanel
    title="属性"
    :default-x="panelX"
    :default-y="10"
    :default-width="280"
  >
    <div class="properties">
      <div class="property-item">
        <label>宽度</label>
        <input type="number" value="100" />
      </div>
    </div>
  </DraggablePanel>
</template>
```

### 图层面板

```vue
<DraggablePanel
  title="图层"
  :default-x="10"
  :default-y="530"
  :default-width="260"
  :default-height="300"
>
  <template #icon>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <polygon points="12 2 2 7 12 12 22 7 12 2" stroke-width="2"/>
    </svg>
  </template>

  <div class="layers">
    <div class="layer-item" v-for="i in 5" :key="i">
      图层 {{ i }}
    </div>
  </div>
</DraggablePanel>
```

## 状态持久化

如果需要在页面刷新后保持面板位置和状态，可以使用 localStorage：

```vue
<script setup>
import { ref, onMounted } from 'vue'
import DraggablePanel from '@/components/designer/DraggablePanel.vue'

const DEFAULT_CONFIG = {
  x: 10,
  y: 10,
  width: 300,
  height: 400,
  collapsed: false
}

const panelConfig = ref({ ...DEFAULT_CONFIG })

// 从 localStorage 加载配置
onMounted(() => {
  const saved = localStorage.getItem('elementLibraryPanel')
  if (saved) {
    try {
      panelConfig.value = JSON.parse(saved)
    } catch (e) {
      console.error('Failed to parse panel config:', e)
    }
  }
})

// 保存配置到 localStorage
const handlePositionChange = (position) => {
  panelConfig.value.x = position.x
  panelConfig.value.y = position.y
  saveConfig()
}

const handleCollapseChange = (collapsed) => {
  panelConfig.value.collapsed = collapsed
  saveConfig()
}

const saveConfig = () => {
  localStorage.setItem('elementLibraryPanel', JSON.stringify(panelConfig.value))
}
</script>

<template>
  <DraggablePanel
    title="元素库"
    :default-x="panelConfig.x"
    :default-y="panelConfig.y"
    :default-width="panelConfig.width"
    :default-height="panelConfig.height"
    :initially-collapsed="panelConfig.collapsed"
    @position-change="handlePositionChange"
    @collapse-change="handleCollapseChange"
  >
    <div>面板内容...</div>
  </DraggablePanel>
</template>
```

## 样式自定义

组件使用了项目中的 SCSS 变量，如果你需要自定义样式，可以通过以下方式：

### 1. 全局样式覆盖

```scss
// 在你的全局样式文件中
.draggable-panel {
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);

  .panel-header {
    background: linear-gradient(to bottom, #f5f5f5, #e8e8e8);
  }
}
```

### 2. 使用类名包裹

```vue
<template>
  <div class="my-custom-panel">
    <DraggablePanel title="自定义面板">
      <div>内容...</div>
    </DraggablePanel>
  </div>
</template>

<style scoped lang="scss">
.my-custom-panel {
  :deep(.draggable-panel) {
    border: 2px solid $primary-color;
  }
}
</style>
```

## 注意事项

1. **父容器定位**: 使用 DraggablePanel 的父容器需要有 `position: relative` 或明确的尺寸
2. **z-index 管理**: 面板默认 `z-index: 100`，如果需要调整，请在样式中覆盖
3. **性能优化**: 面板拖拽时会触发频繁的位置更新，建议使用防抖保存位置到 localStorage
4. **移动端支持**: 当前实现主要针对桌面端鼠标操作，移动端需要额外处理触摸事件

## 完整示例

参考 `DraggablePanel.example.vue` 文件查看完整的使用示例。
