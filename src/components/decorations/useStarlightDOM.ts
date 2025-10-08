import { useEffect } from 'react'
import type { StarlightConfig } from './types'
import { mountStarlight } from './dom/starlight'

export function useStarlightDOM(
  container: React.RefObject<HTMLDivElement>,
  cfg: StarlightConfig,
) {
  const { enabled, density } = cfg

  useEffect(() => {
    const el = container.current
    if (!el) return
    const cleanup = mountStarlight(el, { enabled, density })
    return () => cleanup && cleanup()
  }, [container, density, enabled])
}

