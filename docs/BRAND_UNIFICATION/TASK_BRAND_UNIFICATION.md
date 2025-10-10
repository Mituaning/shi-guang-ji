# TASK - 品牌统一任务执行文档

## 一、任务拆分

### 1.1 任务依赖关系图
```mermaid
graph TD
    A[T1: 准备新品牌图标] --> B[T2: 更新配置文件]
    B --> C[T3: 更新源代码]
    C --> D[T4: 更新文档]
    D --> E[T5: 测试验证]
```

## 二、详细任务列表

### Task 1: 准备新品牌图标
**ID**: T1
**优先级**: P0
**预计工时**: 1小时
**依赖**: 无

#### 输入
- 源图片: D:\b_6ee117749b0fc316d0ef8ec7280f0536.jpg
- 图标规格要求

#### 输出
- `/public/icon-*.png` - 各尺寸PNG图标
- `/public/icon-*-maskable.png` - Maskable版本图标
- `/public/favicon.png` - 32x32网站图标
- `/public/apple-touch-icon.png` - 180x180苹果触控图标

#### 实施步骤
1. 读取源图片文件
2. 使用Sharp库生成各尺寸图标
3. 生成maskable版本(添加安全边距)
4. 生成favicon和apple-touch-icon
5. 验证图标质量

#### 图标尺寸清单
- 标准图标: 72, 96, 128, 144, 152, 192, 384, 512
- Maskable图标: 72, 96, 128, 144, 152, 192, 384, 512
- 特殊图标: 32 (favicon), 180 (apple-touch-icon)

#### 验收标准
- [ ] 所有尺寸图标生成成功
- [ ] 图标清晰无失真
- [ ] Maskable版本有正确边距
- [ ] 文件保存在正确位置

---

### Task 2: 更新配置文件
**ID**: T2
**优先级**: P0
**预计工时**: 0.5小时
**依赖**: T1

#### 输入
- 新品牌名称: Tsuki
- 现有配置文件

#### 输出
- 更新的 `/public/manifest.json`
- 更新的 `/package.json`
- 更新的 `/electron-builder.config.js`
- 更新的 `/electron-main.js`

#### 实施步骤
1. 更新manifest.json中的name和short_name
2. 更新package.json中的description和productName
3. 更新electron-builder.config.js中的productName
4. 更新electron-main.js中的窗口标题和关于信息
5. 保持screenshots中的label为"Tsuki"

#### 代码更改示例
```json
// manifest.json
{
  "name": "Tsuki",
  "short_name": "Tsuki",
  "description": "Tsuki - 记录美好时光的个人生活记录应用"
}

// package.json
{
  "description": "Tsuki - 个人生活记录应用",
  "build": {
    "productName": "Tsuki"
  }
}
```

#### 验收标准
- [ ] manifest.json品牌名称已更新
- [ ] package.json品牌名称已更新
- [ ] Electron配置已更新
- [ ] 所有引用一致

---

### Task 3: 更新源代码
**ID**: T3
**优先级**: P0
**预计工时**: 0.5小时
**依赖**: T2

#### 输入
- 新品牌名称: Tsuki
- 源代码文件列表

#### 输出
- 更新的 `/src/app/layout.tsx`
- 其他包含品牌名称的组件文件

#### 实施步骤
1. 更新layout.tsx中的metadata
2. 搜索其他含有"拾光集"或"Tsuki的个人空间"的组件
3. 批量更新为"Tsuki"
4. 保持描述性文本的流畅性

#### 更新位置
```typescript
// src/app/layout.tsx
export const metadata: Metadata = {
  title: "Tsuki - 个人生活记录",
  description: "记录生活中的美好瞬间,珍藏个人时光",
  appleWebApp: {
    title: "Tsuki",
  },
  openGraph: {
    siteName: "Tsuki",
    title: "Tsuki - 个人生活记录",
  },
}
```

#### 验收标准
- [ ] layout.tsx已更新
- [ ] 其他组件已更新
- [ ] 无残留旧名称
- [ ] 文本表达自然

---

### Task 4: 更新文档
**ID**: T4
**优先级**: P1
**预计工时**: 1小时
**依赖**: T3

#### 输入
- 新品牌名称: Tsuki
- 所有文档文件

#### 输出
- 更新的 `/README.md`
- 更新的各种指南文档
- 更新的 `/public/offline.html`
- 更新的 `/public/generate-icon.html`

