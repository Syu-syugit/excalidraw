# Excalidraw Knowledge Node Feature

## 项目目标

基于 Excalidraw 开发一个知识型白板功能。

目标：让用户可以在白板中创建知识节点，并为节点添加解释说明，用于技术学习、知识整理、架构设计和笔记管理。

## 核心功能

### 1. 知识节点

新增一种节点类型：

Knowledge Node

用户可以通过工具栏按钮创建。

节点包含：

- 节点标题
- 唯一 ID
- 关联说明内容

示例：

React

点击后可以查看：

React 是一个用于构建用户界面的前端框架。

## 2. 双击打开说明面板

用户双击知识节点：

打开一个浮动说明窗口。

说明窗口要求：

- 显示文本
- 编辑文本
- 支持关闭
- 支持拖动

## 3. 数据保存

知识说明必须跟随项目保存。

要求：

保存到 Excalidraw 数据结构中。

重新打开 .excalidraw 文件后：

节点和说明内容都存在。

## 4. 第一阶段 MVP

只实现：

- 新增知识节点按钮
- 创建知识节点
- 双击打开说明窗口
- 编辑文本
- 关闭窗口

暂不实现：

- AI 生成解释
- 云同步
- 多人协作
- 富文本编辑

## 5. 开发原则

修改代码前：

必须先分析 Excalidraw 架构。

优先复用现有组件。

避免大规模重构。

保持 TypeScript 类型规范。

每次修改：

说明修改文件和原因。

## MVP 技术设计

- 知识节点在底层复用 Excalidraw 的 `rectangle` 元素，不新增渲染器级元素类型。
- 使用元素原生 `id` 作为知识节点唯一 ID。
- 使用矩形的绑定文本作为节点标题，并复用原生文本编辑能力。
- 通过 `customData.knowledgeNode` 标识知识节点并保存说明内容。
- `customData.knowledgeNode` 当前结构为：
  - `version: 1`
  - `content: string`
- 双击知识节点或其绑定标题时打开浮动说明面板。
- 浮动说明面板的位置属于临时界面状态，不写入 `.excalidraw` 文件。
- 说明内容跟随元素序列化、恢复、复制及协作更新。

## GitHub Pages 与 PWA 部署

- 生产站点使用 GitHub Pages 托管，预期地址为 `https://syu-syugit.github.io/excalidraw/`。
- GitHub Pages 项目基础路径为 `/excalidraw/`，通过构建环境变量 `VITE_APP_BASE_PATH` 注入。
- PWA 的 `start_url`、`scope`、图标、截图、文件处理及分享目标必须跟随基础路径。
- GitHub Actions 在 `knowledge-node-feature` 或 `master` 分支推送时执行构建和部署，也支持手动触发。
- 部署产物目录为 `excalidraw-app/build`，不提交构建产物到 Git 仓库。
- 本地开发仍使用根路径 `/`，不受 GitHub Pages 子路径配置影响。
