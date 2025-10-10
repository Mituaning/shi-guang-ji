import '@testing-library/jest-dom'
import React from 'react'

// 为旧的 JSX 转译提供 React 全局引用
// Vitest + Next.js 组件在运行时仍可能访问全局 React 变量
// eslint-disable-next-line no-undef
(globalThis as typeof globalThis & { React?: typeof React }).React = React

