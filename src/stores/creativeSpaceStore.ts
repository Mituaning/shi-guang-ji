import { create } from 'zustand'
import {
  CreativeDiscipline,
  CreativeDisciplineSummary,
  CreativeProject,
  CreativeResource,
  CreativeTemplate,
  CreativeStage,
  CreateProjectInput,
} from '@/types/creative'

interface CreativeSpaceState {
  disciplines: CreativeDisciplineSummary[]
  projects: CreativeProject[]
  templates: CreativeTemplate[]
  resources: CreativeResource[]
  activeDiscipline: 'all' | CreativeDiscipline
}

interface CreativeSpaceActions {
  setActiveDiscipline: (value: 'all' | CreativeDiscipline) => void
  createProject: (payload: CreateProjectInput) => CreativeProject
  updateProjectStage: (id: string, stage: CreativeStage) => void
  toggleProjectStar: (id: string) => void
  duplicateFromTemplate: (templateId: string) => CreativeProject | null
}

type CreativeSpaceStore = CreativeSpaceState & CreativeSpaceActions

const INITIAL_DISCIPLINES: CreativeDisciplineSummary[] = [
  {
    id: 'music',
    name: '音乐创作实验室',
    description: '使用多轨编曲、AI 伴奏与实时效果，迅速捕捉你的灵感。',
    highlights: ['多轨时间线', '虚拟乐器库', 'AI 和声建议'],
    href: '/creative-space/music',
    ctaLabel: '进入音乐工作台',
  },
  {
    id: 'visual',
    name: '视觉创作工作室',
    description: '画布、图层与生成式创意工具，让每个画面都讲故事。',
    highlights: ['图层系统', '画笔预设', 'AI 灵感提示'],
    href: '/creative-space/visual',
    ctaLabel: '打开美术画板',
  },
  {
    id: 'literature',
    name: '故事灵感写作角',
    description: '借助灵感墙与结构化模版，写下你的文字故事。',
    highlights: ['章节结构', '语气引导', '快速草稿'],
    href: '/creative-space/literature',
    ctaLabel: '开始文字创作',
  },
]

const INITIAL_PROJECTS: CreativeProject[] = [
  {
    id: 'project-neo-sunrise',
    title: 'Neo Sunrise',
    discipline: 'music',
    stage: 'production',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    progress: 68,
    collaborators: ['你', 'Echo'],
    moodTag: 'City Pop',
    isStarred: true,
  },
  {
    id: 'project-aurora-sketch',
    title: '极光速描系列',
    discipline: 'visual',
    stage: 'draft',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    progress: 42,
    collaborators: ['你'],
    moodTag: '霓虹',
  },
  {
    id: 'project-poetic-waves',
    title: '潮汐与灯塔',
    discipline: 'literature',
    stage: 'ideation',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    progress: 18,
    collaborators: ['你'],
    moodTag: '海风',
  },
  {
    id: 'project-night-drive',
    title: 'Night Drive 2077',
    discipline: 'music',
    stage: 'polish',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    progress: 96,
    collaborators: ['你', 'Nova'],
    moodTag: 'Synthwave',
    isStarred: false,
  },
]

const INITIAL_TEMPLATES: CreativeTemplate[] = [
  {
    id: 'template-lofi-morning',
    title: 'Lofi Morning Loop',
    discipline: 'music',
    description: '四轨轻松节拍，包含和弦、鼓机与环境氛围。',
    difficulty: 'beginner',
    durationMinutes: 12,
    tags: ['Lofi', '清晨', '放松'],
  },
  {
    id: 'template-cyberpunk-palette',
    title: '赛博朋克色彩实验',
    discipline: 'visual',
    description: '以冷暖霓虹撞色为核心的画面构成指南。',
    difficulty: 'intermediate',
    durationMinutes: 25,
    tags: ['霓虹', '夜景', '科幻'],
  },
  {
    id: 'template-haiku-sprint',
    title: '五分钟俳句冲刺',
    discipline: 'literature',
    description: '快速生成季节意象，写下三句俳句草稿。',
    difficulty: 'beginner',
    durationMinutes: 5,
    tags: ['诗歌', '灵感', '极简'],
  },
  {
    id: 'template-orchestral-build',
    title: '电影配乐高潮构建',
    discipline: 'music',
    description: '提供层次化弦乐与打击乐模板，帮助打造情绪波峰。',
    difficulty: 'advanced',
    durationMinutes: 40,
    tags: ['配乐', '情绪', '史诗'],
  },
]

