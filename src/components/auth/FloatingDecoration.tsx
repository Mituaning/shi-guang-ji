'use client'

import React from 'react'

interface FloatingDecorationProps {
  className?: string
  variant?: 'star' | 'circle' | 'cube' | 'triangle'
  size?: 'sm' | 'md' | 'lg'
  delay?: number
}

export const FloatingDecoration: React.FC<FloatingDecorationProps> = ({
  className = '',
  variant = 'circle',
  size = 'md',
  delay = 0
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  }

  const variantClasses = {
    star: 'star-decoration',
    circle: 'rounded-full',
    cube: 'rounded-md rotate-45',
    triangle: 'triangle-decoration'
  }

  return (
    <div
      className={`absolute floating-element ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      style={{
        background: 'linear-gradient(135deg, #6B9EFF 0%, #8B7EFF 100%)',
        animationDelay: `${delay}s`,
        boxShadow: '0 4px 15px rgba(107, 158, 255, 0.3)'
      }}
    >
      {variant === 'star' && (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full text-white">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      )}
      {variant === 'triangle' && (
        <div className="triangle-shape" />
      )}
    </div>
  )
}

interface FloatingGroupProps {
  children?: React.ReactNode
}

export const FloatingGroup: React.FC<FloatingGroupProps> = ({ children }) => {
  return (
    <div className="floating-elements-group">
      {children || (
        <>
          <FloatingDecoration variant="star" size="sm" className="top-10 left-10" delay={0} />
          <FloatingDecoration variant="circle" size="md" className="top-20 right-20" delay={1} />
          <FloatingDecoration variant="cube" size="sm" className="bottom-10 left-20" delay={2} />
          <FloatingDecoration variant="triangle" size="md" className="bottom-20 right-10" delay={1.5} />
          <FloatingDecoration variant="star" size="lg" className="top-1/2 left-5" delay={0.5} />
          <FloatingDecoration variant="circle" size="sm" className="top-1/3 right-10" delay={2.5} />
        </>
      )}
    </div>
  )
}