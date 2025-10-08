'use client'

import { type ReactNode, useMemo } from 'react'
import {
  Area,
  AreaChart,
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
import { type ActivityData, type MoodStats, type TrendData } from '@/lib/analytics'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const trendTooltipStyle = {
  backgroundColor: 'rgba(255, 255, 255, 0.95)',
  border: 'none',
  borderRadius: '8px',
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
} as const

const MOOD_COLORS = [
  '#6366f1',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#06b6d4',
  '#f97316',
  '#84cc16',
] as const

const MONTH_LABELS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'] as const

const WEEKDAY_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] as const

const HEATMAP_LEVEL_COLORS = ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'] as const

type MoodPieLabelProps = PieLabelRenderProps & {
  payload?: (MoodStats & { percentage?: number }) | undefined
}

const renderMoodLabel = ({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  payload,
}: MoodPieLabelProps) => {
  if (
    cx === undefined ||
    cy === undefined ||
    midAngle === undefined ||
    innerRadius === undefined ||
    outerRadius === undefined
  ) {
    return null
  }

  const numericInnerRadius = Number(innerRadius)
  const numericOuterRadius = Number(outerRadius)
  const numericCx = Number(cx)
  const numericCy = Number(cy)
  const numericMidAngle = Number(midAngle)

  const radius = numericInnerRadius + (numericOuterRadius - numericInnerRadius) * 0.5
  const radian = Math.PI / 180
  const x = numericCx + radius * Math.cos(-numericMidAngle * radian)
  const y = numericCy + radius * Math.sin(-numericMidAngle * radian)
  const percentage = payload?.percentage ?? 0

  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor={x > numericCx ? 'start' : 'end'}
      dominantBaseline="central"
      fontSize={12}
      fontWeight="bold"
    >
      {`${percentage}%`}
    </text>
  )
}

const resolveNumericValue = (value: number | string | (number | string)[]) => {
  if (Array.isArray(value)) {
    return Number(value[0] ?? 0)
  }
  return typeof value === 'number' ? value : Number(value)
}

const formatMoodTooltip = (
  value: number | string | (number | string)[],
  _name: string | number,
  props: { payload?: (MoodStats & { percentage?: number }) | undefined },
): [string, string] => {
  const numericValue = resolveNumericValue(value)
  const percentage = props.payload?.percentage ?? 0
  const label = props.payload ? `${props.payload.emoji} ${props.payload.label}` : ''

  return [`${numericValue} \u6b21 (${percentage}%)`, label]
}

const getLevelColor = (level: number) => HEATMAP_LEVEL_COLORS[level] ?? HEATMAP_LEVEL_COLORS[0]

const buildHeatmapWeeks = (data: ActivityData[]): (ActivityData | null)[][] => {
  if (!data.length) {
    return []
  }

  const sorted = [...data].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  )

  const weeks: (ActivityData | null)[][] = []
  let currentWeek: (ActivityData | null)[] = []

  sorted.forEach((day, index) => {
    const date = new Date(day.date)
    const dayOfWeek = date.getDay()

    if (dayOfWeek === 0 && currentWeek.length) {
      while (currentWeek.length < 7) {
        currentWeek.push(null)
      }
      weeks.push(currentWeek)
      currentWeek = []
    }

    while (currentWeek.length < dayOfWeek) {
      currentWeek.push(null)
    }

    currentWeek[dayOfWeek] = day

    if (index === sorted.length - 1) {
      while (currentWeek.length < 7) {
        currentWeek.push(null)
      }
      weeks.push(currentWeek)
    }
  })

  return weeks
}

const getActivityTitle = (entry: ActivityData | null) => {
  if (!entry) {
    return '暂无数据'
  }
  return `${entry.date}: ${entry.value} 次活动`
}

interface TrendChartProps {
  data: TrendData[]
  className?: string
}

