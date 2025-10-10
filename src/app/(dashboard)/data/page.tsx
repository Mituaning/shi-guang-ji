import { Metadata, Viewport } from 'next'

import '@/styles/auth.css'

import { DataManager } from '@/components/data/DataManager'
import { OrbLayer } from '@/components/decorations/OrbLayer'
import { GlassSection } from '@/components/layout/GlassLayout'
import { DashboardLayout } from '@/components/layout/DashboardLayout'

export const metadata: Metadata = {
  title: '数据管理 | Tsuki的个人空间',
  description: '导出、导入和备份你的Tsuki的个人空间数据',
}

export const viewport: Viewport = {
  themeColor: '#14b8a6',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function DataPage() {
  return (
    <DashboardLayout>
      <div className="relative overflow-hidden rounded-[32px] bg-transparent app-gradient-bg px-4 py-10 sm:px-6 md:px-10">
        <OrbLayer preset="dashboard" className="z-0" disableAnimations />

        <div className="relative z-10 flex flex-col gap-10">
          <GlassSection
            title="数据管理中心"
            description="导出、导入与备份Tsuki的个人空间数据，保障重要内容安全。"
            glassStrength="soft"
          >
            <p className="text-sm text-muted-foreground md:text-base">
              支持 JSON/CSV 导出、备份恢复以及批量导入操作，请在操作前确保备份已完成并存储妥当。
            </p>
          </GlassSection>

          <GlassSection title="数据工具" description="选择需要的操作，完成数据管理任务。">
            <div className="glass-surface p-6">
              <DataManager />
            </div>
          </GlassSection>
        </div>
      </div>
    </DashboardLayout>
  )
}
