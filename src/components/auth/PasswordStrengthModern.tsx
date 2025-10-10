'use client'

import React, { useMemo } from 'react'

interface PasswordStrengthModernProps {
  password: string
  className?: string
}

export const PasswordStrengthModern: React.FC<PasswordStrengthModernProps> = ({
  password,
  className = ''
}) => {
  const strength = useMemo(() => {
    if (!password) return 0

    let score = 0

    // 长度评分
    if (password.length >= 8) score++
    if (password.length >= 10) score++
    if (password.length >= 12) score++

    // 复杂度评分
    if (/[a-z]/.test(password)) score++       // 小写字母
    if (/[A-Z]/.test(password)) score++       // 大写字母
    if (/[0-9]/.test(password)) score++       // 数字
    if (/[^A-Za-z0-9]/.test(password)) score++ // 特殊字符

    // 计算强度等级 (0-3)
    if (score <= 3) return 1  // 弱
    if (score <= 5) return 2  // 中
    return 3  // 强
  }, [password])

  const strengthText = useMemo(() => {
    switch (strength) {
      case 1: return { text: '弱', color: '#FF6B6B' }
      case 2: return { text: '中', color: '#FFB366' }
      case 3: return { text: '强', color: '#51CF66' }
      default: return { text: '', color: '' }
    }
  }, [strength])

  if (!password) return null

  return (
    <div className={`password-strength-modern-container ${className}`}>
      {/* 强度条 */}
      <div className="password-strength-modern">
        <div
          className={`strength-modern-item ${strength >= 1 ? 'active weak' : ''}`}
        />
        <div
          className={`strength-modern-item ${strength >= 2 ? 'active medium' : ''}`}
        />
        <div
          className={`strength-modern-item ${strength >= 3 ? 'active strong' : ''}`}
        />
      </div>

      {/* 强度文字 */}
      {strengthText.text && (
        <div className="mt-2 text-xs" style={{ color: strengthText.color }}>
          密码强度: {strengthText.text}
        </div>
      )}

      {/* 密码要求提示 */}
      {strength < 3 && (
        <div className="mt-2 text-xs text-[#8B8B8B]">
          <div className="space-y-1">
            {password.length < 10 && (
              <div className="flex items-center gap-1">
                <span className="text-[#FF6B6B]">•</span>
                <span>至少10个字符</span>
              </div>
            )}
            {!/[A-Z]/.test(password) && (
              <div className="flex items-center gap-1">
                <span className="text-[#FF6B6B]">•</span>
                <span>包含大写字母</span>
              </div>
            )}
            {!/[a-z]/.test(password) && (
              <div className="flex items-center gap-1">
                <span className="text-[#FF6B6B]">•</span>
                <span>包含小写字母</span>
              </div>
            )}
            {!/[0-9]/.test(password) && (
              <div className="flex items-center gap-1">
                <span className="text-[#FF6B6B]">•</span>
                <span>包含数字</span>
              </div>
            )}
            {!/[^A-Za-z0-9]/.test(password) && (
              <div className="flex items-center gap-1">
                <span className="text-[#FF6B6B]">•</span>
                <span>包含特殊字符</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default PasswordStrengthModern