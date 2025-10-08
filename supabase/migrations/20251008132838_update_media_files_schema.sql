-- Align media table schema with application expectations

alter table if exists public.media
  rename to media_files;

alter index if exists idx_media_user_created
  rename to idx_media_files_user_created;

alter index if exists idx_media_type
  rename to idx_media_files_type;

alter table if exists public.media_files
  add column if not exists filename text,
  add column if not exists file_url text,
  add column if not exists mime_type text,
  add column if not exists updated_at timestamptz default now();

update public.media_files
set
  filename = coalesce(
    nullif(
      split_part(
        file_path,
        '/',
        array_length(regexp_split_to_array(file_path, '/'), 1)
      ),
      ''
    ),
    filename,
    file_path
  ),
  file_url = coalesce(file_url, ''),
  mime_type = coalesce(mime_type, 'application/octet-stream'),
  updated_at = coalesce(updated_at, created_at);

alter table public.media_files
  alter column filename set not null,
  alter column file_url set not null,
  alter column mime_type set not null,
  alter column updated_at set not null;

alter table public.media_files
  drop constraint if exists media_file_type_check;

alter table public.media_files
  add constraint media_file_type_check
    check (file_type in ('image', 'video', 'audio', 'document', 'other'));
