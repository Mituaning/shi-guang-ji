'use client'

import type { PropsWithChildren } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Sparkles } from 'lucide-react'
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
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#130E33] via-[#0B1028] to-[#05070F] text-white">
      <div className="pointer-events-none absolute -left-20 top-10 h-96 w-96 rounded-full bg-primary/40 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[480px] w-[480px] rounded-full bg-blue-400/30 blur-[220px]" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="sticky top-0 z-20 border-b border-white/10 bg-black/40 backdrop-blur">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
            <div className="flex items-center gap-3">
              <Button asChild variant="ghost" size="sm" className="gap-2 text-sm text-white/80">
                <Link href="/dashboard">
                  <ArrowLeft className="h-4 w-4" />
                  返回仪表盘
                </Link>
              </Button>
              <div className="hidden h-8 w-px bg-white/10 sm:block" />
              <div className="flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-white/70">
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
                        ? 'bg-white/15 text-white shadow-sm'
                        : 'text-white/70 hover:bg-white/10 hover:text-white'
                    )}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </nav>
            <Button asChild variant="ghost" size="sm" className="gap-2 text-white/80 hover:text-white sm:hidden">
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
              <div className="space-y-12 text-white">
                {children}
              </div>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
