import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

type SupabaseBrowserClient = ReturnType<typeof createClientComponentClient<Database>> extends infer Client
  ? Client
  : never

let browserClient: SupabaseBrowserClient | null = null

const ensureBrowserEnv = () => typeof window !== 'undefined'

const buildMissingEnvMessage = () =>
  'Supabase client is not configured. Please provide NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.'

const createMockQueryBuilder = () => {
  const builder: Record<string, unknown> = {}

  const wrap = () => new Proxy(builder, {
    get(_target, prop) {
      if (prop === 'then') {
        return undefined
      }

      if (typeof prop === 'string') {
        if (['select', 'insert', 'update', 'delete', 'eq', 'order', 'gte', 'lte', 'range', 'limit', 'ilike'].includes(prop)) {
          return () => wrap()
        }

        if (['single', 'maybeSingle'].includes(prop)) {
          return async () => ({ data: null, error: null })
        }

        if (['returns'].includes(prop)) {
          return () => wrap()
        }
      }

      return async () => ({ data: [], error: null })
    },
  })

  return wrap()
}

const createMockClient = (): SupabaseBrowserClient => {
  const mock = {
    from: () => createMockQueryBuilder(),
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      getUser: async () => ({ data: { user: null }, error: null }),
      signInWithPassword: async () => ({ data: { user: null, session: null }, error: null }),
      signOut: async () => ({ error: null }),
    },
    storage: {
      from: () => ({
        download: async () => ({ data: null, error: null }),
        upload: async () => ({ data: null, error: null }),
        remove: async () => ({ data: null, error: null }),
        list: async () => ({ data: [], error: null }),
      }),
    },
    channel: () => ({ on: () => mock, subscribe: async () => ({ data: null, error: null }), unsubscribe: async () => ({ error: null }) }),
    rpc: async () => ({ data: null, error: null }),
  }

  return mock as unknown as SupabaseBrowserClient
}

const shouldUseMockClient = () => {
  if (process.env.SUPABASE_USE_MOCK === 'true') {
    return true
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

  const looksLikePlaceholder = (value: string) =>
    value.startsWith('REPLACE_') || value.includes('your_supabase') || value.trim() === ''

  return looksLikePlaceholder(url) || looksLikePlaceholder(anonKey)
}

const createBrowserClient = () => {
  if (!ensureBrowserEnv()) {
    return shouldUseMockClient() ? createMockClient() : null
  }

  if (browserClient) {
    return browserClient
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    if (shouldUseMockClient()) {
      browserClient = createMockClient()
      return browserClient
    }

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
    if (!shouldUseMockClient()) {
      throw new Error(buildMissingEnvMessage())
    }
    return createMockClient()
  }

  return client
}

export const supabase = new Proxy({} as SupabaseBrowserClient, {
  get(_target, prop, receiver) {
    const client = createBrowserClient()

    if (!client) {
      if (!shouldUseMockClient()) {
        throw new Error(buildMissingEnvMessage())
      }
      return Reflect.get(createMockClient() as unknown as object, prop, receiver)
    }

    const value = Reflect.get(client as unknown as object, prop, receiver)

    if (typeof value === 'function') {
      return value.bind(client)
    }

    return value
  }
}) as unknown as SupabaseBrowserClient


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