const INITIAL_RESOURCES: CreativeResource[] = [
  {
    id: 'resource-mixdown-checklist',
    title: '混音终检清单',
    discipline: 'music',
    format: 'article',
    durationMinutes: 8,
    description: '从音量平衡到立体声宽度，一站式检查要点。',
  },
  {
    id: 'resource-color-theory-sprint',
    title: '15 分钟配色实战',
    discipline: 'visual',
    format: 'video',
    durationMinutes: 15,
    description: '带你迅速掌握三种常用配色公式与实战技巧。',
  },
  {
    id: 'resource-story-circle',
    title: '故事圆环分镜工具包',
    discipline: 'literature',
    format: 'kit',
    description: '包含 8 个剧情节点模板与节奏提示。',
  },
  {
    id: 'resource-cross-discipline-challenge',
    title: '跨媒介灵感挑战',
    discipline: 'multi',
    format: 'challenge',
    durationMinutes: 30,
    description: '结合旋律、画面与文字，在一小时内完成跨界创作。',
  },
]

const STAGE_PROGRESS_HINT: Record<CreativeStage, number> = {
  ideation: 15,
  draft: 35,
  production: 70,
  polish: 100,
}

export const useCreativeSpaceStore = create<CreativeSpaceStore>((set, get) => ({
  disciplines: INITIAL_DISCIPLINES,
  projects: INITIAL_PROJECTS,
  templates: INITIAL_TEMPLATES,
  resources: INITIAL_RESOURCES,
  activeDiscipline: 'all',

  setActiveDiscipline: value => set({ activeDiscipline: value }),

  createProject: payload => {
    const now = new Date().toISOString()
    const baseTitle = payload.title.trim() || '未命名创意'
    const newProject: CreativeProject = {
      id: `project-${Date.now()}`,
      title: baseTitle,
      discipline: payload.discipline,
      stage: 'draft',
      updatedAt: now,
      progress: STAGE_PROGRESS_HINT.draft,
      collaborators: ['你'],
      moodTag: payload.moodTag,
      isStarred: true,
    }

    set(state => ({
      projects: [newProject, ...state.projects],
    }))

    return newProject
  },

  updateProjectStage: (id, stage) => {
    set(state => ({
      projects: state.projects.map(project =>
        project.id === id
          ? {
              ...project,
              stage,
              progress: Math.max(project.progress, STAGE_PROGRESS_HINT[stage]),
              updatedAt: new Date().toISOString(),
            }
          : project
      ),
    }))
  },

  toggleProjectStar: id => {
    set(state => ({
      projects: state.projects.map(project =>
        project.id === id
          ? {
              ...project,
              isStarred: !project.isStarred,
              updatedAt: new Date().toISOString(),
            }
          : project
      ),
    }))
  },

  duplicateFromTemplate: templateId => {
    const template = get().templates.find(item => item.id === templateId)
    if (!template) return null

    const created = get().createProject({
      title: `${template.title} · 我的版本`,
      discipline: template.discipline,
      templateId: template.id,
      moodTag: template.tags[0],
    })

    set(state => ({
      activeDiscipline: template.discipline,
      projects: state.projects.map(project =>
        project.id === created.id
          ? {
              ...project,
              stage: 'draft',
              progress: STAGE_PROGRESS_HINT.draft,
            }
          : project
      ),
    }))

    return created
  },
}))
