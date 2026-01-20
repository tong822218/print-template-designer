# 配置系统提取总结

## 已创建的文件

### 1. 配置类型定义和默认值
**文件：** `src/config/index.ts`

定义了所有配置的类型接口和默认值：

- **PanelConfig** - 面板配置
  - elementPanel（元素面板）
  - propertiesPanel（属性面板）
  - layerPanel（图层面板）

- **RulerConfig** - 标尺配置
  - thickness（标尺厚度）
  - minorStep/majorStep（刻度步长）
  - showRuler（是否显示标尺）

- **CanvasConfig** - 画布配置
  - defaultWidth/defaultHeight（默认尺寸）
  - defaultBackgroundColor（默认背景色）
  - minZoomScale/maxZoomScale（缩放范围）
  - defaultZoomScale/zoomStep（缩放设置）

- **InteractionConfig** - 交互配置
  - selectionThreshold（框选阈值）
  - snapDistance（吸附距离）
  - enableSnapping（是否启用吸附）
  - enableGuides（是否启用辅助线）
  - maxGuides（最大辅助线数量）

- **UIConfig** - UI配置
  - headerHeight（标题栏高度）
  - panelMinWidth/panelMinHeight（面板最小尺寸）
  - animationDuration（动画时长）

- **CanvasPreset** - 画布尺寸预设

### 2. 配置管理 Composable
**文件：** `src/composables/useConfig.ts`

提供了配置管理功能：

- `config` - 当前配置（computed）
- `setConfig()` - 更新配置（深度合并）
- `resetConfig()` - 重置为默认值
- `panelConfig` - 面板配置
- `elementPanelConfig` - 元素面板配置
- `propertiesPanelConfig` - 属性面板配置
- `layerPanelConfig` - 图层面板配置
- `rulerConfig` - 标尺配置
- `canvasConfig` - 画布配置
- `interactionConfig` - 交互配置
- `uiConfig` - UI配置
- `canvasPresets` - 画布尺寸预设

### 3. 包入口文件
**文件：** `src/config/entry.ts`

导出配置管理函数，供外部使用：

- `setConfig()` - 设置全局配置
- `resetConfig()` - 重置全局配置
- `getConfig()` - 获取当前配置
- `getDefaultConfig()` - 获取默认配置
- `DesignerConfig` 类型
- `defaultConfig` 常量

### 4. 使用说明文档
**文件：** `docs/CONFIG.md`

详细的配置系统使用指南

## 已更新的组件

### 1. ElementPanel.vue
- 导入 `useConfig`
- 使用 `elementPanelConfig` 替代硬编码的配置值
- 配置项：defaultWidth, defaultHeight, defaultX, defaultY, minWidth, minHeight, initiallyCollapsed

### 2. PropertiesPanel.vue
- 导入 `useConfig`
- 使用 `propertiesPanelConfig` 替代硬编码的配置值
- 配置项：defaultWidth, defaultHeight, defaultY, offsetXFromRight, minWidth, minHeight, initiallyCollapsed
- 动态计算 panelX 位置

### 3. LayerPanel.vue
- 导入 `useConfig`
- 使用 `layerPanelConfig` 替代硬编码的配置值
- 配置项：defaultWidth, defaultHeight, defaultX, defaultY, minWidth, minHeight, initiallyCollapsed

## 待更新的文件

### 高优先级（核心交互）

1. **useCanvasRuler.ts**
   - THICKNESS → rulerConfig.thickness
   - minorStep → rulerConfig.minorStep
   - majorStep → rulerConfig.majorStep

2. **useCanvasZoom.ts**
   - minZoomScale → canvasConfig.minZoomScale
   - maxZoomScale → canvasConfig.maxZoomScale
   - zoomStep → canvasConfig.zoomStep

3. **useSelectionBox.ts**
   - 框选阈值 5 → interactionConfig.selectionThreshold

4. **useCanvasGuides.ts**
   - maxGuides → interactionConfig.maxGuides
   - enableGuides → interactionConfig.enableGuides

5. **useCanvasDrag.ts**
   - snapDistance → interactionConfig.snapDistance
   - enableSnapping → interactionConfig.enableSnapping

