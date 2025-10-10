import { Metadata, Viewport } from 'next'

import '@/styles/auth.css'

import { OptimizedDashboard } from '@/components/analytics/OptimizedDashboard'
import { OrbLayer } from '@/components/decorations/OrbLayer'
import { GlassSection } from '@/components/layout/GlassLayout'
import { DashboardLayout } from '@/components/layout/DashboardLayout'

export const metadata: Metadata = {
  title: '统计分析 | Tsuki的个人空间',
  description: '深入了解你的写作习惯、成长轨迹和成就进度',
}

export const viewport: Viewport = {
  themeColor: '#14b8a6',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function StatsPage() {
  return (
    <DashboardLayout>
      <div className="relative overflow-hidden rounded-[32px] bg-transparent app-gradient-bg px-4 py-10 sm:px-6 md:px-10">
        <OrbLayer preset="dashboard" className="z-0" />

        <div className="relative z-10 flex flex-col gap-10">
          <GlassSection
            title="统计分析"
            description="纵览日记、心情与创作数据，掌握自己的成长节奏。"
            glassStrength="soft"
          >
            <p className="text-sm text-muted-foreground md:text-base">
              支持周期切换、数据导出与智能洞察，帮助你从多维度了解过去的创作状态。
            </p>
          </GlassSection>

          <GlassSection title="数据面板" description="从概览到图表，再到智能洞察，全方位查看关键指标。">
            <div className="glass-surface p-6">
              <OptimizedDashboard userId="current-user" />
            </div>
          </GlassSection>
        </div>
      </div>
    </DashboardLayout>
  )
}
