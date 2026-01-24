这是一个非常好的方向。将控制权交给用户，支持高度自定义化是组件库走向成熟的关键一步。

基于您的需求和现有的代码分析，我为您制定了以下**设计与改造计划**：

### 📐 设计目标
1.  **样式可配置**：支持自定义侧边栏布局（列数、间距）、颜色主题等。
2.  **内容可定制**：支持自定义元素库（添加/移除元素、修改图标/标题）、自定义工具栏按钮。
3.  **UI 可替换**：提供 Slot 插槽，允许用户完全替换某些区域的 UI。
4.  **配置统一管理**：通过 Props 传入统一的配置对象，覆盖默认行为。

### 🏗️ 改造方案

#### 1. 定义配置结构 (Core)
在 `packages/core/src/types/config.ts` 中定义全新的配置接口：

```typescript
export interface DesignerConfig {
  // 元素面板配置
  elementPanel: {
    visible: boolean;
    layout: 'grid' | 'list'; // 网格或列表布局
    gridColumns: number;     // 网格列数 (默认2)
    itemHeight: number;      // 元素项高度
    items: ElementItem[];    // 可用的元素列表 (支持过滤或自定义排序)
    style?: CSSProperties;   // 自定义样式
  };
  
  // 工具栏配置
  toolbar: {
    visible: boolean;
    buttons: string[];       // 显示哪些按钮 (['preview', 'save', 'export', ...])
    customButtons?: ToolbarButton[]; // 自定义按钮
  };
  
  // 面板标题配置
  panels: {
    element: { title: string; visible: boolean };
    layer: { title: string; visible: boolean };
    properties: { title: string; visible: boolean };
    data: { title: string; visible: boolean };
  };
}
```

#### 2. 核心组件改造

**A. `Designer.vue` (入口组件)**
*   **新增 Props**: `config` (DeepPartial<DesignerConfig>)，接收用户配置并与默认配置合并。
*   **新增 Slots**:
    *   `toolbar-start`, `toolbar-end`: 工具栏左右两侧的插槽。
    *   `element-item`: 自定义元素库列表项的渲染。
    *   `panel-header`: 自定义面板标题栏。

**B. `ElementPanel.vue` (元素库)**
*   **逻辑升级**: 不再硬编码 `elements` 列表，而是从 Store/Config 中读取。
*   **样式升级**: 使用 CSS 变量或动态 Style 绑定来实现 `gridColumns` 和 `itemHeight` 的配置。

**C. `TopToolbar.vue` (顶部工具栏)**
*   **逻辑升级**: 根据 `config.toolbar.buttons` 过滤显示的按钮。
*   **功能升级**: 渲染 `config.toolbar.customButtons` 中的自定义按钮，并绑定事件。

#### 3. 编写设计文档
在 `docs/customization.md` 中详细记录配置项说明、Slot 使用示例以及如何自定义一个新的元素类型。

### 🚀 执行步骤
1.  **定义类型**: 创建 `packages/core/src/types/config.ts`。
2.  **升级 Store**: 修改 `useConfig` Composable，支持合并用户传入的 Deep Partial 配置。
3.  **改造 Designer**: 接入 `config` Prop，并提供 Slot 插槽。
4.  **改造 ElementPanel**: 实现布局和内容的动态配置。
5.  **改造 TopToolbar**: 实现按钮的动态配置。
6.  **验证**: 在 Playground 中演示自定义配置（改为3列布局、隐藏某些按钮）。

您觉得这个设计方案如何？如果确认，我将开始为您生成设计文档并着手实施。