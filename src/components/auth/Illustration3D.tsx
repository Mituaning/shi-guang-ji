'use client'

import React from 'react'

interface Illustration3DProps {
  type?: 'login' | 'register' | 'forgot-password'
  className?: string
}

export const Illustration3D: React.FC<Illustration3DProps> = ({
  type = 'login',
  className = ''
}) => {
  // 这里使用SVG插画代替3D模型，可以后续替换为实际的3D模型
  const getIllustration = () => {
    switch (type) {
      case 'login':
        return <LoginIllustration />
      case 'register':
        return <RegisterIllustration />
      case 'forgot-password':
        return <ForgotPasswordIllustration />
      default:
        return <LoginIllustration />
    }
  }

  return (
    <div className={`illustration-3d-container ${className}`}>
      <div className="illustration-3d-wrapper">
        {getIllustration()}
      </div>
    </div>
  )
}

// 登录页面的3D插画
const LoginIllustration = () => (
  <div className="w-full h-full flex items-center justify-center">
    <div className="relative w-80 h-80 animate-float">
      <svg
        viewBox="0 0 400 400"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* 背景装饰 */}
        <circle cx="200" cy="100" r="60" fill="#E6F3FF" opacity="0.5" className="animate-pulse" />
        <circle cx="100" cy="200" r="40" fill="#F0E6F8" opacity="0.4" className="animate-pulse" />
        <circle cx="300" cy="250" r="50" fill="#E0E6F8" opacity="0.3" className="animate-pulse" />

        {/* 3D风格的人物轮廓 */}
        <g transform="translate(150, 150)">
          {/* 身体 */}
          <ellipse cx="50" cy="80" rx="60" ry="80" fill="#5BA0F2" opacity="0.9" />
          <ellipse cx="50" cy="80" rx="55" ry="75" fill="#4A90E2" opacity="0.7" />

          {/* 头部 */}
          <circle cx="50" cy="0" r="35" fill="#FFD4A3" />
          <circle cx="50" cy="0" r="32" fill="#FFE8D1" />

          {/* 眼睛 */}
          <circle cx="40" cy="-5" r="3" fill="#333" />
          <circle cx="60" cy="-5" r="3" fill="#333" />

          {/* 微笑 */}
          <path d="M 40 5 Q 50 12 60 5" stroke="#333" strokeWidth="2" fill="none" />

          {/* 手臂 */}
          <ellipse cx="10" cy="60" rx="15" ry="40" fill="#FFD4A3" transform="rotate(-20 10 60)" />
          <ellipse cx="90" cy="60" rx="15" ry="40" fill="#FFD4A3" transform="rotate(20 90 60)" />

          {/* 装饰元素 */}
          <circle cx="20" cy="-30" r="5" fill="#FFA366" className="animate-twinkle" />
          <circle cx="80" cy="-20" r="4" fill="#FF6B6B" className="animate-twinkle" />
          <circle cx="70" cy="30" r="3" fill="#51CF66" className="animate-twinkle" />
        </g>

        {/* 浮动的装饰星星 */}
        <g className="animate-float-slow">
          <path d="M 320 100 l 5 15 l 15 0 l -12 10 l 5 15 l -13 -10 l -13 10 l 5 -15 l -12 -10 l 15 0 z"
                fill="#FFB366" opacity="0.8" />
        </g>

        <g className="animate-float-reverse">
          <path d="M 80 320 l 3 10 l 10 0 l -8 6 l 3 10 l -8 -6 l -8 6 l 3 -10 l -8 -6 l 10 0 z"
                fill="#5BA0F2" opacity="0.7" />
        </g>
      </svg>
    </div>
  </div>
)

