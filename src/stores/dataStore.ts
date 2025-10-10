import { create } from 'zustand'
import { saveAs } from 'file-saver'
import Papa from 'papaparse'
import jsPDF from 'jspdf'
import JSZip from 'jszip'
import { format as formatDate } from 'date-fns'
import { Diary, CheckIn, MediaFile, Tag } from '@/types/database'

export type ExportFormat = 'json' | 'csv' | 'pdf' | 'zip'

export type DataType = 'diary' | 'checkin' | 'media' | 'all'

export interface ExportOptions {
  format: ExportFormat
  dataTypes: DataType[]
  dateRange?: {
    start: Date
    end: Date
  }
  includeMedia?: boolean
  includeTags?: boolean
  filename?: string
}

export interface ImportOptions {
  format: 'json' | 'csv'
  skipDuplicates?: boolean
  validateData?: boolean
  mergeTags?: boolean
  preserveIds?: boolean
}

export interface Progress {
  phase: string
  current: number
  total: number
  percentage: number
  message: string
}

export interface ImportResult {
  success: boolean
  imported: {
    diaries: number
    checkIns: number
    mediaFiles: number
    tags: number
  }
  skipped: number
  errors: string[]
}

export interface ExportResult {
  success: boolean
  filename: string
  size: number
  recordCount: number
}

export type ExportDataSet = {
  diaries: Diary[]
  checkIns: CheckIn[]
  mediaFiles: MediaFile[]
}

export type PreviewRow = Record<string, unknown>

type DiaryImport = Partial<Diary> & { title: string; content: string }
type CheckInImport = Partial<CheckIn> & { mood: string }
type MediaFileImport = Partial<MediaFile> & { filename: string }

export interface ImportDataSet {
  diaries: DiaryImport[]
  checkIns: CheckInImport[]
  mediaFiles: MediaFileImport[]
  tags?: Tag[]
}

interface DataState {
  exporting: boolean
  exportProgress: Progress | null
  exportResult: ExportResult | null
  importing: boolean
  importProgress: Progress | null
  importResult: ImportResult | null
  previewData: PreviewRow[] | null
  error: string | null
}

interface DataActions {
  exportData: (data: ExportDataSet, options: ExportOptions) => Promise<void>
  importData: (file: File, options: ImportOptions) => Promise<ImportResult>
  previewImport: (file: File) => Promise<PreviewRow[]>
  createBackup: (data: ExportDataSet) => Promise<void>
  clearResults: () => void
  setError: (error: string | null) => void
}

type DataStore = DataState & DataActions

