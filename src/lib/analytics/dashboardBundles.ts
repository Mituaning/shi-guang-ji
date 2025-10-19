import { endOfDay, startOfDay, subDays, isWithinInterval, parseISO, format } from 'date-fns'

import { MOOD_OPTIONS, type CheckIn, type Diary, type MediaFile, type MoodType } from '@/types/database'

export const PERIOD_OPTIONS = ['week', 'month', 'year'] as const

export type PeriodOption = (typeof PERIOD_OPTIONS)[number]

const PERIOD_DAY_MAP: Record<PeriodOption, number> = {
  week: 7,
  month: 30,
  year: 365,
}

export type DashboardStatsSummary = {
  totalEntries: number
  avgMood: number
  totalPhotos: number
  streakDays: number
  monthlyGrowth: number
  completionRate: number
}

export type EmotionStat = { name: string; value: number; percentage: number }
export type DailyDataPoint = { date: string; entries: number; mood: number; words: number }
export type TimeDistribution = { time: string; count: number }
export type TagStat = { name: string; count: number }
export type WeatherMood = { weather: string; avgMood: number; count: number }

export type DashboardData = {
  emotionData: EmotionStat[]
  dailyData: DailyDataPoint[]
  timeDistribution: TimeDistribution[]
  tags: TagStat[]
  mediaStats: {
    photos: number
    videos: number
    audio: number
  }
  weatherMood: WeatherMood[]
}

export type DashboardAnalyticsBundle = {
  data: DashboardData
  stats: DashboardStatsSummary
}

export type DashboardAggregationInput = {
  diaries: Diary[]
  checkIns: CheckIn[]
  mediaFiles: MediaFile[]
  streakDays: number
}

const TIME_BUCKETS = [
  { label: '凌晨', startHour: 0, endHour: 5 },
  { label: '早晨', startHour: 5, endHour: 9 },
  { label: '上午', startHour: 9, endHour: 12 },
  { label: '下午', startHour: 12, endHour: 17 },
  { label: '傍晚', startHour: 17, endHour: 20 },
  { label: '夜晚', startHour: 20, endHour: 24 },
] as const

const WEATHER_LABELS = ['晴天', '多云', '雨天', '雪天'] as const

const DEFAULT_MOOD_SCORE = 5

const MOOD_SCORE_MAP: Partial<Record<MoodType, number>> = {
  happy: 9,
  excited: 8,
  calm: 7,
  grateful: 8,
  tired: 5,
  sad: 4,
  angry: 3,
  anxious: 4,
}

const MOOD_LABEL_MAP = MOOD_OPTIONS.reduce<Record<string, string>>((accumulator, option) => {
  accumulator[option.value] = option.label
  return accumulator
}, {})

const getRangeBounds = (period: PeriodOption) => {
  const days = PERIOD_DAY_MAP[period]
  const now = new Date()
  const rangeEnd = endOfDay(now)
  const rangeStart = startOfDay(subDays(rangeEnd, days - 1))
  const previousEnd = endOfDay(subDays(rangeStart, 1))
  const previousStart = startOfDay(subDays(rangeStart, days))

  return {
    days,
    rangeStart,
    rangeEnd,
    previousStart,
    previousEnd,
  }
}

const filterByRange = <T extends { created_at: string }>(items: T[], start: Date, end: Date) =>
  items.filter((item) => isWithinInterval(parseISO(item.created_at), { start, end }))

