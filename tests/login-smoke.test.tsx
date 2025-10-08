import userEvent from '@testing-library/user-event'
import { render, screen, waitFor } from '@testing-library/react'
import LoginPage from '@/app/(auth)/login/page'
import { useAuthStore } from '@/stores/authStore'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  useSearchParams: () => new URLSearchParams()
}))

vi.mock('@/stores/authStore')
vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({ toast: vi.fn() })
}))

describe('LoginPage smoke', () => {
  const signInMock = vi.fn()

  beforeEach(() => {
    vi.resetAllMocks()
    signInMock.mockResolvedValue({ error: null })

    ;(useAuthStore as unknown as vi.Mock).mockReturnValue({
      signIn: signInMock,
      loading: false,
      user: null,
      initialized: true
    })
  })

  it('renders login form inputs', async () => {
    render(<LoginPage />)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /登录账户/i })).toBeInTheDocument()
    })

    expect(screen.getByPlaceholderText(/请输入邮箱/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/请输入密码/i)).toBeInTheDocument()
  })

  it('submits credentials via auth store', async () => {
    const user = userEvent.setup()
    render(<LoginPage />)

    const emailInput = await screen.findByLabelText(/邮箱/i)
    const passwordInput = screen.getByLabelText(/密码/i)
    const submitButton = screen.getByRole('button', { name: /登录账户/i })

    await user.type(emailInput, 'demo@example.com')
    await user.type(passwordInput, 'password123')
    await user.click(submitButton)

    await waitFor(() => {
      expect(signInMock).toHaveBeenCalledWith('demo@example.com', 'password123')
    })
  })
})
