'use client'

import Link from 'next/link'

import '@/styles/auth.css'

import { Illustration3D } from '@/components/auth/Illustration3D'
import { OrbLayer } from '@/components/decorations/OrbLayer'
import { GlassLayout, GlassSection, GlassStack } from '@/components/layout/GlassLayout'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const codeExample = `<GlassLayout preset="dashboard">
  <GlassSection title="概览">
    <GlassStatCard ... />
  </GlassSection>
</GlassLayout>`

export default function GlassDemoPage() {
  return (
    <GlassLayout
      preset="hero"
      className="pb-24"
      illustration={<Illustration3D type="login" />}
      header={
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#5BA0F2] to-[#4A90E2]" />
            <span className="text-lg font-semibold text-gradient-primary">Glass UI Sandbox</span>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link href="/">返回首页</Link>
            </Button>
            <Button asChild className="btn-gradient">
              <Link href="/docs">查看文档</Link>
            </Button>
          </div>
        </div>
      }
      footer={
        <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground md:flex-row md:justify-between">
          <span>本页用于预览常见的玻璃化布局组合。</span>
          <span>使用 `.glass-surface`、`GlassSection`、`OrbLayer` 等工具即可快速复用设计语言。</span>
        </div>
      }
    >
      <div className="relative flex flex-col gap-10">
        <GlassSection
          title="玻璃化 Hero 示例"
          description="使用 GlassLayout + OrbLayer 构建的 Hero 区域，可搭配 Illustration3D 或自定义 SVG。"
          actions={
            <Button className="btn-gradient" size="lg">
              立即体验
            </Button>
          }
        >
          <div className="grid gap-6 md:grid-cols-2">
            <div className="glass-surface rounded-3xl border border-white/15 p-6 text-sm text-muted-foreground">
              <h3 className="text-lg font-semibold text-gradient-primary">为何选择玻璃化视觉？</h3>
              <p className="mt-3">・ 渐变与模糊背景塑造层次感，与核心品牌色保持一致。</p>
              <p>・ 可与既有组件快速组合，减少重复样式调整。</p>
              <p>・ OrbLayer 支持预设与动画，便于在不同页面复用。</p>
            </div>
            <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-white/5 p-10 text-sm text-muted-foreground">
              <OrbLayer preset="minimal" />
              <code className="relative z-10 block whitespace-pre-wrap text-xs text-white/90">{codeExample}</code>
            </div>
          </div>
        </GlassSection>

        <GlassStack
          sections={[
            {
              id: 'stat',
              title: '数据统计卡片',
              description: '展示 glass-surface + glow-shadow 构建指标卡的方式。',
              content: (
                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                  {[0, 1, 2, 3].map((index) => (
                    <div
                      key={index}
                      className={cn(
                        'glass-surface glow-shadow p-6 text-center transition-transform hover:-translate-y-1',
                        index % 2 === 0 && 'backdrop-saturate-150'
                      )}
                    >
                      <p className="text-sm text-muted-foreground">月度指标</p>
                      <p className="mt-3 text-3xl font-semibold text-gradient-primary">{24 + index}K</p>
                      <p className="mt-2 text-xs text-muted-foreground">较上月提升 {5 + index}%</p>
                    </div>
                  ))}
                </div>
              ),
            },
            {
              id: 'list',
              title: '列表 / 卡片布局',
              description: 'Content List 模板：统一的玻璃卡片与按钮风格。',
              content: (
                <div className="space-y-4">
                  {[0, 1, 2].map((index) => (
                    <div
                      key={index}
                      className="glass-surface flex flex-col gap-4 px-6 py-5 md:flex-row md:items-center md:justify-between"
                    >
                      <div>
                        <h3 className="text-lg font-medium text-gradient-primary">主题日记 {index + 1}</h3>
                        <p className="text-sm text-muted-foreground">
                          示例描述，用于展示玻璃卡片在列表项中的表现效果。
                        </p>
                      </div>
                      <div className="flex gap-3">
                        <Button variant="outline">查看详情</Button>
                        <Button className="btn-gradient">编辑</Button>
                      </div>
                    </div>
                  ))}
                </div>
              ),
            },
            {
              id: 'form',
              title: '表单区域',
              description: 'Form Settings 模板：借助 GlassSection 统一设置项样式。',
              content: (
                <form className="grid gap-6 md:grid-cols-2">
                  <div className="glass-surface p-6">
                    <label className="text-sm text-muted-foreground">昵称</label>
                    <input className="auth-input mt-2" defaultValue="时光记录者" />
                  </div>
                  <div className="glass-surface p-6">
                    <label className="text-sm text-muted-foreground">邮箱</label>
                    <input className="auth-input mt-2" defaultValue="demo@shiguang.app" />
                  </div>
                  <div className="glass-surface p-6 md:col-span-2">
                    <label className="text-sm text-muted-foreground">个人简介</label>
                    <textarea className="auth-input mt-2 h-24 resize-none" defaultValue="记录生活的每一刻。" />
                  </div>
                  <div className="md:col-span-2 flex justify-end gap-3">
                    <Button variant="outline">取消</Button>
                    <Button className="btn-gradient">保存设置</Button>
                  </div>
                </form>
              ),
            },
          ]}
        />
      </div>
    </GlassLayout>
  )
}
