import { render, screen, waitFor } from '@testing-library/react'
import DashboardPage from '@/app/(dashboard)/dashboard/page'
import { useAuthStore } from '@/stores/authStore'
import { useCheckInStore } from '@/stores/checkInStore'
import { useDiaryStore } from '@/stores/diaryStore'
import { useMediaStore } from '@/stores/mediaStore'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() })
}))

vi.mock('@/stores/authStore')
vi.mock('@/stores/checkInStore')
vi.mock('@/stores/diaryStore')
vi.mock('@/stores/mediaStore')

describe('DashboardPage smoke', () => {
  beforeEach(() => {
    vi.resetAllMocks()

    ;(useAuthStore as unknown as vi.Mock).mockReturnValue({
      user: { id: 'u1', email: 'demo@example.com' },
      profile: { username: '测试用户' },
      initialized: true
    })

    ;(useCheckInStore as unknown as vi.Mock).mockReturnValue({
      checkIns: [],
      getCheckIns: vi.fn()
    })

    ;(useDiaryStore as unknown as vi.Mock).mockReturnValue({
      diaries: [],
      getDiaries: vi.fn()
    })

    ;(useMediaStore as unknown as vi.Mock).mockReturnValue({
      mediaFiles: [],
      getMediaFiles: vi.fn(),
      uploading: false
    })
  })

  it('renders core widgets', async () => {
    render(<DashboardPage />)

    await waitFor(() => {
      expect(screen.getByText(/欢迎回来/)).toBeInTheDocument()
    })

    expect(screen.getByText('本月打卡')).toBeInTheDocument()
    expect(screen.getByText('日记数量')).toBeInTheDocument()
    expect(screen.getByText('照片数量')).toBeInTheDocument()
    expect(screen.getByText('写作灵感')).toBeInTheDocument()
  })
})
