import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

type SupabaseBrowserClient = ReturnType<typeof createClientComponentClient<Database>> extends infer Client
  ? Client
  : never

let browserClient: SupabaseBrowserClient | null = null

const ensureBrowserEnv = () => typeof window !== 'undefined'

const buildMissingEnvMessage = () =>
  'Supabase client is not configured. Please provide NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.'

const createBrowserClient = () => {
  if (!ensureBrowserEnv()) {
    return null
  }

  if (browserClient) {
    return browserClient
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn(buildMissingEnvMessage())
    }
    return null
  }

  browserClient = createClientComponentClient<Database>()
  return browserClient
}

export const getSupabaseClient = () => {
  const client = createBrowserClient()

  if (!client) {
    throw new Error(buildMissingEnvMessage())
  }

  return client
}

export const supabase = new Proxy({} as SupabaseBrowserClient, {
  get(_target, prop, receiver) {
    const client = createBrowserClient()

    if (!client) {
      throw new Error(buildMissingEnvMessage())
    }

    const value = Reflect.get(client as unknown as object, prop, receiver)

    if (typeof value === 'function') {
      return value.bind(client)
    }

    return value
  }
}) as SupabaseBrowserClient

// 数据库类型定义
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string | null
          avatar_url: string | null
          bio: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          username?: string | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          username?: string | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      check_ins: {
        Row: {
          id: number
          user_id: string
          mood: string
          note: string | null
          created_at: string
        }
        Insert: {
          id?: number
          user_id: string
          mood: string
          note?: string | null
          created_at?: string
        }
        Update: {
          id?: number
          user_id?: string
          mood?: string
          note?: string | null
          created_at?: string
        }
      }
      diaries: {
        Row: {
          id: number
          user_id: string
          title: string
          content: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          user_id: string
          title: string
          content: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          user_id?: string
          title?: string
          content?: string
          created_at?: string
          updated_at?: string
        }
      }
      media_files: {
        Row: {
          id: number
          user_id: string
          filename: string
          file_path: string
          file_url: string
          file_type: 'image' | 'video' | 'audio' | 'document' | 'other'
          file_size: number | null
          mime_type: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          user_id: string
          filename: string
          file_path: string
          file_url: string
          file_type: 'image' | 'video' | 'audio' | 'document' | 'other'
          file_size?: number | null
          mime_type: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          user_id?: string
          filename?: string
          file_path?: string
          file_url?: string
          file_type?: 'image' | 'video' | 'audio' | 'document' | 'other'
          file_size?: number | null
          mime_type?: string
          created_at?: string
          updated_at?: string
        }
      }
      tags: {
        Row: {
          id: number
          name: string
          created_at: string
        }
        Insert: {
          id?: number
          name: string
          created_at?: string
        }
        Update: {
          id?: number
          name?: string
          created_at?: string
        }
      }
      diary_tags: {
        Row: {
          diary_id: number
          tag_id: number
        }
        Insert: {
          diary_id: number
          tag_id: number
        }
        Update: {
          diary_id?: number
          tag_id?: number
        }
      }
    }
  }
}
