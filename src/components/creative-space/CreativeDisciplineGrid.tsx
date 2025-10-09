import Link from 'next/link'
import type { ComponentType } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  CreativeDisciplineSummary,
  CreativeDiscipline,
  CREATIVE_DISCIPLINE_LABEL,
} from '@/types/creative'
import { Music2, Palette, PenTool, ArrowRight } from 'lucide-react'

const disciplineIcons: Record<CreativeDiscipline, ComponentType<{ className?: string }>> = {
  music: Music2,
  visual: Palette,
  literature: PenTool,
}

interface CreativeDisciplineGridProps {
  disciplines: CreativeDisciplineSummary[]
}

export function CreativeDisciplineGrid({ disciplines }: CreativeDisciplineGridProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {disciplines.map(discipline => {
        const Icon = disciplineIcons[discipline.id]
        return (
          <Card key={discipline.id} className="flex flex-col border-white/10 bg-white/5 text-white">
            <CardHeader className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <CardTitle>{discipline.name}</CardTitle>
                    <p className="text-xs text-white/60">
                      {CREATIVE_DISCIPLINE_LABEL[discipline.id]}
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-sm leading-6 text-white/70">
                {discipline.description}
              </p>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {discipline.highlights.map(item => (
                  <Badge key={item} variant="outline" className="border-white/30 text-xs text-white">
                    {item}
                  </Badge>
                ))}
              </div>
              <div className="flex justify-between pt-2">
                <Button asChild variant="secondary" className="gap-2 bg-white/15 text-white hover:bg-white/25">
                  <Link href={discipline.href}>
                    {discipline.ctaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
