// 数据库表类型定义

export interface Profile {
  id: string
  username: string | null
  avatar_url: string | null
  bio: string | null
  created_at: string
  updated_at: string
}

export interface CheckIn {
  id: number
  user_id: string
  mood: string
  note: string | null
  created_at: string
}

export interface Diary {
  id: number
  user_id: string
  title: string
  content: string
  created_at: string
  updated_at: string
}

export interface MediaFile {
  id: number
  user_id: string
  filename: string
  file_path: string
  file_url: string
  file_type: 'image' | 'video' | 'audio' | 'document' | 'other'
  file_size: number | null
  mime_type: string
  created_at: string
  updated_at: string
}



export interface Tag {
  id: number
  name: string
  created_at: string
}

export interface DiaryTag {
  diary_id: number
  tag_id: number
}

// 创建和更新类型
export type ProfileCreate = Omit<Profile, 'id' | 'created_at' | 'updated_at'>
export type ProfileUpdate = Partial<ProfileCreate>

export type CheckInCreate = Omit<CheckIn, 'id' | 'created_at'>
export type CheckInUpdate = Partial<Omit<CheckIn, 'id' | 'user_id'>>

export type DiaryCreate = Omit<Diary, 'id' | 'created_at' | 'updated_at'>
export type DiaryUpdate = Partial<Omit<Diary, 'id' | 'user_id' | 'created_at' | 'updated_at'>>

export type MediaFileCreate = Omit<MediaFile, 'id' | 'created_at' | 'updated_at'>
export type MediaFileUpdate = Partial<Omit<MediaFile, 'id' | 'user_id' | 'created_at' | 'updated_at'>>

export type TagCreate = Omit<Tag, 'id' | 'created_at'>

// 心情选项
export const MOOD_OPTIONS = [
  {
    value: 'happy',
    label: '开心',
    emoji: '😊',
    description: '心情轻盈，适合记录今日的美好瞬间',
  },
  {
    value: 'calm',
    label: '平静',
    emoji: '😌',
    description: '内心宁谧，从容享受当下的节奏',
  },
  {
    value: 'excited',
    label: '兴奋',
    emoji: '🤩',
    description: '灵感澎湃，迫不及待分享新的发现',
  },
  {
    value: 'tired',
    label: '疲惫',
    emoji: '😴',
    description: '需要好好休息，给自己一点喘息空间',
  },
  {
    value: 'sad',
    label: '难过',
    emoji: '😢',
    description: '偶有低落，写下来帮自己慢慢释怀',
  },
  {
    value: 'angry',
    label: '生气',
    emoji: '😠',
    description: '情绪紧绷，试着用文字排解心绪',
  },
  {
    value: 'anxious',
    label: '焦虑',
    emoji: '😰',
    description: '内心不安，整理思绪带来踏实感',
  },
  {
    value: 'grateful',
    label: '感恩',
    emoji: '🙏',
    description: '心怀感谢，把温暖的瞬间珍藏下来',
  },
] as const

export type MoodType = typeof MOOD_OPTIONS[number]['value']