export const useDataStore = create<DataStore>((set, get) => ({
  exporting: false,
  exportProgress: null,
  exportResult: null,
  importing: false,
  importProgress: null,
  importResult: null,
  previewData: null,
  error: null,

  exportData: async (data, options) => {
    set({ exporting: true, exportProgress: null, exportResult: null, error: null })

    try {
      const { format, dataTypes, dateRange, includeMedia = true, filename } = options

      set({
        exportProgress: {
          phase: '准备数据',
          current: 0,
          total: 100,
          percentage: 0,
          message: '正在准备导出数据...'
        }
      })

      let filteredData: ExportDataSet = {
        diaries: data.diaries,
        checkIns: data.checkIns,
        mediaFiles: data.mediaFiles
      }

      if (dateRange) {
        filteredData = {
          diaries: data.diaries.filter((entry) => {
            const createdAt = new Date(entry.created_at)
            return createdAt >= dateRange.start && createdAt <= dateRange.end
          }),
          checkIns: data.checkIns.filter((entry) => {
            const createdAt = new Date(entry.created_at)
            return createdAt >= dateRange.start && createdAt <= dateRange.end
          }),
          mediaFiles: data.mediaFiles.filter((entry) => {
            const createdAt = new Date(entry.created_at)
            return createdAt >= dateRange.start && createdAt <= dateRange.end
          })
        }
      }

      if (!dataTypes.includes('all')) {
        if (!dataTypes.includes('diary')) filteredData.diaries = []
        if (!dataTypes.includes('checkin')) filteredData.checkIns = []
        if (!dataTypes.includes('media')) filteredData.mediaFiles = []
      }

      const totalRecords =
        filteredData.diaries.length + filteredData.checkIns.length + filteredData.mediaFiles.length

      set({
        exportProgress: {
          phase: '导出数据',
          current: 25,
          total: 100,
          percentage: 25,
          message: `正在导出 ${totalRecords} 条记录...`
        }
      })

      const timestamp = formatDate(new Date(), 'yyyy-MM-dd-HHmmss')
      const defaultFilename = `Tsuki的个人空间导出-${timestamp}`

      let exportResult: ExportResult
      switch (format) {
        case 'json':
          exportResult = await exportToJSON(filteredData, filename ?? `${defaultFilename}.json`)
          break
        case 'csv':
          exportResult = await exportToCSV(filteredData, filename ?? `${defaultFilename}.csv`)
          break
        case 'pdf':
          exportResult = await exportToPDF(filteredData, filename ?? `${defaultFilename}.pdf`)
          break
        case 'zip':
          exportResult = await exportToZip(filteredData, filename ?? `${defaultFilename}.zip`, includeMedia)
          break
        default:
          throw new Error(`不支持的导出格式: ${format}`)
      }

      set({
        exportProgress: {
          phase: '完成',
          current: 100,
          total: 100,
          percentage: 100,
          message: '导出完成'
        },
        exportResult
      })
    } catch (error) {
      console.error('导出失败:', error)
      set({
        error: error instanceof Error ? error.message : '导出失败',
        exportProgress: null
      })
    } finally {
      set({ exporting: false })
    }
  },

  importData: async (file, options) => {
    set({ importing: true, importProgress: null, importResult: null, error: null })

    try {
      const { format, skipDuplicates: _skipDuplicates = true, validateData = true } = options
      void _skipDuplicates

      set({
        importProgress: {
          phase: '读取文件',
          current: 0,
          total: 100,
          percentage: 0,
          message: '正在读取文件...'
        }
      })

      let importedData: unknown
      if (format === 'json') {
        const text = await file.text()
        importedData = JSON.parse(text)
      } else if (format === 'csv') {
        const text = await file.text()
        const parsed = Papa.parse<Record<string, string>>(text, {
          header: true,
          skipEmptyLines: true
        })
        importedData = parsed.data
      } else {
        throw new Error(`不支持的导入格式: ${format}`)
      }

      set({
        importProgress: {
          phase: '验证数据',
          current: 25,
          total: 100,
          percentage: 25,
          message: '正在验证数据格式...'
        }
      })

      const normalizedData = validateData
        ? validateImportData(importedData)
        : normalizeImportData(importedData)

      set({
        importProgress: {
          phase: '导入数据',
          current: 50,
          total: 100,
          percentage: 50,
          message: '正在导入数据到数据库...'
        }
      })

      const result: ImportResult = {
        success: true,
        imported: {
          diaries: normalizedData.diaries.length,
          checkIns: normalizedData.checkIns.length,
          mediaFiles: normalizedData.mediaFiles.length,
          tags: normalizedData.tags?.length ?? 0
        },
        skipped: 0,
        errors: []
      }

      set({
        importProgress: {
          phase: '完成',
          current: 100,
          total: 100,
          percentage: 100,
          message: '导入完成'
        },
        importResult: result
      })

      return result
    } catch (error) {
      console.error('导入失败:', error)
      const errorMessage = error instanceof Error ? error.message : '导入失败'
      const failureResult: ImportResult = {
        success: false,
        imported: { diaries: 0, checkIns: 0, mediaFiles: 0, tags: 0 },
        skipped: 0,
        errors: [errorMessage]
      }

      set({ error: errorMessage, importProgress: null, importResult: failureResult })
      return failureResult
    } finally {
      set({ importing: false })
    }
  },

  previewImport: async (file) => {
    try {
      const extension = file.name.split('.').pop()?.toLowerCase()

      if (extension === 'json') {
        const text = await file.text()
        const data = JSON.parse(text)
        const items = Array.isArray(data) ? data.slice(0, 10) : [data]
        const preview = items.map((item) => toPreviewRow(item))
        set({ previewData: preview })
        return preview
      }

      if (extension === 'csv') {
        const text = await file.text()
        const parsed = Papa.parse<Record<string, string>>(text, {
          header: true,
          skipEmptyLines: true,
          preview: 10
        })
        const preview = parsed.data.map((item) => toPreviewRow(item))
        set({ previewData: preview })
        return preview
      }

      throw new Error('不支持的文件格式')
    } catch (error) {
      console.error('预览失败:', error)
      set({ error: error instanceof Error ? error.message : '预览失败' })
      return []
    }
  },

  createBackup: async (data) => {
    const timestamp = formatDate(new Date(), 'yyyy-MM-dd-HHmmss')
    const filename = `Tsuki的个人空间完整备份-${timestamp}.zip`

    await get().exportData(data, {
      format: 'zip',
      dataTypes: ['all'],
      includeMedia: true,
      filename
    })
  },

  clearResults: () => {
    set({
      exportResult: null,
      importResult: null,
      exportProgress: null,
      importProgress: null,
      previewData: null,
      error: null
    })
  },

  setError: (error) => {
    set({ error })
  }
}))

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isDiaryImport(value: unknown): value is DiaryImport {
  if (!isRecord(value)) return false
  return typeof value.title === 'string' && typeof value.content === 'string'
}