export const createDashboardAnalyticsBundle = (
  period: PeriodOption,
  { diaries, checkIns, mediaFiles, streakDays }: DashboardAggregationInput,
): DashboardAnalyticsBundle => {
  const { days, rangeStart, rangeEnd, previousStart, previousEnd } = getRangeBounds(period)

  const filteredDiaries = filterByRange(diaries, rangeStart, rangeEnd)
  const filteredCheckIns = filterByRange(checkIns, rangeStart, rangeEnd)
  const filteredMedia = filterByRange(mediaFiles, rangeStart, rangeEnd)
  const previousDiaries = filterByRange(diaries, previousStart, previousEnd)

  const dailyData: DailyDataPoint[] = Array.from({ length: days }, (_, index) => {
    const currentDate = subDays(rangeEnd, days - 1 - index)
    const dayStart = startOfDay(currentDate)
    const dayEnd = endOfDay(currentDate)

    const dailyDiaries = filterByRange(filteredDiaries, dayStart, dayEnd)
    const dailyCheckIns = filterByRange(filteredCheckIns, dayStart, dayEnd)

    const entries = dailyDiaries.length
    const words = dailyDiaries.reduce((total, diary) => total + diary.content.length, 0)
    const moodScoreTotal = dailyCheckIns.reduce(
      (total, checkIn) => total + (MOOD_SCORE_MAP[checkIn.mood as MoodType] ?? DEFAULT_MOOD_SCORE),
      0,
    )

    const averageMood =
      dailyCheckIns.length > 0 ? Math.round((moodScoreTotal / dailyCheckIns.length) * 10) / 10 : 0

    return {
      date: format(currentDate, 'yyyy-MM-dd'),
      entries,
      mood: averageMood,
      words,
    }
  })

  const emotionTotals = new Map<string, number>()
  filteredCheckIns.forEach((checkIn) => {
    const label = MOOD_LABEL_MAP[checkIn.mood] ?? checkIn.mood
    emotionTotals.set(label, (emotionTotals.get(label) ?? 0) + 1)
  })

  const totalCheckIns = filteredCheckIns.length
  const emotionData: EmotionStat[] = Array.from(emotionTotals.entries())
    .map(([name, count]) => ({
      name,
      value: count,
      percentage: totalCheckIns === 0 ? 0 : Math.round((count / totalCheckIns) * 100),
    }))
    .sort((a, b) => b.value - a.value)

  const timeDistribution: TimeDistribution[] = TIME_BUCKETS.map((bucket) => {
    const count = filteredDiaries.reduce((total, diary) => {
      const hour = parseISO(diary.created_at).getHours()
      if (hour >= bucket.startHour && hour < bucket.endHour) {
        return total + 1
      }
      return total
    }, 0)

    return {
      time: bucket.label,
      count,
    }
  })

  const tags: TagStat[] = emotionData.map((emotion) => ({ name: emotion.name, count: emotion.value }))

  const overallMood =
    dailyData.length > 0
      ? Math.round(
          (dailyData.reduce((total, day) => total + day.mood, 0) / dailyData.length) * 10,
        ) / 10
      : 0

  const weatherMood: WeatherMood[] = emotionData.slice(0, WEATHER_LABELS.length).map((emotion, index) => ({
    weather: WEATHER_LABELS[index],
    avgMood: overallMood,
    count: emotion.value,
  }))

  const mediaStats = {
    photos: filteredMedia.filter((file) => file.file_type === 'image').length,
    videos: filteredMedia.filter((file) => file.file_type === 'video').length,
    audio: filteredMedia.filter((file) => file.file_type === 'audio').length,
  }

  const totalEntries = filteredDiaries.length
  const moodScoreSum = filteredCheckIns.reduce(
    (total, checkIn) => total + (MOOD_SCORE_MAP[checkIn.mood as MoodType] ?? DEFAULT_MOOD_SCORE),
    0,
  )
  const avgMood = filteredCheckIns.length > 0 ? Math.round((moodScoreSum / filteredCheckIns.length) * 10) / 10 : 0

  const previousEntries = previousDiaries.length
  const monthlyGrowth =
    previousEntries === 0
      ? totalEntries > 0
        ? 100
        : 0
      : Math.round(((totalEntries - previousEntries) / previousEntries) * 100)

  const activeDays = dailyData.filter((day) => day.entries > 0).length
  const completionRate = dailyData.length === 0 ? 0 : Math.round((activeDays / dailyData.length) * 100)

  return {
    data: {
      emotionData,
      dailyData,
      timeDistribution,
      tags,
      mediaStats,
      weatherMood,
    },
    stats: {
      totalEntries,
      avgMood,
      totalPhotos: mediaStats.photos,
      streakDays,
      monthlyGrowth,
      completionRate,
    },
  }
}

export const createDashboardAnalyticsMap = (
  input: DashboardAggregationInput,
): Record<PeriodOption, DashboardAnalyticsBundle> => ({
  week: createDashboardAnalyticsBundle('week', input),
  month: createDashboardAnalyticsBundle('month', input),
  year: createDashboardAnalyticsBundle('year', input),
})

export const __internal = {
  PERIOD_DAY_MAP,
}
