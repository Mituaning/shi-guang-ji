import { describe, it, expect } from 'vitest'

import { diaryUtils } from '@/utils/diary'

describe('diaryUtils', () => {
  describe('formatDate', () => {
    it('formats ISO date string to zh-CN format', () => {
      const result = diaryUtils.formatDate('2025-01-31T12:00:00Z')
      expect(result).toContain('2025')
      expect(result).toContain('1')
    })

    it('falls back gracefully when parsing fails', () => {
      const result = diaryUtils.formatDate('invalid-date')
      expect(result).toBe('Invalid Date')
    })
  })

  describe('getExcerpt', () => {
    it('strips markup and truncates to specified length', () => {
      const input = '# 标题\n\n这是**测试**内容，包含 <strong>HTML</strong> 标签。'
      const result = diaryUtils.getExcerpt(input, 10)
      expect(result).toContain('标题')
      expect(result.endsWith('...')).toBe(true)
    })

    it('returns empty string when content is empty', () => {
      expect(diaryUtils.getExcerpt('')).toBe('')
    })
  })

  describe('getReadingTime', () => {
    it('calculates reading time rounding up with minimum 1 minute', () => {
      expect(diaryUtils.getReadingTime('')).toBe(0)
      expect(diaryUtils.getReadingTime('word')).toBe(1)
      const twoHundredWords = Array.from({ length: 250 }).map((_, index) => `word${index}`).join(' ')
      expect(diaryUtils.getReadingTime(twoHundredWords)).toBeGreaterThan(1)
    })
  })

  describe('emoji helpers', () => {
    it('maps known moods to emoji and defaults to neutral', () => {
      expect(diaryUtils.getMoodEmoji('happy')).toBe('😊')
      expect(diaryUtils.getMoodEmoji('unknown')).toBe('😐')
    })

    it('maps known weather codes to emoji and defaults to partly cloudy', () => {
      expect(diaryUtils.getWeatherEmoji('sunny')).toBe('☀️')
      expect(diaryUtils.getWeatherEmoji('')).toBe('🌤️')
    })
  })
})