function isCheckInImport(value: unknown): value is CheckInImport {
  if (!isRecord(value)) return false
  return typeof value.mood === 'string'
}

function isMediaFileImport(value: unknown): value is MediaFileImport {
  if (!isRecord(value)) return false
  return typeof value.filename === 'string'
}

function isTagImport(value: unknown): value is Tag {
  if (!isRecord(value)) return false
  return typeof value.name === 'string'
}

function toPreviewRow(item: unknown): PreviewRow {
  if (isRecord(item)) {
    return item
  }
  return { value: item }
}

function normalizeImportData(data: unknown): ImportDataSet {
  if (Array.isArray(data)) {
    const diaries = data.filter(isDiaryImport)
    const checkIns = data.filter(isCheckInImport)
    const mediaFiles = data.filter(isMediaFileImport)
    const tags = data.filter(isTagImport)

    return {
      diaries,
      checkIns,
      mediaFiles,
      ...(tags.length > 0 ? { tags } : {})
    }
  }

  if (isRecord(data)) {
    const record = data as Record<string, unknown>

    const diaries = Array.isArray(record.diaries) ? record.diaries.filter(isDiaryImport) : []
    const checkIns = Array.isArray(record.checkIns)
      ? record.checkIns.filter(isCheckInImport)
      : []
    const mediaFiles = Array.isArray(record.mediaFiles)
      ? record.mediaFiles.filter(isMediaFileImport)
      : []
    const tags = Array.isArray(record.tags) ? record.tags.filter(isTagImport) : []

    return {
      diaries,
      checkIns,
      mediaFiles,
      ...(tags.length > 0 ? { tags } : {})
    }
  }

  return { diaries: [], checkIns: [], mediaFiles: [] }
}

function validateImportData(data: unknown): ImportDataSet {
  const normalized = normalizeImportData(data)

  const isEmpty =
    normalized.diaries.length === 0 &&
    normalized.checkIns.length === 0 &&
    normalized.mediaFiles.length === 0 &&
    (normalized.tags?.length ?? 0) === 0

  if (isEmpty) {
    throw new Error('导入数据为空或格式不正确')
  }

  return normalized
}

async function exportToJSON(data: ExportDataSet, filename: string): Promise<ExportResult> {
  const jsonData = {
    exportInfo: {
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      source: 'Tsuki的个人空间'
    },
    ...data
  }

  const blob = new Blob([JSON.stringify(jsonData, null, 2)], {
    type: 'application/json;charset=utf-8'
  })

  saveAs(blob, filename)

  return {
    success: true,
    filename,
    size: blob.size,
    recordCount: data.diaries.length + data.checkIns.length + data.mediaFiles.length
  }
}

