# 拾光集玻璃质感视觉规范（草案）

> 版本：0.1 · 责任人：UI 改造工作组 · 日期：2025-10-09

## 1. 视觉基调

- **主题关键词**：玻璃质感、青紫渐变、柔和霓虹、浮动装饰
- **核心元素来源**：登录/注册页（`src/styles/auth.css`、`Illustration3D`、`FloatingDecoration`）
- **整体氛围**：轻盈、未来感、梦幻（soft neon）

## 2. 颜色与渐变

| 变量 | 定义位置 | 说明 |
| ---- | -------- | ---- |
| `--gradient-from` | `globals.css` | 主色起点，默认 HSL(249 95% 63%) |
| `--gradient-to` | `globals.css` | 主色终点，默认 HSL(279 95% 75%) |
| `--glass-bg-rgb` / `--glass-bg-alpha` | `globals.css` | 玻璃背景 RGB/透明度 |
| `--glass-border-rgb` / `--glass-border-alpha` | `globals.css` | 玻璃描边 RGB/透明度 |
| `--glass-glow-primary` | `globals.css` | 主发光色（RGB） |
| `--primary` | `globals.css` | 主要品牌色，用于按钮、图标 |
| `--accent` | `globals.css` | 辅助渐变，用于插画/按钮过渡 |

### 渐变预设

1. **Primary Gradient**：`linear-gradient(135deg, hsl(var(--gradient-from)), hsl(var(--gradient-to)))`
2. **Aurora Gradient**：`linear-gradient(135deg, rgba(107,158,255,0.25), rgba(139,126,255,0.35))`
3. **Glass Border Gradient**：用于 `border-gradient::before`，结合 2px padding 营造描边效果

## 3. 材质与光影

- **玻璃面板**：背景 `rgba(255,255,255,0.75)`，配合 `backdrop-filter: blur(10px)`。
- **投影方案**：`box-shadow: 0 20px 60px rgba(0,0,0,0.08)`；Hover 态提升至 `0 25px 70px rgba(0,0,0,0.12)`。
- **内外发光**：使用 `box-shadow: inset 0 1px 0 rgba(255,255,255,0.15), 0 10px 30px rgba(107,158,255,0.35)`。
- **按钮高光**：`btn-gradient::before` 的移动高光条纹模拟霓虹扫光。

### 新增工具类（Phase 0 输出）

- `.glass-surface`：玻璃面板基类，含 hover 阴影与渐变高光
- `.glass-ring`：圆形/胶囊状发光边框容器
- `.gradient-outline`：渐变描边外框，可包裹任意内容
- `.glow-shadow`：叠加霓虹阴影效果
- `.orb`：多尺寸渐变背景球体，支持 `variant/size/animate` 属性

## 4. 插画与装饰

- **Illustration3D**：现有 `login/register/forgot-password` 三种插画，建议扩展为 `dashboard`、`diary`、`media`、`settings` 等类型。
- **FloatingDecoration**：支持 `star`、`circle`、`cube`、`triangle` 变体，可通过 `variant + size + delay` 定制。建议创建预设组合（如 `hero-stars`、`dashboard-orbs`）。
- **背景球体**：`bg-decoration-ball` 三种定位类，使用渐变 + 模糊的圆形背景点缀。
- **Sakura/Starlight 系统**：`src/components/decorations/` 目录内已有樱花、星光、蝴蝶等动画，可按页面需求选择挂载。

## 5. 字体与排版

- 主字体：`var(--font-sans)` → Inter + Noto Sans SC
- 标题字号建议：H1 36px、H2 28px、H3 22px，行高 1.2~1.3
- 卡片正文：16px，行高 1.6，配合浅灰段落色 `text-gray-500`
- 字体渐变类：使用 `.text-gradient-primary`

## 6. 动效规范

- **浮动动效**：`animate-float`, `animate-float-slow`, `animate-float-reverse`（幅度 10~20px，时长 6~10s）
- **载入动效**：`fadeInUp` 0.6s ease-out，自下而上出现
- **按钮扫光**：高光条 0.5s 左右完成一次
- **无障碍**：`prefers-reduced-motion` 下应关闭浮动、闪烁、翼拍动画

## 7. 组件元素清单

- **卡片**：`auth-card` → 玻璃面板 + 动画 + hover 提升
- **输入框**：`auth-input` → 12px 圆角、浅灰背景、focus 态渐变描边
- **主按钮**：`btn-auth-primary` → 渐变背景 + 投影
- **社交按钮**：`btn-social` → 白底描边 + hover 发光
- **信息条**：`auth-message` + `success/error` 变体
- **通用面板**：`.glass-surface` + `.gradient-outline` 组合用于各类卡片

## 8. 可复用资产总结

| 名称 | 类型 | 文件 |
| ---- | ---- | ---- |
| Glass Card | CSS 类 | `src/styles/auth.css`@`.auth-card` |
| Floating Decorations | React 组件 | `src/components/auth/FloatingDecoration.tsx` |
| 3D Illustration | React 组件（SVG） | `src/components/auth/Illustration3D.tsx` |
| Password Strength | React 组件 | `src/components/auth/PasswordStrength.tsx` |
| Gradient Utilities | Tailwind 类 | `src/app/globals.css`@layer components |
| Background Balls | CSS 类 | `src/styles/auth.css`@`.bg-decoration-ball` |
| OrbLayer | React 组件 | `src/components/decorations/OrbLayer.tsx` |
| GlassLayout/GlassSection | React 组件 | `src/components/layout/GlassLayout.tsx` |

## 9. 下一步

1. 将上述变量封装为统一主题 Token（Phase 0 输出）
2. 搭建通用 `GlassLayout` / `DecoratedSection` 组件（Phase 1）
3. 扩展插画 Types 与 Decoration 预设

> 注：本规范为初版草案，随着 Phase 1~3 的推进会持续补充色板、组件截图与代码示例。

## 10. 辅助页面玻璃化补充
- Offline / Emergency Login / Simple Login / Test Auth 已使用 GlassLayout + GlassSection 统一交互提示。
- Auth Debug 页面改为多段玻璃卡片，展示实时状态、localStorage 快照与快捷操作。
- `/demo/glass` 展示常用玻璃化模版，可直接参考复制到业务页面。
- `/ (admin)/admin` 控制面板加入指标卡、用户管理、审计日志的玻璃布局。
- 仪表盘首屏 Hero 与统计、快捷操作、活动时间线均已统一 GlassSection 模板，可直接参考 `src/app/(dashboard)/dashboard/page.tsx`.
