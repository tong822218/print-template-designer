# 打印模板设计器

一个基于 Vue 3 + TypeScript + Vite 的打印模板设计器项目，用户可以在页面上设计打印模板，包括添加文本、图片、表格等元素，并可以对元素进行布局和样式设置。

## 技术栈

- **框架**: Vue 3.5+ (Composition API)
- **开发语言**: TypeScript 5.6+
- **构建工具**: Vite 5.4+
- **UI 组件**: Radix Vue (基于 shadcn/ui 风格)
- **样式方案**: UnoCSS + SCSS
- **路由**: Vue Router 4.6+
- **状态管理**: Pinia 2.3+
- **包管理器**: pnpm

## 项目结构

```
print-template-designer/
├── src/
│   ├── assets/          # 静态资源
│   ├── components/      # 公共组件
│   │   ├── common/      # 通用组件
│   │   ├── designer/    # 设计器组件
│   │   ├── toolbar/     # 工具栏组件
│   │   └── properties/  # 属性面板组件
│   ├── router/          # 路由配置
│   │   └── index.ts
│   ├── stores/          # Pinia 状态管理
│   │   ├── canvas.ts    # 画布状态
│   │   └── app.ts       # 应用全局状态
│   ├── styles/          # 样式文件
│   │   ├── variables.scss  # 样式变量
│   │   └── main.scss        # 全局样式
│   ├── types/           # TypeScript 类型定义
│   │   └── index.ts
│   ├── utils/           # 工具函数
│   │   └── index.ts
│   ├── views/           # 页面视图
│   │   ├── designer/    # 设计器页面
│   │   └── preview/     # 预览页面
│   ├── App.vue          # 根组件
│   └── main.ts          # 入口文件
├── index.html
├── vite.config.ts       # Vite 配置
├── tsconfig.json        # TypeScript 配置
├── uno.config.ts        # UnoCSS 配置
├── eslint.config.js     # ESLint 配置
├── package.json
└── CLAUDE.md            # 项目说明文档
```

## 开始使用

### 安装依赖

```bash
pnpm install
```

### 开发模式

```bash
pnpm run dev
```

### 构建生产版本

```bash
pnpm run build
```

### 预览生产构建

```bash
pnpm run preview
```

### 代码检查

```bash
# ESLint 检查并修复
pnpm run lint

# Prettier 格式化
pnpm run format
```

## 功能规划

- [ ] 设计器画布（拖拽、缩放、对齐）
- [ ] 元素类型
  - [ ] 文本元素
  - [ ] 图片元素
  - [ ] 表格元素
  - [ ] 矩形/圆形等图形
  - [ ] 条形码/二维码
- [ ] 属性面板（位置、大小、样式等）
- [ ] 工具栏（添加元素、删除、复制、粘贴等）
- [ ] 元素库（左侧面板）
- [ ] 图层管理
- [ ] 撤销/重做
- [ ] 导出功能（PDF、图片等）
- [ ] 模板保存与加载

## 开发规范

### 代码风格

- 使用 **中文注释** 说明代码逻辑
- 使用 **ESLint + Prettier** 进行代码格式化
- 遵循 **模块化** 设计原则，每个功能模块独立管理

### 提交规范

请遵循 Conventional Commits 规范：

- `feat`: 新功能
- `fix`: 修复 bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 代码重构
- `perf`: 性能优化
- `test`: 测试相关
- `chore`: 构建/工具链更新

## License

MIT
