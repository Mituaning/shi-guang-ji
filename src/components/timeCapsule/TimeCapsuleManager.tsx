'use client'

import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Calendar as CalendarIcon,
  Clock,
  Gift,
  Heart,
  Hourglass,
  Lock,
  Mail,
  Plus,
  Send,
  Sparkles,
  Star,
  Timer,
  Trash2,
  Unlock,
} from 'lucide-react'
import { format, formatDistanceToNow, isPast } from 'date-fns'
import { zhCN } from 'date-fns/locale'

import { GlassSection } from '@/components/layout/GlassLayout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { timeCapsuleService, type TimeCapsuleData } from '@/services/timeCapsule'

type CapsuleStatistics = {
  total: number
  opened: number
  pending: number
  upcoming30Days: number
  typeDistribution: Record<string, number>
  averageDaysToOpen: number
}

type CapsuleTab = 'all' | 'openable' | 'upcoming' | 'opened'

const TAB_META: Record<CapsuleTab, { label: string; description: string }> = {
  all: { label: '全部', description: '浏览全部时间胶囊，掌握整体进度。' },
  openable: { label: '可开启', description: '已经到达开启时间，可以立即开启的胶囊。' },
  upcoming: { label: '即将到期', description: '30 天内即将开启的胶囊，便于提前准备。' },
  opened: { label: '已开启', description: '已经开启过的胶囊，随时回顾回忆。' },
}

const TYPE_META: Record<TimeCapsuleData['type'], { label: string; badge: string; icon: typeof Mail } | undefined> = {
  'future-letter': {
    label: '未来信件',
    badge: 'bg-sky-500/80 text-white',
    icon: Mail,
  },
  milestone: {
    label: '里程碑',
    badge: 'bg-amber-500/80 text-white',
    icon: Star,
  },
  anniversary: {
    label: '纪念日',
    badge: 'bg-pink-500/80 text-white',
    icon: Heart,
  },
  custom: {
    label: '自定义',
    badge: 'bg-purple-500/80 text-white',
    icon: Gift,
  },
}

interface TimeCapsuleManagerProps {
  userId: string
}

