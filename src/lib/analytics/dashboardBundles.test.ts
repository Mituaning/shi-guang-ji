import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  createDashboardAnalyticsBundle,
  createDashboardAnalyticsMap,
  type DashboardAnalyticsBundle,
} from '@/lib/analytics/dashboardBundles'
import { calculateStreaks } from '@/lib/analytics'
import type { CheckIn, Diary, MediaFile } from '@/types/database'

const BASE_TIME = new Date('2025-01-31T15:00:00Z')

const createDiary = (id: number, createdAt: string, content = '测试内容') => ({
  id,
  user_id: 'user-1',
  title: `Diary-${id}`,
  content,
  created_at: createdAt,
  updated_at: createdAt,
}) satisfies Diary

const createCheckIn = (id: number, createdAt: string, mood: CheckIn['mood']) => ({
  id,
  user_id: 'user-1',
  mood,
  note: null,
  created_at: createdAt,
}) satisfies CheckIn

const createMedia = (id: number, createdAt: string, fileType: MediaFile['file_type']) => ({
  id,
  user_id: 'user-1',
  filename: `file-${id}`,
  file_path: `/path/${id}`,
  file_url: `/url/${id}`,
  file_type: fileType,
  file_size: null,
  mime_type: `${fileType}/placeholder`,
  created_at: createdAt,
  updated_at: createdAt,
}) satisfies MediaFile

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(BASE_TIME)
})

afterEach(() => {
  vi.useRealTimers()
})

describe('createDashboardAnalyticsBundle', () => {
  it('creates weekly analytics bundle with accurate stats and segmentation', () => {
    const diaries: Diary[] = [
      createDiary(1, '2025-01-31T08:00:00Z', '记录 A'),
      createDiary(2, '2025-01-30T08:00:00Z', '记录 B 更长内容'),
      createDiary(3, '2025-01-28T08:00:00Z', '记录 C'),
      createDiary(4, '2025-01-22T08:00:00Z', '上周数据'),
    ]

    const checkIns: CheckIn[] = [
      createCheckIn(1, '2025-01-31T09:00:00Z', 'happy'),
      createCheckIn(2, '2025-01-30T09:00:00Z', 'calm'),
      createCheckIn(3, '2025-01-27T09:00:00Z', 'sad'),
      createCheckIn(4, '2025-01-22T09:00:00Z', 'excited'),
    ]

    const mediaFiles: MediaFile[] = [
      createMedia(1, '2025-01-30T07:00:00Z', 'image'),
      createMedia(2, '2025-01-29T07:00:00Z', 'video'),
      createMedia(3, '2025-01-20T07:00:00Z', 'image'),
    ]

    const bundle = createDashboardAnalyticsBundle('week', {
      diaries,
      checkIns,
      mediaFiles,
      streakDays: 4,
    })

    expect(bundle.data.dailyData).toHaveLength(7)
    expect(
      bundle.data.dailyData
        .filter((day) => day.entries > 0)
        .map((day) => day.date),
    ).toEqual(['2025-01-28', '2025-01-30', '2025-01-31'])

    expect(bundle.data.mediaStats).toEqual({ photos: 1, videos: 1, audio: 0 })
    expect(bundle.data.emotionData.map((emotion) => emotion.name)).toContain('开心')
    expect(bundle.data.tags[0]).toEqual({ name: '开心', count: 1 })

    expect(bundle.stats.totalEntries).toBe(3)
    expect(bundle.stats.avgMood).toBeCloseTo(6.7)
    expect(bundle.stats.streakDays).toBe(4)
    expect(bundle.stats.monthlyGrowth).toBe(200)
    expect(bundle.stats.completionRate).toBe(43)
  })

  it('returns empty analytics when no data available', () => {
    const bundle = createDashboardAnalyticsBundle('month', {
      diaries: [],
      checkIns: [],
      mediaFiles: [],
      streakDays: 0,
    })

    expect(bundle.data.dailyData).toHaveLength(30)
    expect(bundle.stats).toEqual({
      totalEntries: 0,
      avgMood: 0,
      totalPhotos: 0,
      streakDays: 0,
      monthlyGrowth: 0,
      completionRate: 0,
    })
  })
})

describe('createDashboardAnalyticsMap', () => {
  it('aggregates bundles for each supported period', () => {
    const diaries = [createDiary(1, '2025-01-31T09:00:00Z')]
    const checkIns = [createCheckIn(1, '2025-01-31T12:00:00Z', 'happy')]
    const mediaFiles = [createMedia(1, '2025-01-31T10:00:00Z', 'image')]

    const streakDays = calculateStreaks({ diaries, checkIns, mediaFiles }).currentStreak

    const bundles = createDashboardAnalyticsMap({ diaries, checkIns, mediaFiles, streakDays })

    const entries = Object.entries(bundles) as Array<[string, DashboardAnalyticsBundle]>

    expect(entries).toHaveLength(3)
    entries.forEach(([period, bundle]) => {
      expect(['week', 'month', 'year']).toContain(period)
      expect(bundle.stats.totalEntries).toBeGreaterThanOrEqual(1)
    })
  })
})
