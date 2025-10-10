'use client'

import React, { useEffect, useState } from 'react'

interface PasswordStrengthProps {
  password: string
  className?: string
}

export const PasswordStrength: React.FC<PasswordStrengthProps> = ({
  password,
  className = ''
}) => {
  const [strength, setStrength] = useState(0)
  const [strengthText, setStrengthText] = useState('')

  useEffect(() => {
    calculateStrength(password)
  }, [password])

  const calculateStrength = (pwd: string) => {
    if (!pwd) {
      setStrength(0)
      setStrengthText('')
      return
    }

    let score = 0

    // 长度检查
    if (pwd.length >= 8) score++
    if (pwd.length >= 12) score++
    if (pwd.length >= 16) score++

    // 包含小写字母
    if (/[a-z]/.test(pwd)) score++

    // 包含大写字母
    if (/[A-Z]/.test(pwd)) score++

    // 包含数字
    if (/\d/.test(pwd)) score++

    // 包含特殊字符
    if (/[^A-Za-z0-9]/.test(pwd)) score++

    // 不包含常见密码模式
    if (!/(.)\1{2,}/.test(pwd)) score++ // 不包含重复字符
    if (!/^(123|abc|password|qwerty)/i.test(pwd)) score++ // 不是常见密码

    // 计算强度级别 (0-3)
    let level = 0
    if (score >= 3) level = 1  // 弱
    if (score >= 5) level = 2  // 中
    if (score >= 8) level = 3  // 强

    setStrength(level)

    // 设置强度文字
    const strengthTexts = ['', '弱', '中等', '强']
    setStrengthText(strengthTexts[level])
  }

  const getStrengthColor = () => {
    switch (strength) {
      case 1: return '#FF6B6B' // 红色 - 弱
      case 2: return '#FFB366' // 橙色 - 中等
      case 3: return '#51CF66' // 绿色 - 强
      default: return '#E8E8E8' // 灰色 - 无
    }
  }

  const getStrengthClass = () => {
    switch (strength) {
      case 1: return 'weak'
      case 2: return 'medium'
      case 3: return 'strong'
      default: return ''
    }
  }

  return (
    <div className={`password-strength-container ${className}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-muted-foreground">密码强度</span>
        {strengthText && (
          <span
            className={`text-sm font-medium`}
            style={{ color: getStrengthColor() }}
          >
            {strengthText}
          </span>
        )}
      </div>
      <div className="password-strength flex gap-1">
        {[1, 2, 3].map((level) => (
          <div
            key={level}
            className={`strength-item flex-1 h-1 rounded-full transition-all duration-300 ${
              level <= strength ? `active ${getStrengthClass()}` : ''
            }`}
            style={{
              background: level <= strength ? getStrengthColor() : '#E8E8E8',
              transform: level <= strength ? 'scaleY(1.5)' : 'scaleY(1)',
              boxShadow: level <= strength ? `0 0 10px ${getStrengthColor()}40` : 'none'
            }}
          />
        ))}
      </div>
      {password && strength < 3 && (
        <div className="mt-2 text-xs text-muted-foreground space-y-1">
          {password.length < 10 && (
            <p>• 使用至少10个字符</p>
          )}
          {!/[A-Z]/.test(password) && (
            <p>• 包含大写字母</p>
          )}
          {!/[a-z]/.test(password) && (
            <p>• 包含小写字母</p>
          )}
          {!/\d/.test(password) && (
            <p>• 包含数字</p>
          )}
          {!/[^A-Za-z0-9]/.test(password) && (
            <p>• 包含特殊字符</p>
          )}
        </div>
      )}
    </div>
  )
}

export default PasswordStrength