export function TrendChart({ data, className }: TrendChartProps) {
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
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} axisLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} />
              <YAxis yAxisId="words" orientation="right" tick={{ fontSize: 12 }} axisLine={false} />
              <Tooltip contentStyle={trendTooltipStyle} />
              <Legend />
              <Line
                type="monotone"
                dataKey="diaries"
                stroke="#6366f1"
                strokeWidth={2}
                dot={{ fill: '#6366f1', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#6366f1', strokeWidth: 2 }}
                name="日记数量"
              />
              <Line
                type="monotone"
                dataKey="checkIns"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#10b981', strokeWidth: 2 }}
                name="打卡次数"
              />
              <Line
                type="monotone"
                dataKey="words"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#f59e0b', strokeWidth: 2 }}
                name="字数"
                yAxisId="words"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

interface AreaChartProps {
  data: TrendData[]
  className?: string
}

export function ActivityAreaChart({ data, className }: AreaChartProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <span>📊</span>
          <span>活动统计</span>
        </CardTitle>
        <CardDescription>日常活动的累计趋势</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} axisLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="diaries"
                stackId="1"
                stroke="#6366f1"
                fill="#6366f1"
                fillOpacity={0.6}
                name="日记"
              />
              <Area
                type="monotone"
                dataKey="checkIns"
                stackId="1"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.6}
                name="打卡"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

interface BarChartProps {
  data: TrendData[]
  className?: string
}

export function WeeklyBarChart({ data, className }: BarChartProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <span>📊</span>
          <span>每日活动</span>
        </CardTitle>
        <CardDescription>每日写作和打卡活动对比</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} axisLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="diaries" fill="#6366f1" name="日记" radius={[2, 2, 0, 0]} />
              <Bar dataKey="checkIns" fill="#10b981" name="打卡" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

interface MoodPieChartProps {
  data: MoodStats[]
  className?: string
}

export function MoodPieChart({ data, className }: MoodPieChartProps) {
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
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderMoodLabel}
                outerRadius={100}
                fill="#8884d8"
                dataKey="count"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={MOOD_COLORS[index % MOOD_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value, name, props) => formatMoodTooltip(value, name, props)} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {data.map((entry, index) => (
            <Badge
              key={entry.mood}
              variant="outline"
              className="flex items-center space-x-1"
              style={{ borderColor: MOOD_COLORS[index % MOOD_COLORS.length] }}
            >
              <span>{entry.emoji}</span>
              <span>{entry.label}</span>
              <span className="text-xs font-mono">{entry.count} 次</span>
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

interface ActivityHeatmapProps {
  data: ActivityData[]
  year: number
  className?: string
}

export function ActivityHeatmap({ data, year, className }: ActivityHeatmapProps) {
  const weeks = useMemo(() => buildHeatmapWeeks(data), [data])

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span>🔥</span>
            <span>活跃度热力图</span>
          </div>
          <Badge variant="outline" className="font-mono">
            {year}年
          </Badge>
        </CardTitle>
        <CardDescription>每日活动强度可视化（绿色越深表示活跃度越高）</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="mb-2 flex justify-between text-xs text-muted-foreground">
            {MONTH_LABELS.map((month) => (
              <span key={month}>{month}</span>
            ))}
          </div>

          <div className="flex gap-1 overflow-x-auto">
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="flex flex-col gap-1">
                {Array.from({ length: 7 }, (_, dayIndex) => {
                  const dayData = week[dayIndex] ?? null
                  const isEmpty = dayData === null

                  return (
                    <div
                      key={dayIndex}
                      className="h-3 w-3 rounded-sm border border-gray-200"
                      style={{
                        backgroundColor: isEmpty ? HEATMAP_LEVEL_COLORS[0] : getLevelColor(dayData.level),
                      }}
                      title={getActivityTitle(dayData)}
                    />
                  )
                })}
              </div>
            ))}
          </div>

          <div className="mt-2 flex justify-between text-xs text-muted-foreground">
            {WEEKDAY_LABELS.map((weekday) => (
              <span key={weekday}>{weekday}</span>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">活跃度</span>
            <div className="flex items-center space-x-1">
              <span className="text-xs text-muted-foreground">低</span>
              {[0, 1, 2, 3, 4].map((level) => (
                <div
                  key={level}
                  className="h-3 w-3 rounded-sm border border-gray-200"
                  style={{ backgroundColor: getLevelColor(level) }}
                />
              ))}
              <span className="text-xs text-muted-foreground">高</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

interface MiniChartProps {
  data: number[]
  type: 'line' | 'bar'
  color: string
  className?: string
}

export function MiniChart({ data, type, color, className }: MiniChartProps) {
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
}

interface ProgressRingProps {
  percentage: number
  size?: number
  strokeWidth?: number
  color?: string
  backgroundColor?: string
  children?: ReactNode
  className?: string
}

export function ProgressRing({
  percentage,
  size = 120,
  strokeWidth = 8,
  color = '#6366f1',
  backgroundColor = '#e5e7eb',
  children,
  className,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (percentage / 100) * circumference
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
}
