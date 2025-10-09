import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CreativeResource, CREATIVE_DISCIPLINE_LABEL } from '@/types/creative'
import { ExternalLink, Play, Rocket } from 'lucide-react'

const formatLabel: Record<CreativeResource['format'], string> = {
  article: '指南',
  video: '视频课',
  kit: '工具包',
  challenge: '挑战',
}

interface CreativeResourceSpotlightProps {
  resources: CreativeResource[]
}

export function CreativeResourceSpotlight({ resources }: CreativeResourceSpotlightProps) {
  return (
    <Card className="border-white/10 bg-white/5 text-white">
      <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <CardTitle>灵感学习中心</CardTitle>
          <p className="text-sm text-white/70">
            精选微课程、挑战与工具包，帮助你快速提升创作力。
          </p>
        </div>
        <Button variant="outline" size="sm" className="gap-2 border-white/40 text-white hover:bg-white/10">
          <Play className="h-4 w-4" />
          浏览全部资源
        </Button>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {resources.map(resource => (
          <div key={resource.id} className="flex h-full flex-col justify-between rounded-lg border border-white/10 bg-black/20 p-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="bg-white/15 text-white">
                  {formatLabel[resource.format]}
                </Badge>
                <Badge variant="outline" className="border-white/40 text-xs text-white">
                  {resource.discipline === 'multi'
                    ? '跨媒介'
                    : CREATIVE_DISCIPLINE_LABEL[resource.discipline]}
                </Badge>
              </div>
              <h3 className="text-base font-semibold">{resource.title}</h3>
              <p className="text-sm leading-6 text-white/70">
                {resource.description}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs text-white/60">
              {resource.durationMinutes ? (
                <span>约 {resource.durationMinutes} 分钟</span>
              ) : (
                <span>按需使用</span>
              )}
              <Button variant="ghost" size="sm" className="gap-1 text-xs text-white/80 hover:text-white">
                {resource.format === 'challenge' ? (
                  <Rocket className="h-3.5 w-3.5" />
                ) : (
                  <ExternalLink className="h-3.5 w-3.5" />
                )}
                查看详情
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
