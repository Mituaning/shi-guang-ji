# 修复媒体库数据库错误

## 问题描述
应用显示错误："Could not find the table 'public.media_files' in the schema cache"
这是因为 Supabase 数据库中缺少 `media_files` 表。

## 解决步骤

### 方法 1：通过 Supabase Dashboard 执行（推荐）

1. **登录 Supabase Dashboard**
   - 访问 https://app.supabase.com/
   - 登录到您的账户

2. **选择您的项目**
   - 点击 "时光集" 项目（或您的项目名称）

3. **执行 SQL 脚本**
   - 在左侧菜单中点击 "SQL Editor"（SQL 编辑器）
   - 点击 "New Query"（新建查询）
   - 复制 `supabase/migrations/20251009_create_media_files_table.sql` 文件的全部内容
   - 粘贴到 SQL 编辑器中
   - 点击 "Run"（运行）按钮

4. **验证表创建成功**
   - 在左侧菜单中点击 "Table Editor"（表编辑器）
   - 您应该能看到新创建的 `media_files` 表
   - 检查表结构是否正确

5. **检查存储桶**
   - 在左侧菜单中点击 "Storage"（存储）
   - 确认 `media` 存储桶已创建
   - 如果没有，Storage 部分的 SQL 可能需要单独执行

### 方法 2：通过 Supabase CLI 执行

如果您已安装 Supabase CLI：

```bash
# 1. 链接到您的项目
supabase link --project-ref your-project-ref

# 2. 执行迁移
supabase db push
```

### 方法 3：手动分步执行

如果一次性执行失败，可以分步执行：

1. **首先创建表**（执行从 `CREATE TABLE` 到表定义结束的部分）
2. **然后创建索引**（执行所有 `CREATE INDEX` 语句）
3. **创建触发器**（执行触发器相关的语句）
4. **设置 RLS 策略**（执行所有 `CREATE POLICY` 语句）
5. **最后创建存储桶**（执行存储相关的语句）

## 可能的问题和解决方案

### 问题 1：权限不足
如果遇到权限错误，确保您使用的是项目的 service_role key 或在 Dashboard 中操作。

### 问题 2：存储策略冲突
如果存储策略创建失败，可能是因为已存在同名策略。可以先删除旧策略：

```sql
-- 删除现有的存储策略（如果存在）
DROP POLICY IF EXISTS "Users can upload to own folder" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view media files" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own files in storage" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own files in storage" ON storage.objects;
```

### 问题 3：表已存在
如果表已部分创建，可以先删除再重建：

```sql
-- 危险操作！这会删除所有数据
DROP TABLE IF EXISTS public.media_files CASCADE;
```

## 验证修复

修复完成后，刷新您的应用页面，媒体库应该能正常工作了。

## 额外说明

### 表结构说明
- `id`: 自增主键
- `user_id`: 关联到用户，确保数据隔离
- `file_path`: 存储在 Supabase Storage 中的路径
- `file_url`: 公开访问的 URL
- `file_type`: 文件类型分类（图片、视频、音频等）
- `tags`: 标签数组，方便搜索
- `metadata`: JSON 格式的额外元数据

### RLS（行级安全）策略
- 用户只能查看自己的文件或公开的文件
- 用户只能上传、修改、删除自己的文件
- 确保了多租户环境下的数据安全

### 存储桶配置
- 名称：`media`
- 公开访问：是（允许通过 URL 直接访问）
- 文件大小限制：10MB
- 允许的文件类型：图片、视频、音频、PDF、文本文件

## 联系支持

如果在执行过程中遇到任何问题，请提供：
1. 错误信息截图
2. Supabase 项目 ID
3. 执行的具体步骤

这将帮助快速定位和解决问题。