import type { Metadata } from 'next'
import { CreativeSpaceLayout } from '@/components/creative-space/CreativeSpaceLayout'

export const metadata: Metadata = {
  title: '创意空间 · 沉浸式创作工作台',
  description:
    '进入独立的创意空间，快速切换音乐、美术、文字工作台，串联灵感、模板与资源。',
}

export default function CreativeSpaceRootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <CreativeSpaceLayout>{children}</CreativeSpaceLayout>
}
