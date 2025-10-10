'use client'

import { useMemo, useState, type ComponentType } from 'react'
import dynamic from 'next/dynamic'
import {
  Sparkles,
  Lock,
  Camera,
  BarChart,
  Clock,
  Map,
  Share,
  Palette,
} from 'lucide-react'

import { GlassLayout, GlassSection } from '@/components/layout/GlassLayout'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

const AIWritingAssistant = dynamic(() => import('@/components/ai/AIWritingAssistant'), {
  loading: () => <div className="glass-surface p-6 text-sm text-muted-foreground">正在加载 AI 助手…</div>,
})

const AudioRecorder = dynamic(() => import('@/components/media/AudioRecorder'), {
  loading: () => <div className="glass-surface p-6 text-sm text-muted-foreground">正在加载音频录制器…</div>,
})

const HabitTracker = dynamic(() => import('@/components/analytics/HabitTracker'), {
  loading: () => <div className="glass-surface p-6 text-sm text-muted-foreground">正在加载习惯追踪…</div>,
})

const TimeCapsuleManager = dynamic(() => import('@/components/timeCapsule/TimeCapsuleManager'), {
  loading: () => <div className="glass-surface p-6 text-sm text-muted-foreground">正在加载时间胶囊…</div>,
})

const Dashboard = dynamic(() => import('@/components/analytics/Dashboard'), {
  loading: () => <div className="glass-surface p-6 text-sm text-muted-foreground">正在加载分析仪表盘…</div>,
})

const ThemeSelector = dynamic(() => import('@/components/theme/ThemeSelector'), {
  loading: () => <div className="glass-surface p-6 text-sm text-muted-foreground">正在加载主题选择器…</div>,
})

const MapView = dynamic(() => import('@/components/location/MapView'), {
  loading: () => <div className="glass-surface p-6 text-sm text-muted-foreground">正在加载地图…</div>,
})

const ShareCardGenerator = dynamic(() => import('@/components/share/ShareCardGenerator'), {
  loading: () => <div className="glass-surface p-6 text-sm text-muted-foreground">正在加载分享卡片生成器…</div>,
})

type FeatureStatus = 'completed' | 'in-progress' | 'planned'

type FeatureItem = {
  title: string
  description: string
  status: FeatureStatus
  demo?: string
}

type FeatureCategory = {
  category: string
  icon: ComponentType<{ className?: string }>
  items: FeatureItem[]
}

const STATUS_META: Record<FeatureStatus, { label: string; className: string }> = {
  completed: { label: '已上线', className: 'bg-emerald-500/90 text-white' },
  'in-progress': { label: '开发中', className: 'bg-amber-500/90 text-white' },
  planned: { label: '规划中', className: 'bg-slate-500/80 text-white' },
}

