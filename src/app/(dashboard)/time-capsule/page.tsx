'use client'

import '@/styles/auth.css'

import { OrbLayer } from '@/components/decorations/OrbLayer'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { GlassSection } from '@/components/layout/GlassLayout'
import { TimeCapsuleManager } from '@/components/timeCapsule/TimeCapsuleManager'
import { useAuthStore } from '@/stores/authStore'

export default function TimeCapsulePage() {
  const { user } = useAuthStore()
  const userId = user?.id ?? 'demo-user'

  return (
    <DashboardLayout>
      <div className="relative overflow-hidden rounded-[32px] app-gradient-bg px-4 py-10 sm:px-6 md:px-10">
        <OrbLayer preset="minimal" className="z-0" disableAnimations />

        <div className="relative z-10 flex flex-col gap-10">
          <GlassSection
            title="时间胶囊中心"
            description="把此刻的心情、期许与惊喜封存给未来，系统会在恰当的时刻提醒你开启。"
            glassStrength="soft"
          >
            <p className="text-sm text-muted-foreground md:text-base">
              支持未来信件、里程碑纪念与周年节点，多渠道提醒与统计总览帮助你管理所有的时光礼物。
            </p>
          </GlassSection>

          <TimeCapsuleManager userId={userId} />
        </div>
      </div>
    </DashboardLayout>
  )
}
