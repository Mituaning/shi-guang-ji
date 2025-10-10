'use client'

import React, { useMemo } from 'react'
import { motion } from 'framer-motion'

interface Illustration3DModernProps {
  type: 'login' | 'register' | 'forgot-password'
  animated?: boolean
  className?: string
}

export const Illustration3DModern: React.FC<Illustration3DModernProps> = ({
  type = 'login',
  animated = true,
  className = ''
}) => {
  const illustrationContent = useMemo(() => {
    switch (type) {
      case 'login':
        return (
          <svg
            viewBox="0 0 500 500"
            className="w-full h-full"
            style={{ maxWidth: '500px' }}
          >
            {/* 主角人物 - 坐在电脑前 */}
            <g className="main-character">
              {/* 身体 */}
              <ellipse cx="250" cy="280" rx="60" ry="80" fill="#4A90E2" opacity="0.9" />

              {/* 头部 */}
              <circle cx="250" cy="180" r="45" fill="#FFD4A3" />

              {/* 头发 */}
              <path
                d="M 205 165 Q 250 145, 295 165 L 290 180 L 210 180 Z"
                fill="#4A4A4A"
              />

              {/* 眼睛 */}
              <circle cx="235" cy="175" r="5" fill="#333" />
              <circle cx="265" cy="175" r="5" fill="#333" />

              {/* 微笑 */}
              <path
                d="M 235 190 Q 250 200, 265 190"
                stroke="#333"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
              />

              {/* 电脑 */}
              <rect x="180" y="320" width="140" height="80" rx="10" fill="#E6F3FF" />
              <rect x="190" y="330" width="120" height="60" rx="5" fill="#FFF" />

              {/* 键盘 */}
              <rect x="170" y="400" width="160" height="30" rx="5" fill="#5BA0F2" />
            </g>

            {/* 浮动元素 */}
            {animated && (
              <>
                <motion.circle
                  cx="100"
                  cy="100"
                  r="15"
                  fill="#FFB366"
                  initial={{ y: 0 }}
                  animate={{ y: [-10, 10, -10] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.rect
                  x="380"
                  y="120"
                  width="30"
                  height="30"
                  rx="5"
                  fill="#51CF66"
                  initial={{ rotate: 0 }}
                  animate={{ rotate: [0, 45, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.polygon
                  points="420,280 435,310 405,310"
                  fill="#FF6B6B"
                  initial={{ scale: 1 }}
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                />
              </>
            )}

            {/* 装饰性云朵 */}
            <g className="clouds" opacity="0.3">
              <ellipse cx="120" cy="50" rx="40" ry="20" fill="#FFF" />
              <ellipse cx="380" cy="80" rx="35" ry="18" fill="#FFF" />
            </g>
          </svg>
        )

      case 'register':
        return (
          <svg
            viewBox="0 0 500 500"
            className="w-full h-full"
            style={{ maxWidth: '500px' }}
          >
            {/* 主角人物 - 举手欢迎 */}
            <g className="main-character">
              {/* 身体 */}
              <ellipse cx="250" cy="300" rx="65" ry="85" fill="#5BA0F2" opacity="0.9" />

              {/* 左臂 - 举起 */}
              <path
                d="M 200 260 Q 150 220, 140 180"
                stroke="#FFD4A3"
                strokeWidth="25"
                fill="none"
                strokeLinecap="round"
              />

              {/* 右臂 */}
              <path
                d="M 300 260 L 340 300"
                stroke="#FFD4A3"
                strokeWidth="25"
                fill="none"
                strokeLinecap="round"
              />

              {/* 头部 */}
              <circle cx="250" cy="180" r="48" fill="#FFD4A3" />

              {/* 头发 */}
              <path
                d="M 202 160 Q 250 140, 298 160 L 295 175 L 205 175 Z"
                fill="#8B4513"
              />

              {/* 眼睛 - 眨眼 */}
              <path d="M 230 175 L 240 175" stroke="#333" strokeWidth="3" strokeLinecap="round" />
              <circle cx="265" cy="175" r="5" fill="#333" />

              {/* 大笑 */}
              <path
                d="M 230 190 Q 250 205, 270 190"
                stroke="#333"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
              />

              {/* 礼物盒 */}
              <rect x="320" y="350" width="60" height="60" fill="#FF6B6B" />
              <rect x="310" y="340" width="80" height="15" fill="#FFB366" />
              <path
                d="M 350 340 L 350 320 M 340 330 Q 350 320, 360 330"
                stroke="#FFD700"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
            </g>

            {/* 彩色纸屑 */}
            {animated && (
              <>
                <motion.rect
                  x="100"
                  y="120"
                  width="10"
                  height="20"
                  fill="#FF6B6B"
                  initial={{ y: 120, rotate: 0 }}
                  animate={{ y: [120, 400], rotate: [0, 360] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                />
                <motion.rect
                  x="180"
                  y="80"
                  width="8"
                  height="16"
                  fill="#51CF66"
                  initial={{ y: 80, rotate: 0 }}
                  animate={{ y: [80, 400], rotate: [0, -360] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "linear" }}
                />
                <motion.rect
                  x="380"
                  y="100"
                  width="12"
                  height="24"
                  fill="#FFB366"
                  initial={{ y: 100, rotate: 0 }}
                  animate={{ y: [100, 400], rotate: [0, 360] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                />
              </>
            )}

            {/* 星星 */}
            <g className="stars">
              <path d="M 120 250 L 125 260 L 135 260 L 127 267 L 130 277 L 120 270 L 110 277 L 113 267 L 105 260 L 115 260 Z" fill="#FFD700" />
              <path d="M 380 200 L 383 206 L 389 206 L 384 210 L 386 216 L 380 212 L 374 216 L 376 210 L 371 206 L 377 206 Z" fill="#FFD700" />
            </g>
          </svg>
        )

      case 'forgot-password':
        return (
          <svg
            viewBox="0 0 500 500"
            className="w-full h-full"
            style={{ maxWidth: '500px' }}
          >
            {/* 主角人物 - 思考姿势 */}
            <g className="main-character">
              {/* 身体 */}
              <ellipse cx="250" cy="300" rx="60" ry="80" fill="#4A90E2" opacity="0.9" />

              {/* 手臂 - 托腮思考 */}
              <path
                d="M 210 270 Q 200 230, 210 200"
                stroke="#FFD4A3"
                strokeWidth="25"
                fill="none"
                strokeLinecap="round"
              />

              {/* 头部 */}
              <circle cx="250" cy="180" r="45" fill="#FFD4A3" />

              {/* 头发 */}
              <path
                d="M 205 165 Q 250 145, 295 165 L 290 180 L 210 180 Z"
                fill="#666"
              />

              {/* 眼睛 - 困惑 */}
              <circle cx="235" cy="175" r="5" fill="#333" />
              <circle cx="265" cy="175" r="5" fill="#333" />

              {/* 困惑的嘴 */}
              <path
                d="M 240 195 L 260 195"
                stroke="#333"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* 问号 */}
              <text x="320" y="150" fontSize="60" fill="#FFB366" fontWeight="bold">?</text>

              {/* 锁 */}
              <rect x="220" y="350" width="60" height="50" rx="5" fill="#5BA0F2" />
              <path
                d="M 235 350 L 235 330 Q 250 315, 265 330 L 265 350"
                stroke="#4A90E2"
                strokeWidth="5"
                fill="none"
                strokeLinecap="round"
              />
              <circle cx="250" cy="370" r="8" fill="#FFD700" />
            </g>

            {/* 思考的云朵 */}
            {animated && (
              <motion.g
                initial={{ opacity: 0.3 }}
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <ellipse cx="350" cy="120" rx="50" ry="30" fill="#FFF" />
                <ellipse cx="380" cy="110" rx="30" ry="20" fill="#FFF" />
                <ellipse cx="330" cy="110" rx="35" ry="22" fill="#FFF" />
              </motion.g>
            )}
          </svg>
        )

      default:
        return null
    }
  }, [type, animated])

  return (
    <div className={`illustration-3d-modern ${className}`}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="illustration-wrapper"
      >
        {illustrationContent}
      </motion.div>
    </div>
  )
}

export default Illustration3DModern