// 注册页面的3D插画
const RegisterIllustration = () => (
  <div className="w-full h-full flex items-center justify-center">
    <div className="relative w-80 h-80 animate-float">
      <svg
        viewBox="0 0 400 400"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* 背景装饰 */}
        <rect x="50" y="50" width="80" height="80" rx="20" fill="#E6F3FF" opacity="0.3" transform="rotate(45 90 90)" className="animate-pulse" />
        <rect x="270" y="70" width="60" height="60" rx="15" fill="#F0E6F8" opacity="0.4" transform="rotate(30 300 100)" className="animate-pulse" />
        <rect x="100" y="280" width="70" height="70" rx="18" fill="#E0E6F8" opacity="0.35" transform="rotate(60 135 315)" className="animate-pulse" />

        {/* 两个3D风格的人物 */}
        <g transform="translate(120, 150)">
          {/* 第一个人物 */}
          <ellipse cx="30" cy="70" rx="45" ry="60" fill="#5BA0F2" opacity="0.9" />
          <ellipse cx="30" cy="70" rx="40" ry="55" fill="#4A90E2" opacity="0.7" />
          <circle cx="30" cy="10" r="28" fill="#FFD4A3" />
          <circle cx="30" cy="10" r="25" fill="#FFE8D1" />
          <circle cx="23" cy="5" r="2.5" fill="#333" />
          <circle cx="37" cy="5" r="2.5" fill="#333" />
          <path d="M 23 13 Q 30 18 37 13" stroke="#333" strokeWidth="1.5" fill="none" />
        </g>

        <g transform="translate(200, 150)">
          {/* 第二个人物 */}
          <ellipse cx="30" cy="70" rx="45" ry="60" fill="#FF6B6B" opacity="0.9" />
          <ellipse cx="30" cy="70" rx="40" ry="55" fill="#FFA366" opacity="0.7" />
          <circle cx="30" cy="10" r="28" fill="#FFD4A3" />
          <circle cx="30" cy="10" r="25" fill="#FFE8D1" />
          <circle cx="23" cy="5" r="2.5" fill="#333" />
          <circle cx="37" cy="5" r="2.5" fill="#333" />
          <path d="M 23 13 Q 30 18 37 13" stroke="#333" strokeWidth="1.5" fill="none" />
        </g>

        {/* 连接的爱心 */}
        <g transform="translate(200, 120)" className="animate-pulse">
          <path d="M 0 10 C 0 5, 5 0, 10 0 C 15 0, 20 5, 20 10 C 20 5, 25 0, 30 0 C 35 0, 40 5, 40 10 Q 20 30, 20 35 Q 0 10, 0 10 Z"
                fill="#FF6B6B" opacity="0.8" />
        </g>

        {/* 装饰星星 */}
        <g className="animate-float-slow">
          <path d="M 50 50 l 4 12 l 12 0 l -10 8 l 4 12 l -10 -8 l -10 8 l 4 -12 l -10 -8 l 12 0 z"
                fill="#51CF66" opacity="0.7" />
        </g>

        <g className="animate-float-reverse">
          <path d="M 330 320 l 3 10 l 10 0 l -8 6 l 3 10 l -8 -6 l -8 6 l 3 -10 l -8 -6 l 10 0 z"
                fill="#FFB366" opacity="0.6" />
        </g>
      </svg>
    </div>
  </div>
)

// 忘记密码页面的3D插画
const ForgotPasswordIllustration = () => (
  <div className="w-full h-full flex items-center justify-center">
    <div className="relative w-80 h-80 animate-float">
      <svg
        viewBox="0 0 400 400"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* 背景装饰 */}
        <circle cx="200" cy="100" r="50" fill="#E6F3FF" opacity="0.4" className="animate-pulse" />

        {/* 3D风格的人物思考姿势 */}
        <g transform="translate(150, 150)">
          {/* 身体 */}
          <ellipse cx="50" cy="80" rx="55" ry="75" fill="#5BA0F2" opacity="0.9" />
          <ellipse cx="50" cy="80" rx="50" ry="70" fill="#4A90E2" opacity="0.7" />

          {/* 头部 */}
          <circle cx="50" cy="0" r="33" fill="#FFD4A3" />
          <circle cx="50" cy="0" r="30" fill="#FFE8D1" />

          {/* 思考的表情 */}
          <circle cx="40" cy="-5" r="2.5" fill="#333" />
          <circle cx="60" cy="-5" r="2.5" fill="#333" />
          <path d="M 40 8 L 60 8" stroke="#333" strokeWidth="1.5" fill="none" />

          {/* 手托着下巴的姿势 */}
          <ellipse cx="75" cy="10" rx="12" ry="20" fill="#FFD4A3" transform="rotate(45 75 10)" />

          {/* 问号装饰 */}
          <text x="85" y="-20" fontSize="30" fill="#FFA366" opacity="0.8" className="animate-bounce">?</text>
          <text x="10" y="-30" fontSize="20" fill="#FF6B6B" opacity="0.6" className="animate-bounce" style={{animationDelay: '0.5s'}}>?</text>
          <text x="70" y="-50" fontSize="25" fill="#51CF66" opacity="0.7" className="animate-bounce" style={{animationDelay: '1s'}}>?</text>
        </g>

        {/* 钥匙图标 */}
        <g transform="translate(250, 250)" className="animate-float-slow">
          <circle cx="0" cy="0" r="15" fill="none" stroke="#FFB366" strokeWidth="3" />
          <rect x="10" y="-2" width="30" height="4" fill="#FFB366" />
          <rect x="35" y="-2" width="5" height="10" fill="#FFB366" />
          <rect x="30" y="-2" width="5" height="8" fill="#FFB366" />
        </g>
      </svg>
    </div>
  </div>
)

export default Illustration3D