const FEATURE_CATEGORIES: FeatureCategory[] = [
  {
    category: 'AI 智能',
    icon: Sparkles,
    items: [
      {
        title: 'AI 写作助手',
        description: '智能润色、情绪分析、标签生成与语音输入协同。',
        status: 'completed',
        demo: 'ai-assistant',
      },
      {
        title: '智能问答',
        description: '基于历史日记语境的个人化提问与提醒。',
        status: 'planned',
      },
      {
        title: 'AI 调色生成',
        description: '从日记关键词自动生成配色方案。',
        status: 'planned',
      },
    ],
  },
  {
    category: '数据安全',
    icon: Lock,
    items: [
      {
        title: '端到端加密',
        description: 'AES-256 加密方案守护所有内容。',
        status: 'completed',
        demo: 'encryption',
      },
      {
        title: '生物识别',
        description: '支持指纹 / Face ID 解锁。',
        status: 'completed',
      },
      {
        title: '私密模式',
        description: '关键日记开启二次验证后访问。',
        status: 'completed',
      },
    ],
  },
  {
    category: '多媒体',
    icon: Camera,
    items: [
      {
        title: '音频录制',
        description: '背景音乐与噪声抑制的语音日记。',
        status: 'completed',
        demo: 'audio-recorder',
      },
      {
        title: '视频日记',
        description: '正在制作的视频记录功能。',
        status: 'in-progress',
      },
      {
        title: '图片编辑器',
        description: '裁剪、蒙版与光影调节即将上线。',
        status: 'in-progress',
      },
      {
        title: '手写画板',
        description: '支持手写与速写留存灵感。',
        status: 'planned',
      },
    ],
  },
  {
    category: '智能分析',
    icon: BarChart,
    items: [
      {
        title: '情绪追踪',
        description: '情绪曲线与热词洞察实时展示。',
        status: 'completed',
        demo: 'dashboard',
      },
      {
        title: '创作分析',
        description: '多维度统计你的创作时长与高效时段。',
        status: 'in-progress',
      },
      {
        title: '年度报告',
        description: '年度创作总结与可视化分享。',
        status: 'planned',
      },
    ],
  },
  {
    category: '时间胶囊',
    icon: Clock,
    items: [
      {
        title: '未来信件',
        description: '写给未来的自己，准时提醒开启。',
        status: 'completed',
        demo: 'time-capsule',
      },
      {
        title: '定时开启',
        description: '自定义倒计时与提醒节点。',
        status: 'in-progress',
      },
      {
        title: '里程碑纪念',
        description: '重要时刻的纪念与回顾。',
        status: 'planned',
      },
    ],
  },
  {
    category: '地理记忆',
    icon: Map,
    items: [
      {
        title: '地点标记',
        description: '记录创作地点与心情。',
        status: 'completed',
        demo: 'map-view',
      },
      {
        title: '行程地图',
        description: '自动生成足迹地图。',
        status: 'planned',
      },
      {
        title: '地点联动',
        description: '按地点检索日记与灵感。',
        status: 'planned',
      },
    ],
  },
  {
    category: '分享协作',
    icon: Share,
    items: [
      {
        title: '分享卡片',
        description: '生成风格化的日记分享图片。',
        status: 'completed',
        demo: 'share-card',
      },
      {
        title: '私密空间',
        description: '建立小圈子的创作分享空间。',
        status: 'planned',
      },
      {
        title: '好友互换',
        description: '与朋友互换日记片段。',
        status: 'planned',
      },
    ],
  },
  {
    category: '个性化',
    icon: Palette,
    items: [
      {
        title: '主题系统',
        description: '多样视觉主题随心切换。',
        status: 'completed',
        demo: 'theme-selector',
      },
      {
        title: '动态主题',
        description: '根据时间与天气自动变换主题。',
        status: 'planned',
      },
      {
        title: '模板商店',
        description: '策划中的模板市场与配色合集。',
        status: 'planned',
      },
    ],
  },
]

const totals = FEATURE_CATEGORIES.reduce(
  (result, category) => {
    category.items.forEach((item) => {
      result.total += 1
      result[item.status] += 1
    })
    return result
  },
  { total: 0, completed: 0, 'in-progress': 0, planned: 0 }
)

interface FeatureCardProps {
  icon: ComponentType<{ className?: string }>
  title: string
  description: string
  status: FeatureStatus
  isActive: boolean
  onClick?: () => void
  disabled?: boolean
}

