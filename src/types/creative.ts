export type CreativeDiscipline = 'music' | 'visual' | 'literature'

export type CreativeStage = 'ideation' | 'draft' | 'production' | 'polish'

export type CreativeDifficulty = 'beginner' | 'intermediate' | 'advanced'

export interface CreativeDisciplineSummary {
  id: CreativeDiscipline
  name: string
  description: string
  highlights: string[]
  href: string
  ctaLabel: string
}

export interface CreativeProject {
  id: string
  title: string
  discipline: CreativeDiscipline
  stage: CreativeStage
  updatedAt: string
  progress: number
  collaborators: string[]
  moodTag?: string
  isStarred?: boolean
  coverImage?: string
}

export interface CreativeTemplate {
  id: string
  title: string
  discipline: CreativeDiscipline
  description: string
  difficulty: CreativeDifficulty
  durationMinutes: number
  tags: string[]
}

export interface CreativeResource {
  id: string
  title: string
  discipline: CreativeDiscipline | 'multi'
  format: 'article' | 'video' | 'kit' | 'challenge'
  durationMinutes?: number
  description: string
  url?: string
}

export interface CreateProjectInput {
  title: string
  discipline: CreativeDiscipline
  templateId?: string
  moodTag?: string
}

export const CREATIVE_STAGE_LABEL: Record<CreativeStage, string> = {
  ideation: '灵感收集',
  draft: '草稿创作',
  production: '制作打磨',
  polish: '发布前润色',
}

export const CREATIVE_DIFFICULTY_LABEL: Record<CreativeDifficulty, string> = {
  beginner: '入门',
  intermediate: '进阶',
  advanced: '专家',
}

export const CREATIVE_DISCIPLINE_LABEL: Record<CreativeDiscipline, string> = {
  music: '音乐创作',
  visual: '美术创作',
  literature: '文字创作',
}