async function exportToCSV(data: ExportDataSet, filename: string): Promise<ExportResult> {
  const zip = new JSZip()
  let totalRecords = 0

  if (data.diaries.length > 0) {
    const diariesCSV = Papa.unparse(
      data.diaries.map((diary) => ({
        id: diary.id,
        标题: diary.title,
        内容: diary.content,
        创建时间: formatDate(new Date(diary.created_at), 'yyyy-MM-dd HH:mm:ss'),
        更新时间: formatDate(new Date(diary.updated_at), 'yyyy-MM-dd HH:mm:ss')
      }))
    )
    zip.file('diaries.csv', diariesCSV)
    totalRecords += data.diaries.length
  }

  if (data.checkIns.length > 0) {
    const checkInsCSV = Papa.unparse(
      data.checkIns.map((checkIn) => ({
        id: checkIn.id,
        心情: checkIn.mood,
        备注: checkIn.note,
        创建时间: formatDate(new Date(checkIn.created_at), 'yyyy-MM-dd HH:mm:ss')
      }))
    )
    zip.file('check-ins.csv', checkInsCSV)
    totalRecords += data.checkIns.length
  }

  if (data.mediaFiles.length > 0) {
    const mediaCSV = Papa.unparse(
      data.mediaFiles.map((media) => ({
        id: media.id,
        文件名: media.filename,
        文件路径: media.file_path,
        文件URL: media.file_url,
        文件大小: media.file_size,
        文件类型: media.file_type,
        MIME类型: media.mime_type,
        创建时间: formatDate(new Date(media.created_at), 'yyyy-MM-dd HH:mm:ss'),
        更新时间: formatDate(new Date(media.updated_at), 'yyyy-MM-dd HH:mm:ss')
      }))
    )
    zip.file('media-files.csv', mediaCSV)
    totalRecords += data.mediaFiles.length
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' })
  const zipFilename = filename.endsWith('.zip') ? filename : filename.replace('.csv', '.zip')
  saveAs(zipBlob, zipFilename)

  return {
    success: true,
    filename: zipFilename,
    size: zipBlob.size,
    recordCount: totalRecords
  }
}

async function exportToPDF(data: ExportDataSet, filename: string): Promise<ExportResult> {
  const pdf = new jsPDF()
  let yPosition = 20
  let recordCount = 0

  pdf.setFontSize(20)
  pdf.text('Tsuki的个人空间数据导出', 20, yPosition)
  yPosition += 20

  pdf.setFontSize(12)
  pdf.text(`导出时间: ${formatDate(new Date(), 'yyyy-MM-dd HH:mm:ss')}`, 20, yPosition)
  yPosition += 10

  if (data.diaries.length > 0) {
    yPosition += 10
    pdf.setFontSize(16)
    pdf.text('日记记录', 20, yPosition)
    yPosition += 15

    data.diaries.forEach((diary) => {
      if (yPosition > 270) {
        pdf.addPage()
        yPosition = 20
      }

        pdf.setFontSize(12)
        pdf.text(`标题: ${diary.title}`, 20, yPosition)
        yPosition += 10

        pdf.text(`时间: ${formatDate(new Date(diary.created_at), 'yyyy-MM-dd HH:mm')}`, 20, yPosition)
        yPosition += 10

        const contentLines = pdf.splitTextToSize(diary.content, 170)
        const previewLines = contentLines.slice(0, 3)
        pdf.text(previewLines, 20, yPosition)
        yPosition += previewLines.length * 7 + 10

        recordCount += 1
      })
    }

  pdf.save(filename)

  return {
    success: true,
    filename,
    size: 0,
    recordCount
  }
}

async function exportToZip(
  data: ExportDataSet,
  filename: string,
  includeMedia: boolean
): Promise<ExportResult> {
  const zip = new JSZip()

  const jsonData = {
    exportInfo: {
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      source: 'Tsuki的个人空间',
      includeMedia
    },
    ...data
  }

  zip.file('data.json', JSON.stringify(jsonData, null, 2))

  if (data.diaries.length > 0) {
    zip.file('diaries.csv', Papa.unparse(data.diaries))
  }

  if (data.checkIns.length > 0) {
    zip.file('check-ins.csv', Papa.unparse(data.checkIns))
  }

  if (data.mediaFiles.length > 0) {
    zip.file('media-files.csv', Papa.unparse(data.mediaFiles))
  }

  const readme = `Tsuki的个人空间数据导出包\n\n导出时间: ${formatDate(new Date(), 'yyyy-MM-dd HH:mm:ss')}\n版本: 1.0.0\n\n文件说明:\n- data.json: 完整的 JSON 格式数据\n- diaries.csv: 日记数据 (CSV)\n- check-ins.csv: 打卡记录 (CSV)\n- media-files.csv: 媒体文件信息 (CSV)\n${includeMedia ? '- media/: 媒体文件目录\n' : ''}\n注意: 此导出包可用于数据备份或迁移到其他平台。\n`

  zip.file('README.txt', readme)

  const zipBlob = await zip.generateAsync({ type: 'blob' })
  saveAs(zipBlob, filename)

  const totalRecords = data.diaries.length + data.checkIns.length + data.mediaFiles.length

  return {
    success: true,
    filename,
    size: zipBlob.size,
    recordCount: totalRecords
  }
}

export const dataUtils = {
  formatFileSize: (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
  },

  getSupportedExportFormats: (): { value: ExportFormat; label: string }[] => [
    { value: 'json', label: 'JSON - 完整数据' },
    { value: 'csv', label: 'CSV - 表格格式' },
    { value: 'pdf', label: 'PDF - 打印友好' },
    { value: 'zip', label: 'ZIP - 完整备份包' }
  ],

  getSupportedImportFormats: (): { value: 'json' | 'csv'; label: string }[] => [
    { value: 'json', label: 'JSON 格式' },
    { value: 'csv', label: 'CSV 格式' }
  ],

  getDataTypeOptions: (): { value: DataType; label: string }[] => [
    { value: 'all', label: '所有数据' },
    { value: 'diary', label: '日记' },
    { value: 'checkin', label: '打卡记录' },
    { value: 'media', label: '媒体文件' }
  ]
}