function FeatureCard({ icon: Icon, title, description, status, isActive, onClick, disabled }: FeatureCardProps) {
  const meta = STATUS_META[status]

  return (
    <button
      type="button"
      onClick={disabled ? undefined : onClick}
      className={cn(
        'glass-surface flex h-full flex-col gap-3 rounded-2xl border border-white/10 p-6 text-left transition-transform focus:outline-none focus:ring-2 focus:ring-primary/40',
        disabled ? 'cursor-default opacity-70' : 'hover:-translate-y-1',
        isActive && 'ring-2 ring-primary/60'
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
          <Icon className="h-6 w-6 text-white" />
        </div>
        <Badge className={meta.className}>{meta.label}</Badge>
      </div>
      <div className="space-y-2">
        <p className="text-lg font-semibold text-white">{title}</p>
        <p className="text-sm text-white/80">{description}</p>
      </div>
      {!disabled && <span className="text-xs text-primary">点击查看示例</span>}
    </button>
  )
}

export default function FeaturesPage() {
  const [activeDemo, setActiveDemo] = useState<string | null>('ai-assistant')
  const [content, setContent] = useState('')

  const stats = useMemo(
    () => [
      { label: '已上线', value: totals.completed },
      { label: '开发中', value: totals['in-progress'] },
      { label: '规划中', value: totals.planned },
    ],
    []
  )

  const activeDemoInfo = useMemo(() => {
    switch (activeDemo) {
      case 'ai-assistant':
        return {
          title: 'AI 写作助手体验',
          description: '实时润色、情绪识别与灵感标签全部集成在一个界面里。',
          content: (
            <div className="space-y-4">
              <Textarea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="写点什么，看看 AI 会如何拓展……"
                className="min-h-[160px] resize-none rounded-2xl border border-white/10 bg-white/5 text-sm text-white placeholder:text-white/50"
              />
              <div className="glass-surface border border-white/10 p-4">
                <AIWritingAssistant content={content} onContentChange={setContent} />
              </div>
            </div>
          ),
        }
      case 'audio-recorder':
        return {
          title: '音频录制器',
          description: '自定义背景音乐与降噪参数，随时随地记录声音日记。',
          content: (
            <div className="glass-surface border border-white/10 p-6">
              <AudioRecorder
                maxDuration={60}
                withBackgroundMusic
                onRecordingComplete={(blob, duration) => console.log('录音完成', { blob, duration })}
              />
            </div>
          ),
        }
      case 'encryption':
        return {
          title: '端到端加密功能',
          description: '所有数据均采用 AES-256 + PBKDF2 加密，支持 WebAuthn 生物验证。',
          content: (
            <div className="glass-surface space-y-4 border border-white/10 p-6 text-sm text-white/85">
              <ul className="space-y-2">
                <li>· AES-256-GCM 加密算法</li>
                <li>· PBKDF2 密钥派生，100,000 次迭代</li>
                <li>· Web Crypto API 原生支持</li>
                <li>· WebAuthn 生物识别</li>
                <li>· 文件与多媒体同步加密</li>
              </ul>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline">试试文本加密</Button>
                <Button variant="outline">试试文件加密</Button>
                <Button variant="outline">体验生物认证</Button>
              </div>
            </div>
          ),
        }
      case 'habit-tracker':
        return {
          title: '习惯打卡助手',
          description: '结合情绪与创作数据的习惯追踪组件，即刻体验。',
          content: (
            <div className="glass-surface border border-white/10 p-6">
              <HabitTracker userId="demo-user" onWriteEntry={() => console.log('开始填写习惯记录')} />
            </div>
          ),
        }
      case 'time-capsule':
        return {
          title: '时间胶囊预览',
          description: '体验未来信件、提醒与统计面板，感受全新的记忆方式。',
          content: (
            <div className="glass-surface border border-white/10 p-6">
              <TimeCapsuleManager userId="demo-user" />
            </div>
          ),
        }
      case 'dashboard':
        return {
          title: '智能分析仪表盘',
          description: '创作时长、情绪趋势与灵感来源一屏掌握。',
          content: (
            <div className="glass-surface border border-white/10 p-6">
              <Dashboard userId="demo-user" />
            </div>
          ),
        }
      case 'theme-selector':
        return {
          title: '主题系统',
          description: '选择或自定义你的专属主题与字体风格。',
          content: (
            <div className="glass-surface border border-white/10 p-6">
              <ThemeSelector showCustomization />
            </div>
          ),
        }
      case 'map-view':
        return {
          title: '地理记忆',
          description: '在地图上标注创作足迹与难忘地点。',
          content: (
            <div className="glass-surface border border-white/10 p-6">
              <MapView
                userId="demo-user"
                onLocationSelect={(location) => console.log('选择地点', location)}
                onPlaceClick={(place) => console.log('点击地点', place)}
              />
            </div>
          ),
        }
      case 'share-card':
        return {
          title: '分享卡片生成器',
          description: '一键生成视觉卡片，让日记以更优雅的方式分享。',
          content: (
            <div className="glass-surface border border-white/10 p-6">
              <ShareCardGenerator
                initialTitle="今日亮点"
                initialContent="生活里那些被文字珍藏的光亮瞬间。"
                onShare={(platform, imageUrl) => console.log(`分享至 ${platform}`, imageUrl)}
              />
            </div>
          ),
        }
      default:
        return null
    }
  }, [activeDemo, content])

  return (
    <GlassLayout
      preset="hero"
      className="min-h-screen"
      contentClassName="flex flex-col gap-10"
      disableAnimations
    >
      <GlassSection
        title="功能中枢"
        description="浏览Tsuki的个人空间的核心能力，从 AI 创作到时间胶囊，随时探索正在上线与规划中的新功能。"
        glassStrength="soft"
      >
        <div className="grid gap-4 md:grid-cols-3">
          {stats.map((item) => (
            <div key={item.label} className="glass-surface border border-white/10 p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-white/60">{item.label}</p>
              <p className="mt-2 text-3xl font-semibold text-white">{item.value}</p>
            </div>
          ))}
          <div className="glass-surface border border-white/10 p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-white/60">总功能数</p>
            <p className="mt-2 text-3xl font-semibold text-white">{totals.total}</p>
          </div>
        </div>
      </GlassSection>

      <GlassSection
        title="功能分类"
        description="按照模块筛选功能并点击项查看详细示例。"
        actions={
          <Button variant="outline" size="sm" onClick={() => setActiveDemo('ai-assistant')}>
            查看 AI 示例
          </Button>
        }
      >
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="glass-surface flex w-full flex-wrap justify-start gap-2 border border-white/10 bg-white/5 p-1">
            <TabsTrigger value="all" className="rounded-full px-4 py-2 text-sm text-white data-[state=active]:bg-primary/80 data-[state=active]:text-white">
              全部
            </TabsTrigger>
            {FEATURE_CATEGORIES.map((category) => (
              <TabsTrigger
                key={category.category}
                value={category.category}
                className="rounded-full px-4 py-2 text-sm text-white data-[state=active]:bg-primary/80 data-[state=active]:text-white"
              >
                {category.category}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="all" className="space-y-0">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {FEATURE_CATEGORIES.flatMap((category) =>
                category.items.map((item) => (
                  <FeatureCard
                    key={`${category.category}-${item.title}`}
                    icon={category.icon}
                    title={item.title}
                    description={item.description}
                    status={item.status}
                    isActive={item.demo === activeDemo}
                    disabled={!item.demo}
                    onClick={item.demo ? () => setActiveDemo(item.demo!) : undefined}
                  />
                ))
              )}
            </div>
          </TabsContent>

          {FEATURE_CATEGORIES.map((category) => (
            <TabsContent key={category.category} value={category.category} className="space-y-0">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {category.items.map((item) => (
                  <FeatureCard
                    key={item.title}
                    icon={category.icon}
                    title={item.title}
                    description={item.description}
                    status={item.status}
                    isActive={item.demo === activeDemo}
                    disabled={!item.demo}
                    onClick={item.demo ? () => setActiveDemo(item.demo!) : undefined}
                  />
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </GlassSection>

      <GlassSection
        title={activeDemoInfo?.title ?? '选择一个功能示例'}
        description={
          activeDemoInfo?.description ?? '点击上方任意功能卡片即可查看实时示例或预览信息。'
        }
      >
        {activeDemoInfo ? (
          activeDemoInfo.content
        ) : (
          <div className="glass-surface border border-dashed border-white/20 p-10 text-center text-sm text-white/70">
            暂未选择功能示例。
          </div>
        )}
      </GlassSection>

      <GlassSection title="开发路线图" description="了解功能上线节奏，提前规划你的创作工作流。">
        <div className="space-y-6 text-sm text-white/80">
          <div className="glass-surface border border-white/10 p-6">
            <p className="text-white/70">近期迭代</p>
            <p className="mt-2 text-sm text-white/90">
              · AI 写作助手优化完成
              <br />· 音频录制与端到端加密已上线
              <br />· 情绪分析仪表盘已与日记模块联动
            </p>
          </div>
          <div className="glass-surface border border-white/10 p-6">
            <p className="text-white/70">下一阶段</p>
            <p className="mt-2 text-sm text-white/90">
              · 创作分析模块与年度报告
              <br />· 视频日记与图像编辑器
              <br />· 时间胶囊提醒增强与地理记忆联动
            </p>
          </div>
          <div className="glass-surface border border-white/10 p-6">
            <p className="text-white/70">远期规划</p>
            <p className="mt-2 text-sm text-white/90">
              · 模板商店与主题市场
              <br />· 私密协作空间与好友互换
              <br />· 自动配色与地点驱动的故事生成
            </p>
          </div>
        </div>
      </GlassSection>
    </GlassLayout>
  )
}
