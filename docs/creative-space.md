# 创意空间模块设计概览

> 版本：2025-10-07 · 负责人：AI 规划助手

## 模块目标

- 在仪表盘中提供统一的多模态创作入口，支持音乐、美术与未来的文字创作。
- 复用现有账号体系、作品库与 Supabase 数据层，保持 Web 与 Electron 端体验一致。
- 通过模板、资源与协同能力，帮助用户快速从灵感到成品，形成闭环创作流程。

## 信息架构

| 路由 | 说明 | 关键组件 |
| --- | --- | --- |
| `/creative-space` | 创意空间总览页，展示领域导航、最近项目、模板与资源 | `CreativeSpaceHero` · `CreativeDisciplineGrid` · `CreativeProjectList` |
| `/creative-space/music` | 音乐工作台，聚焦多轨编曲、音色设计、混音导出 | `Tabs` 工作流面板 · 项目/模板/资源列表 |
| `/creative-space/visual` | 美术工作室，覆盖画布、图层、调色与素材管理 | `Tabs` 工作流面板 · 项目管理区 |
| `/creative-space/literature` | 文字创作实验室占位，展示即将上线能力 | 占位信息卡片 |

导航更新：`Header` 顶部导航与 `Sidebar` 均新增“创意空间”入口，以 Sparkles 图标强调创作氛围。

## 状态管理

- 新增 `useCreativeSpaceStore`（Zustand）：维护领域列表、项目、模板、学习资源及活跃领域状态。
- 预置示例数据便于前端联调，后续可对接 Supabase 表（建议：`creative_projects`、`creative_templates`、`creative_resources`）。
- 核心动作：
  - `setActiveDiscipline`：切换筛选领域。
  - `createProject`：快速创建项目（默认草稿阶段，标记为收藏）。
  - `updateProjectStage`：推进创作阶段并同步进度百分比。
  - `toggleProjectStar`：收藏/取消收藏项目。
  - `duplicateFromTemplate`：基于模板生成项目并自动聚焦对应领域。

## UI 组件

- `CreativeSpaceHero`：顶部横幅，展示愿景、统计卡片与快速入口。
- `CreativeDisciplineGrid`：领域卡片网格，包含高亮能力与 CTA。
- `CreativeProjectList`：活跃项目列表，支持阶段切换与收藏状态。
- `CreativeTemplateGallery`：模板卡片库，提供难度标识与快速套用按钮。
- `CreativeResourceSpotlight`：学习资源推荐，按格式显示标签与跳转按钮。

## 与现有模块的衔接

- 作品库：主页面与音乐/美术子页均提供跳转至 `/media` 的操作，后续可复用媒体标签对创意类型进行筛选。
- 日记/打卡：规划中将心情数据写入创意灵感库，可在后续迭代中通过 store 读取。
- Electron：保留离线缓存、音视频处理与硬件支持位点，后续可在 `electron-main.js` 中扩展文件系统权限。

## 后续 Todo（建议迭代顺序）

1. **数据持久化**：创建 Supabase 表并编写 API 封装，替换当前示例数据。
2. **协同编辑**：结合 Supabase Realtime 或 WebRTC 实现多人实时编辑与光标指示。
3. **AI 能力接入**：为音乐（和声/伴奏）与视觉（配色/构图）接入可切换的 AI 服务端点。
4. **版本管理**：实现快照压栈、差异对比与回滚，提供 `useCreativeHistory` 辅助 Hook。
5. **跨模态关联**：在作品详情页展示音乐与视觉项目的互相引用，形成立体叙事。

## 开发提示

- 页面组件均为 Client 组件，使用 Tailwind + Shadcn UI，与项目现有风格保持一致。
- 若引入新第三方库（如 Tone.js、Fabric.js），需要在 `package.json`、`docs/` 及 `SUPABASE_SETUP.md` 中补充说明。
- 编写联动逻辑时，优先复用 `@/stores` 与 `@/hooks` 目录下的工具，避免重复实现。
- 推进阶段、模板复制等操作已通过 `useToast` 提示，后续可补充埋点记录。

---

如需扩展功能或落地协同方案，可在此文档追加章节，保持团队对创意空间模块的一致理解。
