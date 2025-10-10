// Optimized Store Configuration with selective subscriptions and memory management
import { StoreApi, UseBoundStore, create } from 'zustand'
import type { StateCreator } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { shallow } from 'zustand/shallow'

// Store slicing pattern for better memory management
export interface SlicedStore<T> {
  subscribe: (
    listener: (selectedState: Partial<T>, previousSelectedState: Partial<T>) => void,
    selector?: (state: T) => Partial<T>,
    options?: {
      fireImmediately?: boolean;
      equalityFn?: (a: Partial<T>, b: Partial<T>) => boolean;
    }
  ) => () => void
}

// Create optimized store with selective subscriptions
export function createOptimizedStore<T>(
  initializer: StateCreator<T, [], []>
): UseBoundStore<StoreApi<T>> {
  return create(subscribeWithSelector(initializer))
}

// Memory-efficient selector hook
export function useStoreSelector<T, U>(
  store: UseBoundStore<StoreApi<T>>,
  selector: (state: T) => U,
  equalityFn = shallow
): U {
  return store(selector, equalityFn)
}

// Lazy loading wrapper for heavy operations
export function createLazyAction<TArgs extends unknown[], TModule, TResult>(
  loader: () => Promise<TModule>,
  action: (module: TModule, ...args: TArgs) => TResult | Promise<TResult>
) {
  let loadedModule: TModule | null = null

  return async (...args: TArgs): Promise<TResult> => {
    if (!loadedModule) {
      loadedModule = await loader()
    }
    return action(loadedModule, ...args)
  }
}

// Debounced state updates to reduce re-renders
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null
  
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

// Optimized state persistence with compression
export interface PersistOptions<TStore> {
  name: string
  version?: number
  compress?: boolean
  whitelist?: Array<keyof TStore & string>
  blacklist?: Array<keyof TStore & string>
}

type WritableStore<T> = {
  getState: () => T
  setState: (partial: Partial<T>, replace?: boolean) => void
}

export function persistStore<T extends object>(
  store: UseBoundStore<StoreApi<T>>,
  options: PersistOptions<T>
) {
  const { name, version = 1, compress = true, whitelist, blacklist } = options
  
  // Load state from localStorage
  const loadState = (): T | null => {
    try {
      const saved = localStorage.getItem(`${name}_v${version}`)
      if (saved) {
        const state = compress ? decompressState<T>(saved) : (JSON.parse(saved) as T)
        return filterState(state, whitelist, blacklist)
      }
    } catch (error) {
      console.error('Failed to load persisted state:', error)
    }
    return null
  }
  
  // Save state to localStorage
  const saveState = debounce((state: T) => {
    try {
      const filtered = filterState(state, whitelist, blacklist)
      const data = compress ? compressState(filtered) : JSON.stringify(filtered)
      localStorage.setItem(`${name}_v${version}`, data)
    } catch (error) {
      console.error('Failed to persist state:', error)
    }
  }, 1000)
  
  // Initialize with saved state
  const savedState = loadState()
  if (savedState) {
    store.setState(savedState)
  }
  
  // Subscribe to state changes
  store.subscribe(() => {
    saveState(store.getState())
  })
}

// Simple state compression (using LZ-string concept)
function compressState<T>(state: T): string {
  // In production, use a real compression library like lz-string
  // This is a simplified version
  return btoa(JSON.stringify(state))
}

function decompressState<T>(compressed: string): T {
  // In production, use a real compression library
  return JSON.parse(atob(compressed)) as T
}

// Filter state based on whitelist/blacklist
function filterState<T extends object>(
  state: T,
  whitelist?: Array<keyof T & string>,
  blacklist?: Array<keyof T & string>
): T {
  if (whitelist && whitelist.length > 0) {
    const entries = whitelist
      .filter((key) => key in state)
      .map((key) => [key, state[key as keyof T]])
    return Object.fromEntries(entries) as T
  }

  if (blacklist && blacklist.length > 0) {
    const entries = Object.entries(state).filter(
      ([key]) => !blacklist.includes(key as keyof T & string)
    )
    return Object.fromEntries(entries) as T
  }

  return state
}

// Memory cleanup utility
export class MemoryManager {
  private cleanupTasks: Array<() => void> = []
  
  register(cleanup: () => void) {
    this.cleanupTasks.push(cleanup)
  }
  
  cleanup() {
    this.cleanupTasks.forEach(task => task())
    this.cleanupTasks = []
  }
  
  // Clear unused data from stores
  clearUnusedData<T extends Record<string, unknown>>(stores: Array<UseBoundStore<StoreApi<T>>>) {
    stores.forEach((boundStore) => {
      const store = boundStore as unknown as WritableStore<Record<string, unknown>>
      const state = store.getState()

      Object.keys(state).forEach((key) => {
        const value = state[key]
        if (Array.isArray(value) && value.length > 100) {
          store.setState({
            [key]: value.slice(-100)
          })
        }
      })
    })
  }
}

// Singleton memory manager
export const memoryManager = new MemoryManager()

// Virtual scrolling data manager
export class VirtualDataManager<T> {
  private cache = new Map<string, T[]>()
  private maxCacheSize = 500
  
  constructor(private fetchData: (offset: number, limit: number) => Promise<T[]>) {}
  
  async getPage(page: number, pageSize: number): Promise<T[]> {
    const key = `${page}_${pageSize}`
    
    if (this.cache.has(key)) {
      return this.cache.get(key)!
    }
    
    const offset = (page - 1) * pageSize
    const data = await this.fetchData(offset, pageSize)
    
    // Manage cache size
    if (this.cache.size >= this.maxCacheSize) {
      const firstKey = this.cache.keys().next().value
      if (firstKey) {
        this.cache.delete(firstKey)
      }
    }
    
    this.cache.set(key, data)
    return data
  }
  
  clearCache() {
    this.cache.clear()
  }
}

// Batch state updates for better performance
export class BatchUpdater<T> {
  private updates: Partial<T>[] = []
  private timer: NodeJS.Timeout | null = null
  
  constructor(
    private store: UseBoundStore<StoreApi<T>>,
    private delay: number = 50
  ) {}
  
  update(updates: Partial<T>) {
    this.updates.push(updates)
    
    if (this.timer) clearTimeout(this.timer)
    
    this.timer = setTimeout(() => {
      if (this.updates.length > 0) {
        const merged = this.updates.reduce<Partial<T>>((acc, update) => ({
          ...acc,
          ...update
        }), {})
        
        this.store.setState(merged)
        this.updates = []
      }
    }, this.delay)
  }
  
  flush() {
    if (this.timer) {
      clearTimeout(this.timer)
      this.timer = null
    }
    
    if (this.updates.length > 0) {
      const merged = this.updates.reduce<Partial<T>>((acc, update) => ({
        ...acc,
        ...update
      }), {})
      
      this.store.setState(merged)
      this.updates = []
    }
  }
}
