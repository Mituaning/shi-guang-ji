'use client'

import { memo, useMemo, type ReactNode } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type PieLabelRenderProps,
} from 'recharts'
import { TrendData, MoodStats } from '@/lib/analytics'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface TrendChartProps {
  data: TrendData[]
  className?: string
}

export const OptimizedTrendChart = memo(function TrendChart({ data, className }: TrendChartProps) {
  const processedData = useMemo(() => {
    if (data.length > 30) {
      const step = Math.ceil(data.length / 30)
      return data.filter((_, index) => index % step === 0)
    }
    return data
  }, [data])

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <span>📈</span>
          <span>写作趋势</span>
        </CardTitle>
        <CardDescription>日记和打卡的时间趋势分析</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={processedData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="diaries"
                stroke="#6366f1"
                strokeWidth={2}
                dot={false}
                name="日记数量"
              />
              <Line
                type="monotone"
                dataKey="checkIns"
                stroke="#10b981"
                strokeWidth={2}
                dot={false}
                name="打卡次数"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
})

interface MoodPieChartProps {
  data: MoodStats[]
  className?: string
}

type MoodPieLabelProps = PieLabelRenderProps & {
  payload?: (MoodStats & { percentage?: number }) | undefined
}

export const OptimizedMoodPieChart = memo(function MoodPieChart({ data, className }: MoodPieChartProps) {
  const COLORS = useMemo(
    () => [
      '#6366f1',
      '#10b981',
      '#f59e0b',
      '#ef4444',
      '#8b5cf6',
      '#06b6d4',
      '#f97316',
      '#84cc16',
    ],
    [],
  )

  const limitedData = useMemo(() => {
    const total = data.reduce((sum, item) => sum + item.count, 0)
    if (!total) return []
    return data.slice(0, 6).map((item) => ({
      ...item,
      percentage: Number(((item.count / total) * 100).toFixed(1)),
    }))
  }, [data])

  const renderLabel = ({ payload }: MoodPieLabelProps) => {
    const percentage = payload?.percentage
    return typeof percentage === 'number' ? `${percentage}%` : ''
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <span>🎭</span>
          <span>心情分布</span>
        </CardTitle>
        <CardDescription>不同心情状态的统计占比</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80 w-full">
          {limitedData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              暂无情绪数据
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={limitedData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="count"
                  label={renderLabel}
                >
                  {limitedData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  )
})

interface MiniChartProps {
  data: number[]
  type: 'line' | 'bar'
  color: string
  className?: string
}

export const OptimizedMiniChart = memo(function MiniChart({ data, type, color, className }: MiniChartProps) {
  const chartData = useMemo(() => {
    const limitedData = data.slice(-10)
    return limitedData.map((value, index) => ({ value, index }))
  }, [data])

  const containerClassName = className ? `h-16 w-full ${className}` : 'h-16 w-full'

  return (
    <div className={containerClassName}>
      <ResponsiveContainer width="100%" height="100%">
        {type === 'line' ? (
          <LineChart data={chartData}>
            <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={false} />
          </LineChart>
        ) : (
          <BarChart data={chartData}>
            <Bar dataKey="value" fill={color} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  )
})

interface ProgressRingProps {
  percentage: number
  size?: number
  strokeWidth?: number
  color?: string
  backgroundColor?: string
  children?: ReactNode
  className?: string
}

export const OptimizedProgressRing = memo(function ProgressRing({
  percentage,
  size = 120,
  strokeWidth = 8,
  color = '#6366f1',
  backgroundColor = '#e5e7eb',
  children,
  className,
}: ProgressRingProps) {
  const radius = useMemo(() => (size - strokeWidth) / 2, [size, strokeWidth])
  const circumference = useMemo(() => radius * 2 * Math.PI, [radius])
  const offset = useMemo(
    () => circumference - (percentage / 100) * circumference,
    [circumference, percentage],
  )

  const wrapperClassName = className ? `relative ${className}` : 'relative'

  return (
    <div className={wrapperClassName} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 transform">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={backgroundColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-in-out"
        />
      </svg>
      {children && <div className="absolute inset-0 flex items-center justify-center">{children}</div>}
    </div>
  )
})
