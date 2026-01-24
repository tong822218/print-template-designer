# 面板定位配置

## 概述

面板位置现在使用 CSS 风格的 `top`、`left`、`right`、`bottom` 属性进行配置，更加灵活直观。

## 配置方式

### 基本语法

```typescript
import { setConfig } from '@/config/entry'

setConfig({
  panels: {
    elementPanel: {
      position: {
        left: 10,    // 距离左边 10px
        top: 10,     // 距离顶部 10px
      }
    },
    propertiesPanel: {
      position: {
        right: 10,   // 距离右边 10px
        top: 10,     // 距离顶部 10px
      }
    },
    layerPanel: {
      position: {
        left: 10,
        bottom: 10,  // 距离底部 10px
      }
    },
  }
})
```

## 定位示例

### 1. 左上角定位（默认）

```typescript
position: {
  left: 10,
  top: 10,
}
```

### 2. 右上角定位

```typescript
position: {
  right: 10,
  top: 10,
}
```

### 3. 左下角定位

```typescript
position: {
  left: 10,
  bottom: 10,
}
```

### 4. 右下角定位

```typescript
position: {
  right: 10,
  bottom: 10,
}
```

## 属性说明

| 属性 | 类型 | 说明 | 示例 |
|------|------|------|------|
| `left` | number | 距离容器左边缘的距离（像素） | `left: 10` |
| `top` | number | 距离容器顶边缘的距离（像素） | `top: 10` |
| `right` | number | 距离容器右边缘的距离（像素） | `right: 10` |
| `bottom` | number | 距离容器底边缘的距离（像素） | `bottom: 10` |

## 定位优先级

- **水平方向**：`left` 优先于 `right`
  - 如果同时指定 `left` 和 `right`，使用 `left`
  - 如果只指定 `right`，会自动计算 `left` 值

- **垂直方向**：`top` 优先于 `bottom`
  - 如果同时指定 `top` 和 `bottom`，使用 `top`
  - 如果只指定 `bottom`，会自动计算 `top` 值

## 实际应用示例

### 示例 1：常规布局

```typescript
setConfig({
  panels: {
    elementPanel: {
      position: { left: 10, top: 10 },      // 左上角
    },
    propertiesPanel: {
      position: { right: 10, top: 10 },     // 右上角
    },
    layerPanel: {
      position: { left: 10, top: 530 },     // 左侧，元素面板下方
    },
  }
})
```

### 示例 2：紧凑布局

```typescript
setConfig({
  panels: {
    elementPanel: {
      position: { left: 5, top: 5 },
    },
    propertiesPanel: {
      position: { right: 5, top: 5 },
    },
    layerPanel: {
      position: { left: 5, bottom: 5 },
    },
  }
})
```

### 示例 3：大屏幕布局

```typescript
setConfig({
  panels: {
    elementPanel: {
      position: { left: 20, top: 20 },
      defaultWidth: 350,
      defaultHeight: 700,
    },
    propertiesPanel: {
      position: { right: 20, top: 20 },
      defaultWidth: 400,
      defaultHeight: 900,
    },
    layerPanel: {
      position: { left: 20, bottom: 20 },
      defaultWidth: 350,
      defaultHeight: 600,
    },
  }
})
```

### 示例 4：右侧堆叠布局

```typescript
setConfig({
  panels: {
    elementPanel: {
      position: { right: 10, top: 10 },
    },
    propertiesPanel: {
      position: { right: 10, top: 520 },  // 在元素面板下方
    },
    layerPanel: {
      position: { right: 10, top: 1340 }, // 在属性面板下方
    },
  }
})
```

## 迁移指南

### 旧版本配置（已废弃）

```typescript
// ❌ 旧版本（不再支持）
setConfig({
  panels: {
    elementPanel: {
      defaultX: 10,
      defaultY: 10,
    },
    propertiesPanel: {
      defaultY: 10,
      offsetXFromRight: 10,  // 特殊属性
    },
  }
})
```

### 新版本配置（推荐）

```typescript
// ✅ 新版本（使用 position）
setConfig({
  panels: {
    elementPanel: {
      position: { left: 10, top: 10 },
    },
    propertiesPanel: {
      position: { right: 10, top: 10 },
    },
  }
})
```

## 常见问题

### Q: 如何将属性面板固定在右侧？

A: 使用 `right` 属性：

```typescript
propertiesPanel: {
  position: { right: 10, top: 10 },
}
```

### Q: 如何让面板位于屏幕中央？

A: 计算居中位置：

```typescript
const panelWidth = 300
const panelHeight = 400

elementPanel: {
  position: {
    left: (window.innerWidth - panelWidth) / 2,
    top: (window.innerHeight - panelHeight) / 2,
  }
}
```

注意：这种方式需要在运行时计算，建议在组件的 `onMounted` 中动态设置。

### Q: 相对定位和绝对定位有什么区别？

A: DraggablePanel 使用绝对定位（`position: absolute`），相对于父容器定位。坐标值是固定的像素值。

### Q: 可以混合使用 left 和 right 吗？

A: 不建议。如果同时指定 `left` 和 `right`，只会使用 `left` 值。建议明确指定一个方向。

## 默认配置

```typescript
{
  elementPanel: {
    position: { left: 10, top: 10 },
  },
  propertiesPanel: {
    position: { right: 10, top: 10 },
  },
  layerPanel: {
    position: { left: 10, top: 530 },
  },
}
```

## 相关文档

- [配置系统使用说明](./CONFIG.md)
- [配置系统总结](./CONFIG_SUMMARY.md)
