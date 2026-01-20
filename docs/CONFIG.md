# 配置系统使用说明

## 概述

打印模板设计器提供了一套完整的配置系统，允许开发者自定义面板布局、标尺、画布、交互等各项参数。

## 快速开始

### 基本使用

```typescript
import { setConfig } from '@/config/entry'

// 设置全局配置
setConfig({
  panels: {
    elementPanel: {
      defaultWidth: 320,
      defaultHeight: 600,
      defaultX: 20,
      defaultY: 20,
    },
    propertiesPanel: {
      defaultWidth: 350,
    },
  },
})
```

### 作为 npm 包使用

```typescript
import { setConfig, createDesigner } from 'print-template-designer'

// 1. 首先设置配置
setConfig({
  panels: {
    elementPanel: {
      defaultWidth: 320,
    }
  }
})

// 2. 然后创建设计器实例
const designer = createDesigner({
  container: '#app',
  // ...其他选项
})
```

## 配置项详解

### 1. 面板配置 (panels)

#### 元素面板 (elementPanel)

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `defaultWidth` | number | 280 | 面板默认宽度 |
| `defaultHeight` | number | 500 | 面板默认高度 |
| `defaultX` | number | 10 | 初始 X 坐标 |
| `defaultY` | number | 10 | 初始 Y 坐标 |
| `minWidth` | number | 200 | 最小宽度 |
| `minHeight` | number | 300 | 最小高度 |
| `initiallyCollapsed` | boolean | false | 初始是否折叠 |

**示例：**

```typescript
setConfig({
  panels: {
    elementPanel: {
      defaultWidth: 320,
      defaultHeight: 600,
      defaultX: 20,
      defaultY: 20,
      initiallyCollapsed: false,
    }
  }
})
```

#### 属性面板 (propertiesPanel)

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `defaultWidth` | number | 300 | 面板默认宽度 |
| `defaultHeight` | number | 800 | 面板默认高度 |
| `defaultY` | number | 10 | 初始 Y 坐标 |
| `offsetXFromRight` | number | 10 | 距离右侧的偏移量 |
| `minWidth` | number | 250 | 最小宽度 |
| `minHeight` | number | 400 | 最小高度 |
| `initiallyCollapsed` | boolean | false | 初始是否折叠 |

**示例：**

```typescript
setConfig({
  panels: {
    propertiesPanel: {
      defaultWidth: 350,
      offsetXFromRight: 20,
    }
  }
})
```

#### 图层面板 (layerPanel)

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `defaultWidth` | number | 280 | 面板默认宽度 |
| `defaultHeight` | number | 400 | 面板默认高度 |
| `defaultX` | number | 10 | 初始 X 坐标 |
| `defaultY` | number | 530 | 初始 Y 坐标 |
| `minWidth` | number | 200 | 最小宽度 |
| `minHeight` | number | 300 | 最小高度 |
| `initiallyCollapsed` | boolean | false | 初始是否折叠 |

### 2. 标尺配置 (ruler)

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `thickness` | number | 20 | 标尺厚度（像素） |
| `minorStep` | number | 10 | 次要刻度步长 |
| `majorStep` | number | 50 | 主要刻度步长 |
| `showRuler` | boolean | true | 是否默认显示标尺 |

**示例：**

```typescript
setConfig({
  ruler: {
    thickness: 25,
    minorStep: 5,
    majorStep: 25,
    showRuler: true,
  }
})
```

### 3. 画布配置 (canvas)

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `defaultWidth` | number | 794 | 默认画布宽度（A4） |
| `defaultHeight` | number | 1123 | 默认画布高度（A4） |
| `defaultBackgroundColor` | string | '#ffffff' | 默认背景色 |
| `minZoomScale` | number | 0.1 | 最小缩放比例 |
| `maxZoomScale` | number | 5.0 | 最大缩放比例 |
| `defaultZoomScale` | number | 1.0 | 默认缩放比例 |
| `zoomStep` | number | 0.1 | 缩放步长 |

**示例：**

```typescript
setConfig({
  canvas: {
    defaultWidth: 1123,  // A3 宽度
    defaultHeight: 1587, // A3 高度
    defaultBackgroundColor: '#f5f5f5',
    minZoomScale: 0.5,
    maxZoomScale: 3.0,
  }
})
```

### 4. 交互配置 (interaction)

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `selectionThreshold` | number | 5 | 框选阈值（像素） |
| `snapDistance` | number | 5 | 吸附距离（像素） |
| `enableSnapping` | boolean | true | 是否启用吸附 |
| `enableGuides` | boolean | true | 是否启用辅助线 |
| `maxGuides` | number | 20 | 最大辅助线数量 |

**示例：**

```typescript
setConfig({
  interaction: {
    selectionThreshold: 10,
    snapDistance: 10,
    enableSnapping: true,
    enableGuides: true,
  }
})
```

