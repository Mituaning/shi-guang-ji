import React from 'react'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { render, screen, waitFor } from '@testing-library/react'

import LoginPage from '@/app/(auth)/login/page'
import { useAuthStore } from '@/stores/authStore'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}))

vi.mock('@/stores/authStore')
vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({ toast: vi.fn() }),
}))

vi.mock('@/components/layout/GlassLayout', () => ({
  GlassLayout: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  GlassSection: ({ children }: { children?: React.ReactNode }) => <section>{children}</section>,
}))

vi.mock('@/components/auth/Illustration3D', () => ({
  __esModule: true,
  Illustration3D: () => <div data-testid="illustration" />,
}))

vi.mock('@/components/auth/FloatingDecoration', () => ({
  __esModule: true,
  FloatingGroup: () => <div data-testid="floating-group" />,
}))

describe('LoginPage smoke', () => {
  const signInMock = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    signInMock.mockResolvedValue({ error: null })

    vi.mocked(useAuthStore).mockReturnValue({
      signIn: signInMock,
      loading: false,
      user: null,
      initialized: true,
    })
  })

  it('renders login form inputs', async () => {
    render(<LoginPage />)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /登录/i })).toBeInTheDocument()
    })

    expect(screen.getByPlaceholderText('name@example.com')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('请输入登录密码')).toBeInTheDocument()
  })

  it('submits credentials via auth store', async () => {
    const user = userEvent.setup()
    render(<LoginPage />)

    const emailInput = await screen.findByPlaceholderText('name@example.com')
    const passwordInput = screen.getByPlaceholderText('请输入登录密码')
    const submitButton = screen.getByRole('button', { name: /登录/i })

    await user.type(emailInput, 'demo@example.com')
    await user.type(passwordInput, 'password123')
    await user.click(submitButton)

    await waitFor(() => {
      expect(signInMock).toHaveBeenCalledWith('demo@example.com', 'password123')
    })
  })
})
