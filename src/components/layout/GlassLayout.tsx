'use client'

import { ReactNode } from 'react'

import { cn } from '@/lib/utils'
import { OrbLayer, type OrbPreset } from '@/components/decorations/OrbLayer'

interface GlassLayoutProps {
  children: ReactNode
  className?: string
  contentClassName?: string
  illustration?: ReactNode
  header?: ReactNode
  footer?: ReactNode
  preset?: OrbPreset
  disableOrbs?: boolean
  disableAnimations?: boolean
}

export function GlassLayout({
  children,
  className,
  contentClassName,
  illustration,
  header,
  footer,
  preset = 'hero',
  disableOrbs = false,
  disableAnimations = false,
}: GlassLayoutProps) {
  return (
    <div className={cn('relative min-h-screen w-full overflow-hidden app-gradient-bg', className)}>
      {!disableOrbs && (
        <OrbLayer
          preset={preset}
          disableAnimations={disableAnimations}
          className="z-0"
        />
      )}

      {illustration && (
        <div className="pointer-events-none absolute inset-y-0 right-12 hidden xl:flex xl:items-center">
          <div className="relative h-[520px] w-[520px] max-w-full">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/25 to-white/5 blur-3xl" />
            <div className="relative h-full w-full drop-shadow-[0_30px_80px_rgba(90,110,255,0.45)]">
              {illustration}
            </div>
          </div>
        </div>
      )}

      {header && (
        <div className="relative z-10 px-6 pt-10 md:px-10">
          {header}
        </div>
      )}

      <main
        className={cn(
          'relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 pb-16 pt-16 md:px-10',
          contentClassName
        )}
      >
        {children}
      </main>

      {footer && (
        <div className="relative z-10 px-6 pb-10 md:px-10">
          {footer}
        </div>
      )}
    </div>
  )
}

interface GlassSectionProps {
  children: ReactNode
  title?: ReactNode
  description?: ReactNode
  actions?: ReactNode
  className?: string
  contentClassName?: string
  glassStrength?: 'default' | 'soft'
}

export function GlassSection({
  children,
  title,
  description,
  actions,
  className,
  contentClassName,
  glassStrength = 'default',
}: GlassSectionProps) {
  return (
    <section className={cn('relative', className)}>
      <div
        className={cn('glass-surface gradient-outline overflow-hidden')}
        data-layer={glassStrength === 'soft' ? 'soft' : undefined}
      >
        <div className="relative z-10 flex flex-col gap-4 p-8 md:p-10">
          {(title || description || actions) && (
            <>
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="space-y-2">
                  {title && <h2 className="text-2xl font-semibold text-gradient-primary md:text-3xl">{title}</h2>}
                  {description && (
                    <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
                      {description}
                    </p>
                  )}
                </div>
                {actions && <div className="flex items-center gap-3">{actions}</div>}
              </div>
              <span className="h-px w-full bg-white/40 mix-blend-overlay" aria-hidden />
            </>
          )}

          <div className={cn('flex flex-col gap-6', contentClassName)}>{children}</div>
        </div>
      </div>
    </section>
  )
}

export interface GlassStackProps {
  sections: Array<{
    id: string
    title: ReactNode
    description?: ReactNode
    content: ReactNode
    actions?: ReactNode
  }>
  sectionClassName?: string
}

export function GlassStack({ sections, sectionClassName }: GlassStackProps) {
  return (
    <div className="flex flex-col gap-10">
      {sections.map((section) => (
        <GlassSection
          key={section.id}
          title={section.title}
          description={section.description}
          actions={section.actions}
          className={sectionClassName}
        >
          {section.content}
        </GlassSection>
      ))}
    </div>
  )
}

export type { GlassLayoutProps, GlassSectionProps }