### 5. UI配置 (ui)

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `headerHeight` | number | 40 | 面板标题栏高度 |
| `panelMinWidth` | number | 200 | 面板最小宽度 |
| `panelMinHeight` | number | 100 | 面板最小高度 |
| `animationDuration` | number | 300 | 动画持续时间（毫秒） |

### 6. 画布尺寸预设 (canvasPresets)

预定义的画布尺寸，可用于快速设置画布大小。

```typescript
setConfig({
  canvasPresets: [
    { name: 'A4', width: 794, height: 1123, description: '210 × 297 mm' },
    { name: 'A3', width: 1123, height: 1587, description: '297 × 420 mm' },
    { name: '自定义', width: 1000, height: 1000, description: '自定义尺寸' },
  ]
})
```

## 高级用法

### 在组件中使用配置

```vue
<script setup lang="ts">
import { useConfig } from '@/composables/useConfig'

// 获取完整配置
const { config, setConfig, resetConfig } = useConfig()

// 获取特定配置
const { elementPanelConfig, rulerConfig } = useConfig()

// 读取配置值
const panelWidth = elementPanelConfig.value.defaultWidth
const rulerThickness = rulerConfig.value.thickness

// 更新配置
setConfig({
  ruler: {
    thickness: 25,
  }
})

// 重置为默认配置
resetConfig()
</script>
```

### 部分更新配置

配置系统支持深度合并，只更新指定的字段：

```typescript
// 只更新元素面板的宽度，其他配置保持不变
setConfig({
  panels: {
    elementPanel: {
      defaultWidth: 320, // 只更新这一项
    }
  }
})
```

### 获取默认配置

```typescript
import { getDefaultConfig } from '@/config/entry'

const defaultConfig = getDefaultConfig()
console.log(defaultConfig.panels.elementPanel.defaultWidth) // 280
```

### 重置配置

```typescript
import { resetConfig } from '@/config/entry'

// 重置所有配置为默认值
resetConfig()
```

## 实际应用场景

### 场景 1：调整面板布局以适应大屏幕

```typescript
setConfig({
  panels: {
    elementPanel: {
      defaultWidth: 350,
      defaultHeight: 700,
    },
    propertiesPanel: {
      defaultWidth: 400,
      defaultHeight: 900,
    },
    layerPanel: {
      defaultWidth: 350,
      defaultHeight: 500,
      defaultY: 750,
    },
  }
})
```

### 场景 2：精简界面，隐藏标尺

```typescript
setConfig({
  ruler: {
    showRuler: false,
  }
})
```

### 场景 3：禁用辅助功能

```typescript
setConfig({
  interaction: {
    enableSnapping: false,
    enableGuides: false,
  }
})
```

### 场景 4：自定义画布尺寸

```typescript
setConfig({
  canvas: {
    defaultWidth: 1000,
    defaultHeight: 1000,
    defaultBackgroundColor: '#f0f0f0',
  },
  canvasPresets: [
    { name: '10x10cm', width: 378, height: 378, description: '10 × 10 cm' },
    { name: '15x15cm', width: 567, height: 567, description: '15 × 15 cm' },
    { name: '20x20cm', width: 756, height: 756, description: '20 × 20 cm' },
  ]
})
```

## 注意事项

1. **配置时机**：建议在创建设计器实例之前设置配置

2. **深度合并**：配置系统使用深度合并，只更新指定的字段，不会影响其他配置

3. **响应式**：配置是响应式的，更新后会立即反映到 UI 上

4. **类型安全**：TypeScript 用户可以获得完整的类型提示

5. **默认值**：所有配置项都有合理的默认值，可以只配置需要修改的部分

## 迁移指南

如果你是从旧版本升级，可能需要更新配置相关代码：

### 旧代码

```vue
<script setup>
const PANEL_WIDTH = 300
const panelX = ref(0)

onMounted(() => {
  panelX.value = window.innerWidth - PANEL_WIDTH - 10
})
</script>

<template>
  <DraggablePanel :default-width="PANEL_WIDTH" :default-x="panelX" />
</template>
```

### 新代码

```vue
<script setup>
import { useConfig } from '@/composables/useConfig'

const { propertiesPanelConfig } = useConfig()
const panelX = ref(0)

onMounted(() => {
  panelX.value = window.innerWidth - propertiesPanelConfig.value.defaultWidth - propertiesPanelConfig.value.offsetXFromRight
})
</script>

<template>
  <DraggablePanel
    :default-width="propertiesPanelConfig.defaultWidth"
    :default-x="panelX"
  />
</template>
```

或更简单的方式，在应用入口统一配置：

```typescript
// main.ts
import { setConfig } from '@/config/entry'

setConfig({
  panels: {
    propertiesPanel: {
      defaultWidth: 300,
      offsetXFromRight: 10,
    }
  }
})
```
