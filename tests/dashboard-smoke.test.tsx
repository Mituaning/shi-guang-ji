import React from 'react'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'

import DashboardPage from '@/app/(dashboard)/dashboard/page'
import { useAuthStore } from '@/stores/authStore'
import { useCheckInStore } from '@/stores/checkInStore'
import { useDiaryStore } from '@/stores/diaryStore'
import { useMediaStore } from '@/stores/mediaStore'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/',
}))

vi.mock('@/stores/authStore')

const checkInUtilsMock = vi.hoisted(() => ({
  getMonthlyCheckIns: vi.fn(() => 0),
  getStreakDays: vi.fn(() => 0),
  getMoodStats: vi.fn(() => ({})),
}))

vi.mock('@/stores/checkInStore', () => ({
  __esModule: true,
  useCheckInStore: vi.fn(),
  checkInUtils: checkInUtilsMock,
}))

vi.mock('@/stores/diaryStore')
vi.mock('@/stores/mediaStore')

describe('DashboardPage smoke', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    vi.mocked(useAuthStore).mockReturnValue({
      user: { id: 'u1', email: 'demo@example.com' },
      profile: { username: '测试用户' },
      initialized: true,
    })

    vi.mocked(useCheckInStore).mockReturnValue({
      checkIns: [],
      getCheckIns: vi.fn(),
    })

    checkInUtilsMock.getMonthlyCheckIns.mockReturnValue(0)
    checkInUtilsMock.getStreakDays.mockReturnValue(0)

    vi.mocked(useDiaryStore).mockReturnValue({
      diaries: [],
      getDiaries: vi.fn(),
    })

    vi.mocked(useMediaStore).mockReturnValue({
      mediaFiles: [],
      getMediaFiles: vi.fn(),
      uploading: false,
    })
  })

  it('renders dashboard hero and quick actions', async () => {
    render(<DashboardPage />)

    await waitFor(() => {
      expect(screen.getByText(/欢迎回来/)).toBeInTheDocument()
    })

    expect(screen.queryAllByText('今日打卡').length).toBeGreaterThan(0)
    expect(screen.queryAllByText('写一篇日记').length).toBeGreaterThan(0)
  })
})
