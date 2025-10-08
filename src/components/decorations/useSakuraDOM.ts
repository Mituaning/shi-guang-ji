import { useEffect } from 'react'
import type { SakuraConfig } from './types'
import { mountSakura } from './dom/sakura'

export function useSakuraDOM(
  container: React.RefObject<HTMLDivElement>,
  cfg: SakuraConfig,
) {
  const { enabled, density, speed, butterfliesEnabled, butterfliesCount } = cfg

  useEffect(() => {
    const el = container.current
    if (!el) return
    const cleanup = mountSakura(el, {
      enabled,
      density,
      speed,
      butterfliesEnabled,
      butterfliesCount,
    })
    return () => cleanup && cleanup()
  }, [butterfliesCount, butterfliesEnabled, container, density, enabled, speed])
}

