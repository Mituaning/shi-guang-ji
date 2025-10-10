'use client'

import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

interface FloatingElement {
  id: string
  type: 'star' | 'circle' | 'triangle' | 'cube' | 'plus'
  position: { x: number; y: number }
  size: number
  color: string
  animationDuration: number
  animationDelay: number
}

export const FloatingElementsModern: React.FC = () => {
  const [elements, setElements] = useState<FloatingElement[]>([])

  useEffect(() => {
    // 生成随机浮动元素
    const generateElements = (): FloatingElement[] => {
      const types: FloatingElement['type'][] = ['star', 'circle', 'triangle', 'cube', 'plus']
      const colors = ['#4A90E2', '#5BA0F2', '#87CEEB', '#51CF66', '#FFB366']

      return Array.from({ length: 8 }, (_, i) => ({
        id: `element-${i}`,
        type: types[Math.floor(Math.random() * types.length)],
        position: {
          x: Math.random() * 100,
          y: Math.random() * 100
        },
        size: 15 + Math.random() * 25,
        color: colors[Math.floor(Math.random() * colors.length)],
        animationDuration: 15 + Math.random() * 10,
        animationDelay: Math.random() * 5
      }))
    }

    setElements(generateElements())
  }, [])

  const renderElement = (element: FloatingElement) => {
    switch (element.type) {
      case 'star':
        return (
          <svg width={element.size} height={element.size} viewBox="0 0 24 24">
            <path
              d="M12 2L14.09 8.26L20.18 8.63L15.45 12.97L17.14 19L12 15.4L6.86 19L8.55 12.97L3.82 8.63L9.91 8.26L12 2Z"
              fill={element.color}
              opacity="0.6"
            />
          </svg>
        )

      case 'circle':
        return (
          <div
            style={{
              width: element.size,
              height: element.size,
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${element.color}, ${element.color}88)`,
              opacity: 0.5
            }}
          />
        )

      case 'triangle':
        return (
          <svg width={element.size} height={element.size} viewBox="0 0 24 24">
            <path
              d="M12 2L22 20H2Z"
              fill={element.color}
              opacity="0.6"
            />
          </svg>
        )

      case 'cube':
        return (
          <div
            style={{
              width: element.size,
              height: element.size,
              borderRadius: '4px',
              background: `linear-gradient(135deg, ${element.color}, ${element.color}88)`,
              opacity: 0.5,
              transform: 'rotate(45deg)'
            }}
          />
        )

      case 'plus':
        return (
          <svg width={element.size} height={element.size} viewBox="0 0 24 24">
            <path
              d="M12 5V19M5 12H19"
              stroke={element.color}
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.6"
            />
          </svg>
        )

      default:
        return null
    }
  }

  return (
    <div className="floating-elements-modern">
      {elements.map((element) => (
        <motion.div
          key={element.id}
          className="floating-modern-element"
          style={{
            position: 'absolute',
            left: `${element.position.x}%`,
            top: `${element.position.y}%`,
            pointerEvents: 'none',
            zIndex: 1
          }}
          initial={{
            x: 0,
            y: 0,
            rotate: 0,
            scale: 0
          }}
          animate={{
            x: [0, 30, -30, 0],
            y: [0, -30, 30, 0],
            rotate: [0, 180, 360],
            scale: [0, 1, 1, 1]
          }}
          transition={{
            duration: element.animationDuration,
            delay: element.animationDelay,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          {renderElement(element)}
        </motion.div>
      ))}

      {/* 背景装饰球 */}
      <div className="bg-modern-orb bg-modern-orb-1" />
      <div className="bg-modern-orb bg-modern-orb-2" />
      <div className="bg-modern-orb bg-modern-orb-3" />
    </div>
  )
}

export default FloatingElementsModern