#### 实施步骤
1. 更新README.md主标题和描述
2. 更新PWA_ICON_UPDATE_GUIDE.md
3. 更新部署相关文档
4. 更新offline.html页面
5. 更新其他HTML文件

#### 文档优先级
**P0 (必须更新)**:
- README.md
- PWA_ICON_UPDATE_GUIDE.md
- offline.html

**P1 (建议更新)**:
- DEPLOYMENT.md
- PWA-INSTALL-GUIDE.md
- 各种报告文档

**P2 (可选更新)**:
- 历史报告和总结文档

#### 验收标准
- [ ] P0文档已更新
- [ ] P1文档已更新
- [ ] 文档内容准确
- [ ] 链接和引用正确

---

### Task 5: 测试验证
**ID**: T5
**优先级**: P0
**预计工时**: 0.5小时
**依赖**: T4

#### 输入
- 更新后的所有文件
- 测试环境

#### 输出
- 测试报告
- 问题修复

#### 测试清单
1. **PWA测试**
   - [ ] manifest.json加载正确
   - [ ] 图标显示正确
   - [ ] 应用名称正确
   - [ ] 安装提示显示Tsuki

2. **页面测试**
   - [ ] 页面标题显示Tsuki
   - [ ] Meta标签正确
   - [ ] 图标引用正确
   - [ ] 无控制台错误

3. **文档测试**
   - [ ] README显示正确
   - [ ] 指南文档内容一致
   - [ ] 无格式错误

4. **构建测试**
   - [ ] npm run build成功
   - [ ] 无构建错误
   - [ ] 图标文件正确打包

#### 验收标准
- [ ] 所有测试通过
- [ ] 无P0级问题
- [ ] 功能正常运行

---

## 三、执行时间线

```mermaid
gantt
    title 品牌统一执行计划
    dateFormat HH:mm
    section 图标准备
    T1: 准备新品牌图标    :t1, 00:00, 1h

    section 配置更新
    T2: 更新配置文件      :t2, after t1, 30min

    section 代码更新
    T3: 更新源代码        :t3, after t2, 30min

    section 文档更新
    T4: 更新文档          :t4, after t3, 1h

    section 测试验证
    T5: 测试验证          :t5, after t4, 30min
```

## 四、风险管理

### 4.1 风险识别
| 风险 | 概率 | 影响 | 应对措施 |
|-----|-----|------|---------|
| 图标生成失败 | 低 | 高 | 使用多个工具备选 |
| PWA缓存问题 | 中 | 中 | 更新SW版本 |
| 遗漏更新位置 | 中 | 中 | 全局搜索验证 |
| 文档不一致 | 低 | 低 | 交叉检查 |

### 4.2 应急预案
1. **图标生成失败**: 手动使用在线工具生成
2. **缓存问题**: 提供清除缓存指南
3. **遗漏位置**: 使用grep全局搜索
4. **构建失败**: 逐步回滚验证

## 五、交付物清单

### 5.1 代码交付
- [ ] 所有尺寸的图标文件
- [ ] 更新的配置文件
- [ ] 更新的源代码
- [ ] 更新的HTML文件

### 5.2 文档交付
- [ ] 品牌统一共识文档
- [ ] 品牌统一任务文档
- [ ] 品牌统一验收文档
- [ ] 用户图标更新指南

### 5.3 验收标准
- [ ] 品牌统一性 100%
- [ ] 图标显示正确率 100%
- [ ] 功能完整性 100%
- [ ] 0个P0级bug

---

## 六、执行检查点

### Checkpoint 1: 图标完成 (T1完成后)
- [ ] 所有图标文件生成
- [ ] 图标质量验证
- [ ] 可以开始配置更新

### Checkpoint 2: 配置完成 (T2完成后)
- [ ] 所有配置文件更新
- [ ] 配置语法正确
- [ ] 可以开始代码更新

### Checkpoint 3: 代码完成 (T3完成后)
- [ ] 源代码更新完成
- [ ] 无语法错误
- [ ] 可以开始文档更新

### Checkpoint 4: 最终交付 (T5完成后)
- [ ] 所有任务完成
- [ ] 测试全部通过
- [ ] 文档齐全

---
*创建时间: 2025-10-10*
*状态: 执行中*
*预计总工时: 3.5小时*