export function TimeCapsuleManager({ userId }: TimeCapsuleManagerProps) {
  const [capsules, setCapsules] = useState<TimeCapsuleData[]>([])
  const [openableCapsules, setOpenableCapsules] = useState<TimeCapsuleData[]>([])
  const [upcomingCapsules, setUpcomingCapsules] = useState<TimeCapsuleData[]>([])
  const [statistics, setStatistics] = useState<CapsuleStatistics | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [selectedCapsule, setSelectedCapsule] = useState<TimeCapsuleData | null>(null)
  const [activeTab, setActiveTab] = useState<CapsuleTab>('all')

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    type: 'future-letter' as TimeCapsuleData['type'],
    openDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    recipientEmail: '',
    message: '',
  })

  useEffect(() => {
    loadCapsules()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId])

  const loadCapsules = async () => {
    const [all, openable, upcoming, stats] = await Promise.all([
      timeCapsuleService.getAllCapsules(userId),
      timeCapsuleService.getOpenableCapsules(userId),
      timeCapsuleService.getUpcomingCapsules(userId),
      timeCapsuleService.getStatistics(userId),
    ])

    setCapsules(all)
    setOpenableCapsules(openable)
    setUpcomingCapsules(upcoming)
    setStatistics(stats)
  }

  const handleCreate = async () => {
    if (!formData.title || !formData.content) {
      alert('请填写标题和内容')
      return
    }

    try {
      await timeCapsuleService.createCapsule({
        userId,
        ...formData,
      })

      setFormData({
        title: '',
        content: '',
        type: 'future-letter',
        openDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        recipientEmail: '',
        message: '',
      })

      setShowCreateForm(false)
      await loadCapsules()
    } catch (error: unknown) {
      alert(error instanceof Error ? error.message : '创建时间胶囊失败')
    }
  }

  const handleOpen = async (capsuleId: string) => {
    try {
      const opened = await timeCapsuleService.openCapsule(userId, capsuleId)
      if (opened) {
        setSelectedCapsule(opened)
        await loadCapsules()
      }
    } catch (error: unknown) {
      alert(error instanceof Error ? error.message : '开启时间胶囊失败')
    }
  }

  const handleDelete = async (capsuleId: string) => {
    if (!confirm('确定要删除这个时间胶囊吗？')) return

    try {
      await timeCapsuleService.deleteCapsule(userId, capsuleId)
      await loadCapsules()
    } catch (error: unknown) {
      alert(error instanceof Error ? error.message : '删除时间胶囊失败')
    }
  }

  const filteredCapsules = useMemo(() => {
    switch (activeTab) {
      case 'openable':
        return openableCapsules
      case 'upcoming':
        return upcomingCapsules
      case 'opened':
        return capsules.filter((capsule) => capsule.isOpened)
      default:
        return capsules
    }
  }, [activeTab, capsules, openableCapsules, upcomingCapsules])

  const typeBadges = useMemo(() => {
    if (!statistics) return [] as Array<{ label: string; count: number }>
    return Object.entries(statistics.typeDistribution)
      .map(([type, count]) => ({
        label: TYPE_META[type as TimeCapsuleData['type']]?.label ?? '其他',
        count,
      }))
      .sort((a, b) => b.count - a.count)
  }, [statistics])

  const renderCreateForm = () => (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
    >
      <GlassSection
        title="创建时间胶囊"
        description="写给未来的自己或重要的人，设定开启时间并配置提醒。"
        className="overflow-visible"
      >
        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="glass-surface space-y-4 p-6">
            <div>
              <label className="text-sm font-medium text-gradient-primary">标题</label>
              <Input
                value={formData.title}
                onChange={(event) => setFormData({ ...formData, title: event.target.value })}
                placeholder="给时间胶囊起一个名字"
                className="mt-2"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gradient-primary">内容</label>
              <Textarea
                value={formData.content}
                onChange={(event) => setFormData({ ...formData, content: event.target.value })}
                placeholder="写下你想对未来说的话、回顾的瞬间或想保留的心情..."
                rows={8}
                className="mt-2"
              />
            </div>
          </div>

          <div className="glass-surface space-y-4 p-6">
            <div>
              <label className="text-sm font-medium text-gradient-primary">胶囊类型</label>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {(['future-letter', 'milestone', 'anniversary', 'custom'] as const).map((type) => {
                  const meta = TYPE_META[type] ?? TYPE_META['custom']!
                  const Icon = meta.icon
                  const isActive = formData.type === type
                  return (
                    <Button
                      key={type}
                      type="button"
                      variant={isActive ? 'default' : 'outline'}
                      className={cn(
                        'h-auto flex flex-col items-start gap-2 rounded-xl border-white/20 bg-white/5 px-4 py-3 text-left text-sm transition-all',
                        isActive && 'btn-gradient text-white'
                      )}
                      onClick={() => setFormData({ ...formData, type })}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{meta.label}</span>
                    </Button>
                  )
                })}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gradient-primary">开启日期</label>
              <div className="mt-2 flex items-center gap-3">
                <CalendarIcon className="h-4 w-4 text-primary" />
                <Input
                  type="date"
                  value={format(formData.openDate, 'yyyy-MM-dd')}
                  min={format(new Date(Date.now() + 24 * 60 * 60 * 1000), 'yyyy-MM-dd')}
                  onChange={(event) =>
                    setFormData({ ...formData, openDate: new Date(event.target.value) })
                  }
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                约在 {formatDistanceToNow(formData.openDate, { addSuffix: true, locale: zhCN })} 开启
              </p>
            </div>

            <div>
              <label className="text-sm font-medium text-gradient-primary">开启提醒邮箱（可选）</label>
              <Input
                type="email"
                value={formData.recipientEmail}
                onChange={(event) => setFormData({ ...formData, recipientEmail: event.target.value })}
                placeholder="example@email.com"
                className="mt-2"
              />
              <p className="mt-1 text-xs text-muted-foreground">填写后将在开启前发送提醒邮件。</p>
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setShowCreateForm(false)}>
                取消
              </Button>
              <Button type="button" onClick={handleCreate} className="btn-gradient">
                <Send className="mr-2 h-4 w-4" />
                创建胶囊
              </Button>
            </div>
          </div>
        </div>
      </GlassSection>
    </motion.div>
  )

  const renderCapsuleCard = (capsule: TimeCapsuleData) => {
    const meta = TYPE_META[capsule.type] ?? TYPE_META['custom']!
    const Icon = meta.icon
    const isOpenable = isPast(new Date(capsule.openDate)) && !capsule.isOpened
    const isOpened = capsule.isOpened

    return (
      <motion.div
        key={capsule.id}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.01 }}
      >
        <Card
          className={cn(
            'relative overflow-hidden border border-white/10 bg-white/5 backdrop-blur glass-surface',
            isOpenable && 'ring-2 ring-emerald-400/70'
          )}
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/40 via-white/40 to-primary/40" />

          <CardHeader className="flex flex-col gap-3 pb-2">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-white/10 p-3 text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-lg text-white">{capsule.title}</CardTitle>
                  <CardDescription>
                    创建于 {format(new Date(capsule.createdAt), 'yyyy年M月d日', { locale: zhCN })}
                  </CardDescription>
                </div>
              </div>
              <Badge className={meta.badge}>{meta.label}</Badge>
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              {isOpened ? (
                <span>已于 {format(new Date(capsule.openDate), 'yyyy年M月d日', { locale: zhCN })} 开启</span>
              ) : (
                <span>
                  {formatDistanceToNow(new Date(capsule.openDate), { addSuffix: true, locale: zhCN })} 开启
                </span>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-4 pt-0">
            {isOpened && (
              <div className="rounded-lg bg-white/8 p-4 text-sm text-white/90">
                <p className="whitespace-pre-wrap leading-relaxed">{capsule.content}</p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              {isOpenable && !isOpened && (
                <Button size="sm" onClick={() => handleOpen(capsule.id)} className="btn-gradient gap-1">
                  <Unlock className="h-4 w-4" />
                  开启胶囊
                </Button>
              )}

              {isOpened && (
                <Button size="sm" variant="outline" onClick={() => setSelectedCapsule(capsule)}>
                  查看全文
                </Button>
              )}

              {!isOpened && (
                <Button size="sm" variant="ghost" onClick={() => handleDelete(capsule.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    )
  }

  const renderCapsuleGrid = () => {
    if (filteredCapsules.length === 0) {
      return (
        <div className="glass-surface flex flex-col items-center gap-3 px-10 py-12 text-center text-sm text-muted-foreground">
          <Sparkles className="h-6 w-6 text-primary" />
          <p>当前筛选条件下暂时没有时间胶囊，可以尝试创建一个新的故事。</p>
        </div>
      )
    }

    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredCapsules.map((capsule) => renderCapsuleCard(capsule))}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-10">
      <GlassSection
        title="时间胶囊总览"
        description="管理写给未来的信件、里程碑与纪念日，自动追踪开启进度与提醒安排。"
        glassStrength="soft"
        actions={
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              className="btn-gradient gap-2"
              onClick={() => setShowCreateForm((prev) => !prev)}
            >
              <Plus className="h-4 w-4" />
              {showCreateForm ? '收起创建面板' : '新建时间胶囊'}
            </Button>
          </div>
        }
      >
        {statistics ? (
          <>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Card className="glass-surface">
                <CardHeader className="flex flex-row items-start justify-between">
                  <div>
                    <CardDescription>累计胶囊</CardDescription>
                    <CardTitle className="text-3xl text-white">{statistics.total}</CardTitle>
                  </div>
                  <Sparkles className="h-6 w-6 text-primary" />
                </CardHeader>
              </Card>
              <Card className="glass-surface">
                <CardHeader className="flex flex-row items-start justify-between">
                  <div>
                    <CardDescription>已开启</CardDescription>
                    <CardTitle className="text-3xl text-white">{statistics.opened}</CardTitle>
                  </div>
                  <Unlock className="h-6 w-6 text-primary" />
                </CardHeader>
              </Card>
              <Card className="glass-surface">
                <CardHeader className="flex flex-row items-start justify-between">
                  <div>
                    <CardDescription>等待开启</CardDescription>
                    <CardTitle className="text-3xl text-white">{statistics.pending}</CardTitle>
                  </div>
                  <Lock className="h-6 w-6 text-primary" />
                </CardHeader>
              </Card>
              <Card className="glass-surface">
                <CardHeader className="flex flex-row items-start justify-between">
                  <div>
                    <CardDescription>30 天内提醒</CardDescription>
                    <CardTitle className="text-3xl text-white">{statistics.upcoming30Days}</CardTitle>
                  </div>
                  <Timer className="h-6 w-6 text-primary" />
                </CardHeader>
              </Card>
            </div>

            {typeBadges.length > 0 && (
              <div className="flex flex-wrap gap-2 text-xs text-white/80">
                {typeBadges.map((item) => (
                  <Badge key={item.label} variant="outline" className="border-white/30 text-white/80">
                    {item.label} · {item.count}
                  </Badge>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="glass-surface flex items-center justify-center px-10 py-12 text-sm text-muted-foreground">
            正在加载时间胶囊数据...
          </div>
        )}
      </GlassSection>

      <AnimatePresence>{showCreateForm && renderCreateForm()}</AnimatePresence>

      {(openableCapsules.length > 0 || upcomingCapsules.length > 0) && (
        <GlassSection
          title="提醒与倒计时"
          description="查看可以立即开启的胶囊与即将到来的惊喜安排。"
        >
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="glass-surface">
              <CardHeader className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-white">可立即开启</CardTitle>
                  <CardDescription>已经到达开启日期的胶囊</CardDescription>
                </div>
                <Unlock className="h-6 w-6 text-primary" />
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                {openableCapsules.length === 0 ? (
                  <p className="text-xs">暂时没有可以开启的胶囊。</p>
                ) : (
                  openableCapsules.slice(0, 3).map((capsule) => (
                    <div key={capsule.id} className="glass-surface border border-white/10 px-4 py-3">
                      <p className="font-medium text-white">{capsule.title}</p>
                      <p className="text-xs text-muted-foreground">
                        创建于 {format(new Date(capsule.createdAt), 'yyyy年M月d日', { locale: zhCN })}
                      </p>
                      <Button size="sm" className="mt-3 btn-gradient" onClick={() => handleOpen(capsule.id)}>
                        开启胶囊
                      </Button>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="glass-surface">
              <CardHeader className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-white">即将到期</CardTitle>
                  <CardDescription>未来 30 天内需要关注的胶囊</CardDescription>
                </div>
                <Hourglass className="h-6 w-6 text-primary" />
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                {upcomingCapsules.length === 0 ? (
                  <p className="text-xs">未来 30 天内没有即将开启的胶囊。</p>
                ) : (
                  upcomingCapsules.slice(0, 4).map((capsule) => (
                    <div key={capsule.id} className="glass-surface border border-white/10 px-4 py-3">
                      <p className="font-medium text-white">{capsule.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(capsule.openDate), { addSuffix: true, locale: zhCN })} 开启
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </GlassSection>
      )}

      <GlassSection
        title="时间胶囊列表"
        description={TAB_META[activeTab].description}
        actions={
          <div className="flex flex-wrap gap-2">
            {(Object.keys(TAB_META) as CapsuleTab[]).map((tab) => (
              <Button
                key={tab}
                size="sm"
                variant={activeTab === tab ? 'default' : 'outline'}
                className={cn('px-4', activeTab === tab && 'btn-gradient text-white')}
                onClick={() => setActiveTab(tab)}
              >
                {TAB_META[tab].label}
              </Button>
            ))}
          </div>
        }
      >
        {renderCapsuleGrid()}
      </GlassSection>

      <AnimatePresence>
        {selectedCapsule && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/70 backdrop-blur"
            onClick={() => setSelectedCapsule(null)}
          >
            <motion.div
              initial={{ scale: 0.92, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: -10 }}
              className="absolute left-1/2 top-1/2 w-full max-w-2xl -translate-x-1/2 -translate-y-1/2"
              onClick={(event) => event.stopPropagation()}
            >
              <Card className="glass-surface overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-2xl text-white">{selectedCapsule.title}</CardTitle>
                  <CardDescription>
                    开启于 {format(new Date(selectedCapsule.openDate), 'yyyy年M月d日', { locale: zhCN })}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 text-sm text-white/90">
                  <div className="whitespace-pre-wrap leading-relaxed">{selectedCapsule.content}</div>
                  <div className="flex justify-end">
                    <Button onClick={() => setSelectedCapsule(null)}>关闭</Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default TimeCapsuleManager