6. **DraggablePanel.vue**
   - headerHeight: 40 → uiConfig.headerHeight
   - minWidth/minHeight → uiConfig.panelMinWidth/panelMinHeight
   - 动画时长 → uiConfig.animationDuration

### 中优先级（功能相关）

7. **TopToolbar.vue**
   - 画布尺寸预设使用 canvasPresets
   - 默认画布尺寸使用 canvasConfig

8. **CanvasPanel.vue**
   - 默认画布尺寸使用 canvasConfig
   - 默认背景色使用 canvasConfig.defaultBackgroundColor
   - 默认缩放使用 canvasConfig.defaultZoomScale

9. **stores/canvas.ts**
   - 初始化画布使用 canvasConfig

### 低优先级（UI相关）

10. **Ruler.vue**
    - 标尺样式使用 rulerConfig

## 使用示例

### 作为 npm 包使用

```typescript
// main.ts
import { createDesigner, setConfig } from 'print-template-designer'
import 'print-template-designer/dist/style.css'

// 1. 设置自定义配置
setConfig({
  panels: {
    elementPanel: {
      defaultWidth: 320,
      defaultHeight: 600,
    },
    propertiesPanel: {
      defaultWidth: 350,
      offsetXFromRight: 20,
    },
    layerPanel: {
      defaultWidth: 320,
      defaultHeight: 500,
    },
  },
  ruler: {
    thickness: 25,
    showRuler: true,
  },
  canvas: {
    defaultWidth: 1123,  // A3
    defaultHeight: 1587,
    minZoomScale: 0.5,
    maxZoomScale: 3.0,
  },
  interaction: {
    snapDistance: 10,
    enableSnapping: true,
  },
})

// 2. 创建设计器实例
const designer = createDesigner({
  container: '#app',
  data: {
    // ... 初始数据
  }
})
```

### 在现有项目中使用

```typescript
// main.ts
import { setConfig } from '@/config/entry'

// 应用启动前设置配置
setConfig({
  panels: {
    elementPanel: {
      defaultWidth: 320,
    },
  },
})

// ... 其他初始化代码
```

## 优势

1. **集中管理**：所有配置在一个地方定义，易于维护
2. **类型安全**：TypeScript 类型提示，减少错误
3. **深度合并**：只更新需要的配置，不影响其他部分
4. **响应式**：配置更新后立即反映到 UI
5. **易于扩展**：添加新配置项很简单
6. **npm 包友好**：提供 `setConfig` API，用户可以自定义配置

## 后续工作

1. 更新剩余的组件使用配置（高优先级文件）
2. 添加配置验证（确保配置值在合理范围内）
3. 添加配置导入导出功能（保存/加载用户配置）
4. 添加配置迁移功能（版本升级时的配置兼容）
5. 编写配置系统的单元测试
6. 在文档中添加更多实际应用场景的示例

## 配置系统架构

```
src/config/
├── index.ts           # 类型定义和默认配置
├── entry.ts           # 包入口，导出配置API

src/composables/
└── useConfig.ts       # 配置管理 composable

docs/
├── CONFIG.md          # 配置系统使用说明
└── CONFIG_SUMMARY.md  # 本文档
```

## 配置流程

1. **定义配置类型** (`src/config/index.ts`)
   ```typescript
   export interface DesignerConfig {
     panels: PanelConfig
     ruler: RulerConfig
     // ...
   }
   ```

2. **设置默认值** (`src/config/index.ts`)
   ```typescript
   export const defaultConfig: DesignerConfig = {
     panels: { ... },
     ruler: { ... },
     // ...
   }
   ```

3. **提供配置管理** (`src/composables/useConfig.ts`)
   ```typescript
   export function useConfig() {
     return {
       config: computed(() => config.value),
       setConfig: (newConfig) => { /* ... */ },
       // ...
     }
   }
   ```

4. **组件中使用** (`src/components/xxx.vue`)
   ```vue
   <script setup>
   import { useConfig } from '@/composables/useConfig'
   const { elementPanelConfig } = useConfig()
   </script>

   <template>
     <DraggablePanel
       :default-width="elementPanelConfig.defaultWidth"
     />
   </template>
   ```

5. **外部调用** (`main.ts` 或包入口)
   ```typescript
   import { setConfig } from '@/config/entry'
   setConfig({ /* ... */ })
   ```
