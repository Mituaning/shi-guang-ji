'use client'

import type { PropsWithChildren } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Sparkles } from 'lucide-react'

import '@/styles/auth.css'

import { OrbLayer } from '@/components/decorations/OrbLayer'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { label: '创意概览', href: '/creative-space' },
  { label: '音乐工作台', href: '/creative-space/music' },
  { label: '视觉画板', href: '/creative-space/visual' },
  { label: '文字创作', href: '/creative-space/literature' },
]

export function CreativeSpaceLayout({ children }: PropsWithChildren) {
  const pathname = usePathname()

  return (
    <div className="relative min-h-screen app-gradient-bg overflow-hidden">
      <OrbLayer preset="hero" className="z-0" disableAnimations />

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="sticky top-0 z-20 border-b border-border/60 bg-background/70 backdrop-blur">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
            <div className="flex items-center gap-3">
              <Button asChild variant="ghost" size="sm" className="gap-2 text-sm">
                <Link href="/dashboard">
                  <ArrowLeft className="h-4 w-4" />
                  返回仪表盘
                </Link>
              </Button>
              <div className="hidden h-8 w-px bg-border sm:block" />
              <div className="flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-muted-foreground">
                <Sparkles className="h-4 w-4 text-primary" />
                CREATIVE SPACE
              </div>
            </div>

            <nav className="hidden items-center gap-2 sm:flex">
              {NAV_ITEMS.map(item => {
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'rounded-full px-4 py-2 text-sm transition-colors',
                      isActive
                        ? 'btn-gradient text-white shadow-sm'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
                    )}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </nav>
            <Button asChild variant="ghost" size="sm" className="gap-2 sm:hidden">
              <Link href="/creative-space/music">
                <Sparkles className="h-4 w-4" />
                音乐工作台
              </Link>
            </Button>
          </div>
        </header>

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="mx-auto w-full max-w-6xl px-6 py-12"
            >
              <div className="space-y-12">{children}</div>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
