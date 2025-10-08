# 拾光集 - GitHub 部署和依赖安装指南

## 📋 目录

- [项目概况](#项目概况)
- [GitHub 推送指南](#github-推送指南)
- [依赖安装](#依赖安装)
- [环境配置](#环境配置)
- [运行项目](#运行项目)
- [常见问题](#常见问题)

---

## 项目概况

**项目名称**: 拾光集 (Shi-Guang-Ji)  
**技术栈**: Next.js 14 + TypeScript + Supabase + Electron  
**GitHub 仓库**: https://github.com/pain-ing/shi-guang-ji

### 项目统计
- **总文件数**: 73+ 个文件变更
- **新增功能**: 创意空间模块、性能优化、测试套件
- **依赖包**: 76+ npm 包

---

## GitHub 推送指南

### 当前状态
✅ Git 仓库已初始化  
✅ 用户配置已完成  
✅ 代码已提交到本地仓库  
✅ 远程仓库已配置: `origin https://github.com/pain-ing/shi-guang-ji`  
⚠️ 推送到 GitHub 遇到网络连接问题

### 解决网络连接问题

#### 方案 1: 配置 Git 代理 (推荐)

如果你使用代理访问 GitHub:

```bash
# HTTP 代理
git config --global http.proxy http://127.0.0.1:7890
git config --global https.proxy https://127.0.0.1:7890

# SOCKS5 代理
git config --global http.proxy socks5://127.0.0.1:7890
git config --global https.proxy socks5://127.0.0.1:7890

# 推送到 GitHub
git push origin main
```

取消代理设置:
```bash
git config --global --unset http.proxy
git config --global --unset https.proxy
```

#### 方案 2: 使用 SSH 协议推送

1. **生成 SSH 密钥** (如果没有):
```bash
ssh-keygen -t ed25519 -C "yzwdblzsing@qq.com"
```

2. **添加 SSH 密钥到 ssh-agent**:
```bash
# 启动 ssh-agent
eval "$(ssh-agent -s)"

# 添加密钥
ssh-add ~/.ssh/id_ed25519
```

3. **复制公钥到 GitHub**:
```bash
# Windows
type %USERPROFILE%\.ssh\id_ed25519.pub

# 将输出的公钥添加到 GitHub:
# Settings > SSH and GPG keys > New SSH key
```

4. **修改远程仓库地址为 SSH**:
```bash
git remote set-url origin git@github.com:pain-ing/shi-guang-ji.git
git push origin main
```

#### 方案 3: 使用 GitHub CLI (最简单)

```bash
# 安装 GitHub CLI
# https://cli.github.com/

# 登录
gh auth login

# 推送
git push origin main
```

#### 方案 4: 手动上传 (临时方案)

如果网络问题持续:
1. 访问: https://github.com/pain-ing/shi-guang-ji
2. 点击 "Add file" > "Upload files"
3. 拖拽项目文件上传

### 验证推送成功

```bash
# 查看远程分支状态
git remote show origin

# 查看提交历史
git log --oneline -5
```

---

## 依赖安装

### 系统要求

- **Node.js**: 18.0.0 或更高版本
- **npm**: 9.0.0 或更高版本
- **操作系统**: Windows 10/11, macOS 10.15+, Linux

### 检查环境

```bash
# 检查 Node.js 版本
node --version

# 检查 npm 版本
npm --version

# 如果版本过低,请访问 https://nodejs.org/ 下载最新 LTS 版本
```

### 安装依赖

进入项目目录并安装:

```bash
# 进入项目目录
cd shi-guang-ji

# 清理旧的 node_modules (可选,如果遇到问题)
rm -rf node_modules package-lock.json

# 安装所有依赖
npm install

# 或使用 yarn
yarn install
```

### 依赖安装预计时间

- **首次安装**: 约 3-5 分钟 (取决于网络速度)
- **依赖包大小**: 约 500-800 MB
- **包数量**: 1000+ 个包 (包括开发依赖)

### 核心依赖说明

#### 运行时依赖 (dependencies)
```json
{
  "next": "^14.2.32",              // Next.js 框架
  "react": "^18.2.0",              // React 核心
  "@supabase/supabase-js": "^2.39.0", // Supabase 客户端
  "@tiptap/react": "^3.4.1",       // 富文本编辑器
  "zustand": "^4.4.7",             // 状态管理
  "lucide-react": "^0.303.0",      // 图标库
  "tailwindcss": "^3.4.0",         // CSS 框架
  "framer-motion": "^12.23.13"     // 动画库
}
```

#### 开发依赖 (devDependencies)
```json
{
  "electron": "^38.1.0",           // Electron 桌面应用
  "electron-builder": "^26.0.12",  // 打包工具
  "typescript": "^5",              // TypeScript
  "vitest": "^1.0.4",              // 测试框架
  "prettier": "^3.1.1"             // 代码格式化
}
```

### 验证安装

```bash
# 检查依赖是否正确安装
npm list --depth=0

# 运行类型检查
npm run type-check

# 运行 lint 检查
npm run lint
```

---

## 环境配置

### 1. 创建环境变量文件

```bash
# 复制示例文件
cp .env.example .env.local
```

### 2. 配置 Supabase

访问 [Supabase](https://supabase.com/) 并完成以下步骤:

1. **创建项目** (如果还没有)
2. **获取 API 配置**:
   - 进入项目设置
   - 点击 "API" 标签
   - 复制 "Project URL" 和 "anon public" 密钥

3. **更新 .env.local**:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

### 3. 运行数据库迁移

```bash
# 安装 Supabase CLI (如果还没有)
npm install -g supabase

# 登录 Supabase
supabase login

# 链接项目
supabase link --project-ref your-project-ref

# 运行迁移
supabase db push

# 或者手动在 Supabase Dashboard 的 SQL Editor 中运行迁移文件
# 文件位置: supabase/migrations/*.sql
```

---

## 运行项目

### 开发模式

#### Web 应用
```bash
npm run dev
```
访问: http://localhost:3000

#### Electron 桌面应用
```bash
npm run electron:dev
```

### 生产构建

#### Web 应用
```bash
# 构建
npm run build

# 启动生产服务器
npm start
```

#### Electron 桌面应用
```bash
# 构建 Windows 版本
npm run electron:build:win

# 输出位置: dist/拾光集-Setup-1.0.0.exe
```

### 运行测试

```bash
# 运行所有测试
npm test

# 运行测试(单次)
npm run test:run

# 类型检查
npm run type-check

# 代码检查
npm run lint

# 自动修复代码问题
npm run lint:fix
```

---

## 常见问题

### Q1: npm install 失败或速度很慢

**解决方案**:
```bash
# 使用淘宝镜像
npm config set registry https://registry.npmmirror.com

# 或使用 cnpm
npm install -g cnpm --registry=https://registry.npmmirror.com
cnpm install
```

### Q2: Electron 构建失败

**解决方案**:
```bash
# 清理缓存
npm run clean

# 重新安装 electron
npm install electron@latest --save-dev

# 构建
npm run electron:build:win
```

### Q3: Supabase 连接失败

**检查清单**:
- ✅ .env.local 文件是否存在且配置正确
- ✅ NEXT_PUBLIC_SUPABASE_URL 格式是否正确
- ✅ NEXT_PUBLIC_SUPABASE_ANON_KEY 是否有效
- ✅ 数据库迁移是否已运行

### Q4: 推送到 GitHub 失败

参考上面的 [GitHub 推送指南](#github-推送指南)

### Q5: TypeScript 类型错误

```bash
# 重新生成类型定义
npm run type-check

# 清理 Next.js 缓存
rm -rf .next

# 重新构建
npm run build
```

---

## 📝 提交推送清单

完成以下步骤确保成功推送到 GitHub:

- [x] 安装依赖: `npm install`
- [x] 配置 Git 用户信息
- [x] 提交本地更改: `git commit`
- [ ] 解决网络连接问题 (配置代理或使用 SSH)
- [ ] 推送到 GitHub: `git push origin main`
- [ ] 在 GitHub 上验证代码已上传
- [ ] 配置 Supabase 环境变量
- [ ] 运行数据库迁移
- [ ] 测试应用是否正常运行

---

## 🚀 下一步

推送成功后:

1. **配置 GitHub Actions** (可选):
   - 自动化测试
   - 自动部署到 Vercel

2. **创建 Release**:
```bash
# 创建标签
git tag -a v1.0.0 -m "Release v1.0.0"
git push origin v1.0.0

# 在 GitHub 创建 Release
```

3. **部署到 Vercel**:
   - 访问 https://vercel.com
   - 导入 GitHub 仓库
   - 配置环境变量
   - 自动部署

---

## 📞 获取帮助

- **项目文档**: 查看 `docs/` 目录
- **GitHub Issues**: https://github.com/pain-ing/shi-guang-ji/issues
- **技术支持**: yzwdblzsing@qq.com

---

**最后更新**: 2025-10-08  
**版本**: 1.0.0