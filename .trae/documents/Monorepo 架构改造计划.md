这是一个非常好的重构方向！将项目拆分为核心库 (`core`) 和演示应用 (`playground`) 符合现代前端组件库的最佳实践。

根据您的需求，我制定了以下 **Monorepo 改造计划**：

### 🏗️ 目录结构规划

改造后的结构将如下所示：

```text
/ (根目录)
├── package.json          // 根配置，定义 workspace
├── pnpm-workspace.yaml   // pnpm workspace 配置
├── tsconfig.json         // 基础 TS 配置
├── packages/
│   ├── core/             // [原项目] 打印设计器核心库 (npm包)
│   │   ├── src/          // 源代码
│   │   ├── package.json  // name: @print-designer/core
│   │   ├── vite.config.ts // 库模式打包配置
│   │   └── ...
│   └── playground/       // [新项目] 用于调试和演示的应用
│       ├── src/
│       ├── package.json  // name: @print-designer/playground
│       └── ...
```

### 📋 改造步骤详解

#### 阶段一：基础架构搭建
1.  **创建 Monorepo 根配置**
    *   创建 `pnpm-workspace.yaml` 定义工作区。
    *   更新根目录 `package.json`，清理非必要的依赖，只保留全局开发依赖（如 `typescript`, `eslint` 等）。

#### 阶段二：迁移核心代码 (packages/core)
2.  **创建 Core 包**
    *   创建 `packages/core` 目录。
    *   将现有的 `src`、`index.html`、`vite.config.ts` 等文件移动到 `packages/core`。
3.  **调整 Core 配置**
    *   修改 `packages/core/package.json`，设置 `name` 为 `@print-designer/core`。
    *   **关键点**：修改 `vite.config.ts`，配置 **Library Mode (库模式)** 打包，确保能输出 `ESM` 和 `UMD` 格式，并正确处理外部依赖（external）。
    *   配置 `package.json` 的 `main`, `module`, `types` 字段指向构建产物。

#### 阶段三：创建演示应用 (packages/playground)
4.  **初始化 Playground**
    *   创建 `packages/playground` 目录。
    *   使用 Vite 初始化一个新的 Vue 项目。
5.  **关联 Core 包**
    *   在 `packages/playground/package.json` 中添加依赖：`"@print-designer/core": "workspace:*"`。
    *   在 Playground 中引入并使用设计器组件，验证功能是否正常。

#### 阶段四：依赖与环境整理
6.  **统一依赖管理**
    *   运行 `pnpm install` 重新安装并链接依赖。
    *   检查并修复路径别名（如 `@/`）在两个包中的解析问题。
    *   统一 `eslint` 和 `prettier` 配置。

### 🚀 执行顺序

1.  准备工作：创建目录结构。
2.  迁移代码：移动文件到 `packages/core`。
3.  配置 Core：调整 `package.json` 和构建配置。
4.  配置 Playground：创建并链接依赖。
5.  验证：启动 Playground 验证一切正常。

您是否同意这个计划？如果确认，我将开始执行第一步。