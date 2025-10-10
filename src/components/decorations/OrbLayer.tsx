import type { CSSProperties } from 'react'

import { cn } from '@/lib/utils'

type OrbSize = 'sm' | 'md' | 'lg'
type OrbVariant = 'primary' | 'secondary' | 'tertiary'

type OrbPreset = 'minimal' | 'hero' | 'dashboard' | 'diary' | 'media'

interface OrbConfig {
  size: OrbSize
  variant?: OrbVariant
  animate?: 'float' | 'pulse'
  style?: CSSProperties
  className?: string
}

const PRESETS: Record<OrbPreset, OrbConfig[]> = {
  minimal: [
    { size: 'md', variant: 'primary', animate: 'float', style: { top: '10%', left: '5%' } },
    { size: 'sm', variant: 'secondary', animate: 'pulse', style: { bottom: '18%', right: '12%' } },
  ],
  hero: [
    { size: 'lg', variant: 'primary', animate: 'float', style: { top: '-8%', right: '-6%' } },
    { size: 'md', variant: 'secondary', animate: 'pulse', style: { bottom: '12%', left: '4%' } },
    { size: 'sm', variant: 'tertiary', animate: 'float', style: { top: '24%', left: '18%' } },
  ],
  dashboard: [
    { size: 'lg', variant: 'secondary', animate: 'float', style: { top: '-12%', left: '40%' } },
    { size: 'md', variant: 'primary', animate: 'pulse', style: { bottom: '10%', right: '5%' } },
    { size: 'sm', variant: 'tertiary', animate: 'float', style: { top: '30%', right: '18%' } },
    { size: 'sm', variant: 'primary', animate: 'pulse', style: { bottom: '28%', left: '12%' } },
  ],
  diary: [
    { size: 'md', variant: 'primary', animate: 'float', style: { top: '6%', left: '8%' } },
    { size: 'sm', variant: 'secondary', animate: 'pulse', style: { top: '32%', right: '16%' } },
    { size: 'md', variant: 'tertiary', animate: 'float', style: { bottom: '16%', left: '20%' } },
  ],
  media: [
    { size: 'lg', variant: 'primary', animate: 'float', style: { top: '-16%', right: '-10%' } },
    { size: 'md', variant: 'secondary', animate: 'pulse', style: { bottom: '18%', right: '12%' } },
    { size: 'sm', variant: 'tertiary', animate: 'float', style: { top: '22%', left: '14%' } },
  ],
}

interface OrbLayerProps {
  preset?: OrbPreset
  className?: string
  disableAnimations?: boolean
  customOrbs?: OrbConfig[]
}

export function OrbLayer({
  preset = 'minimal',
  className,
  disableAnimations = false,
  customOrbs,
}: OrbLayerProps) {
  const orbs = customOrbs ?? PRESETS[preset] ?? PRESETS.minimal

  return (
    <div className={cn('pointer-events-none absolute inset-0', className)} aria-hidden>
      {orbs.map((orb, index) => (
        <span
          key={`${orb.size}-${index}`}
          className={cn(
            'orb',
            orb.className,
            !disableAnimations && orb.animate ? undefined : 'animate-none'
          )}
          data-size={orb.size}
          data-variant={orb.variant}
          data-animate={disableAnimations ? undefined : orb.animate}
          style={orb.style}
        />
      ))}
    </div>
  )
}

export type { OrbLayerProps, OrbPreset, OrbConfig }
