-- 创建媒体文件表
CREATE TABLE IF NOT EXISTS public.media_files (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    filename TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_size BIGINT,
    file_type TEXT CHECK (file_type IN ('image', 'video', 'audio', 'document', 'other')),
    mime_type TEXT,
    description TEXT,
    tags TEXT[],
    metadata JSONB DEFAULT '{}',
    is_public BOOLEAN DEFAULT false,
    view_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- 创建索引以提高查询性能
CREATE INDEX idx_media_files_user_id ON public.media_files(user_id);
CREATE INDEX idx_media_files_file_type ON public.media_files(file_type);
CREATE INDEX idx_media_files_created_at ON public.media_files(created_at DESC);
CREATE INDEX idx_media_files_filename ON public.media_files(filename);
CREATE INDEX idx_media_files_tags ON public.media_files USING GIN(tags);

-- 创建更新时间触发器
CREATE OR REPLACE FUNCTION public.update_media_files_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc', NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_media_files_updated_at
    BEFORE UPDATE ON public.media_files
    FOR EACH ROW
    EXECUTE FUNCTION public.update_media_files_updated_at();

-- 设置 RLS（行级安全）策略
ALTER TABLE public.media_files ENABLE ROW LEVEL SECURITY;

-- 用户只能查看自己的文件或公开的文件
CREATE POLICY "Users can view own files or public files" ON public.media_files
    FOR SELECT
    USING (auth.uid() = user_id OR is_public = true);

-- 用户只能插入自己的文件
CREATE POLICY "Users can insert own files" ON public.media_files
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- 用户只能更新自己的文件
CREATE POLICY "Users can update own files" ON public.media_files
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- 用户只能删除自己的文件
CREATE POLICY "Users can delete own files" ON public.media_files
    FOR DELETE
    USING (auth.uid() = user_id);

-- 创建存储桶（如果不存在）
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'media',
    'media',
    true,
    10485760, -- 10MB
    ARRAY['image/*', 'video/*', 'audio/*', 'application/pdf', 'text/*']::text[]
)
ON CONFLICT (id) DO UPDATE
SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 设置存储策略
-- 允许经过身份验证的用户上传到自己的文件夹
CREATE POLICY "Users can upload to own folder" ON storage.objects
    FOR INSERT
    WITH CHECK (
        bucket_id = 'media'
        AND auth.uid()::text = (string_to_array(name, '/'))[1]
    );

-- 允许用户查看媒体存储中的所有文件（因为 bucket 是 public）
CREATE POLICY "Anyone can view media files" ON storage.objects
    FOR SELECT
    USING (bucket_id = 'media');

-- 允许用户更新自己的文件
CREATE POLICY "Users can update own files in storage" ON storage.objects
    FOR UPDATE
    USING (
        bucket_id = 'media'
        AND auth.uid()::text = (string_to_array(name, '/'))[1]
    );

-- 允许用户删除自己的文件
CREATE POLICY "Users can delete own files in storage" ON storage.objects
    FOR DELETE
    USING (
        bucket_id = 'media'
        AND auth.uid()::text = (string_to_array(name, '/'))[1]
    );

-- 添加注释
COMMENT ON TABLE public.media_files IS '媒体文件管理表';
COMMENT ON COLUMN public.media_files.id IS '文件ID';
COMMENT ON COLUMN public.media_files.user_id IS '所属用户ID';
COMMENT ON COLUMN public.media_files.filename IS '文件名';
COMMENT ON COLUMN public.media_files.file_path IS '文件存储路径';
COMMENT ON COLUMN public.media_files.file_url IS '文件访问URL';
COMMENT ON COLUMN public.media_files.file_size IS '文件大小（字节）';
COMMENT ON COLUMN public.media_files.file_type IS '文件类型分类';
COMMENT ON COLUMN public.media_files.mime_type IS 'MIME类型';
COMMENT ON COLUMN public.media_files.description IS '文件描述';
COMMENT ON COLUMN public.media_files.tags IS '文件标签';
COMMENT ON COLUMN public.media_files.metadata IS '额外元数据';
COMMENT ON COLUMN public.media_files.is_public IS '是否公开';
COMMENT ON COLUMN public.media_files.view_count IS '查看次数';
COMMENT ON COLUMN public.media_files.created_at IS '创建时间';
COMMENT ON COLUMN public.media_files.updated_at IS '更新时间';