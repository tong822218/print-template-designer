# Designer 组件自定义指南

`@print-designer/core` 提供了强大的自定义能力，允许您通过配置对象 (`config`) 和插槽 (`slots`) 深度定制设计器的外观和行为。

## 1. 配置对象 (Config)

通过 `config` 属性传入配置对象，可以覆盖默认的界面和行为。配置支持深度合并 (Deep Merge)。

### 基础用法

```vue
<template>
  <Designer :config="myConfig" />
</template>

<script setup>
import { Designer } from '@print-designer/core'

const myConfig = {
  elementPanel: {
    title: '工具箱',
    layout: 'list', // 切换为列表布局
    gridColumns: 1,
  },
  toolbar: {
    buttons: ['save', 'preview'], // 仅显示保存和预览按钮
  }
}
</script>
```

### 完整配置接口

```typescript
interface DesignerConfig {
  // 元素面板配置
  elementPanel: {
    visible: boolean      // 是否显示
    title: string         // 面板标题
    layout: 'grid' | 'list' // 布局模式
    gridColumns: number   // 网格列数 (仅 grid 模式有效)
    itemHeight: number    // 列表项高度
    items?: ElementItem[] // 自定义元素列表
    style?: CSSProperties // 自定义样式
  }

  // 工具栏配置
  toolbar: {
    visible: boolean
    buttons: string[]     // 显示的按钮 ID 列表
    customButtons?: ToolbarButton[] // 自定义按钮
    style?: CSSProperties
  }

  // 其他面板配置
  panels: {
    element: PanelConfig
    layer: PanelConfig
    properties: PanelConfig
    data: PanelConfig
  }
}
```

## 2. 自定义元素库

您可以完全替换默认的元素库，或者添加新的自定义元素。

```typescript
import { ElementType } from '@print-designer/core'

const customElements = [
  {
    type: ElementType.TEXT,
    title: '基础文本',
    icon: MyTextIcon, // Vue 组件或 SVG 字符串
    description: '插入一段普通文本'
  },
  {
    type: 'custom-qrcode', // 自定义类型
    title: '专用二维码',
    icon: QrIcon,
    description: '公司专用二维码格式'
  }
]

const config = {
  elementPanel: {
    items: customElements
  }
}
```

## 3. 自定义工具栏按钮

您可以在工具栏中添加自定义操作按钮。

```typescript
const config = {
  toolbar: {
    // 定义显示的按钮顺序
    buttons: ['save', 'my-print-btn', 'preview'],
    
    // 定义自定义按钮
    customButtons: [
      {
        id: 'my-print-btn',
        type: 'button',
        title: '远程打印',
        icon: PrintIcon,
        action: () => {
          console.log('调用远程打印机...')
        },
        disabled: false // 或 () => boolean
      }
    ]
  }
}
```

## 4. 插槽 (Slots)

设计器提供了多个插槽，用于插入自定义 UI 内容。

| 插槽名称 | 说明 |
| :--- | :--- |
| `toolbar-start` | 工具栏最左侧区域 |
| `toolbar-end` | 工具栏最右侧区域 |
| `element-panel` | 完全替换元素库面板的内容 |

### 示例

```vue
<Designer>
  <template #toolbar-end>
    <div class="user-profile">
      <span>管理员</span>
      <img src="avatar.png" />
    </div>
  </template>
</Designer>
```
