'use client'

import {
  memo,
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type UIEvent
} from 'react'

interface VirtualListProps<T> {
  items: T[]
  itemHeight: number | ((index: number, item: T) => number)
  containerHeight: number
  renderItem: (item: T, index: number) => ReactNode
  overscan?: number
  onScroll?: (scrollTop: number) => void
  className?: string
  loadMore?: () => void
  hasMore?: boolean
  loading?: boolean
  threshold?: number
}

interface ItemInfo {
  index: number
  top: number
  height: number
}

type VisibleItem<T> = {
  item: T
  index: number
  top: number
  height: number
}

export function VirtualList<T>({
  items,
  itemHeight,
  containerHeight,
  renderItem,
  overscan = 5,
  onScroll,
  className = '',
  loadMore,
  hasMore = false,
  loading = false,
  threshold = 200
}: VirtualListProps<T>) {
  const [scrollTop, setScrollTop] = useState(0)
  const scrollElementRef = useRef<HTMLDivElement>(null)

  const getItemHeight = useCallback(
    (index: number): number => {
      if (typeof itemHeight === 'function') {
        return itemHeight(index, items[index])
      }
      return itemHeight
    },
    [itemHeight, items]
  )

  const itemInfos = useMemo<ItemInfo[]>(() => {
    const infos: ItemInfo[] = []
    let top = 0

    for (let index = 0; index < items.length; index += 1) {
      const height = getItemHeight(index)
      infos.push({ index, top, height })
      top += height
    }

    return infos
  }, [items, getItemHeight])

  const totalHeight = useMemo(() => {
    if (itemInfos.length === 0) {
      return 0
    }
    const lastItem = itemInfos[itemInfos.length - 1]
    return lastItem.top + lastItem.height
  }, [itemInfos])

  const findStartIndex = useCallback(
    (currentScrollTop: number): number => {
      let left = 0
      let right = itemInfos.length - 1

      while (left <= right) {
        const mid = Math.floor((left + right) / 2)
        const item = itemInfos[mid]

        if (item.top <= currentScrollTop && item.top + item.height > currentScrollTop) {
          return mid
        }

        if (item.top < currentScrollTop) {
          left = mid + 1
        } else {
          right = mid - 1
        }
      }

      return Math.max(0, Math.min(left, itemInfos.length - 1))
    },
    [itemInfos]
  )

  const visibleRange = useMemo(() => {
    if (itemInfos.length === 0) {
      return { start: 0, end: 0 }
    }

    const startIndex = findStartIndex(scrollTop)
    let endIndex = startIndex
    let currentTop = itemInfos[startIndex].top

    while (endIndex < itemInfos.length && currentTop < scrollTop + containerHeight) {
      currentTop += itemInfos[endIndex].height
      endIndex += 1
    }

    const start = Math.max(0, startIndex - overscan)
    const end = Math.min(itemInfos.length, endIndex + overscan)

    return { start, end }
  }, [containerHeight, findStartIndex, itemInfos, overscan, scrollTop])

  const visibleItems = useMemo(() => {
    const itemsToRender: VisibleItem<T>[] = []

    for (let index = visibleRange.start; index < visibleRange.end; index += 1) {
      const item = items[index]
      const info = itemInfos[index]

      if (item && info) {
        itemsToRender.push({
          item,
          index,
          top: info.top,
          height: info.height
        })
      }
    }

    return itemsToRender
  }, [itemInfos, items, visibleRange])

  const handleScroll = useCallback(
    (event: UIEvent<HTMLDivElement>) => {
      const newScrollTop = event.currentTarget.scrollTop
      setScrollTop(newScrollTop)
      onScroll?.(newScrollTop)

      if (loadMore && hasMore && !loading) {
        const { scrollHeight, clientHeight } = event.currentTarget
        const scrollBottom = scrollHeight - newScrollTop - clientHeight

        if (scrollBottom < threshold) {
          loadMore()
        }
      }
    },
    [hasMore, loadMore, loading, onScroll, threshold]
  )

  return (
    <div className={`virtual-list-container ${className}`} style={{ height: containerHeight, overflow: 'hidden' }}>
      <div
        ref={scrollElementRef}
        className="virtual-list-scroll"
        style={{ height: '100%', overflow: 'auto', WebkitOverflowScrolling: 'touch' }}
        onScroll={handleScroll}
      >
        <div style={{ height: totalHeight, position: 'relative' }}>
          {visibleItems.map(({ item, index, top, height }) => (
            <div
              key={index}
              style={{
                position: 'absolute',
                top,
                left: 0,
                right: 0,
                height,
                overflow: 'hidden'
              }}
            >
              {renderItem(item, index)}
            </div>
          ))}

          {loading && (
            <div
              style={{
                position: 'absolute',
                top: totalHeight,
                left: 0,
                right: 0,
                height: 50,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <div className="loading-spinner">加载中...</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

VirtualList.displayName = 'VirtualList'

export function withVirtualization<T, P extends { items: T[] }>(
  ListComponent: React.ComponentType<P>,
  options: {
    itemHeight: number | ((index: number, item: T) => number)
    containerHeight: number
    overscan?: number
  }
) {
  const VirtualizedList = memo((props: P) => {
    const renderItem = useCallback((item: T, index: number) => {
      void index
      return <ListComponent {...props} items={[item]} />
    }, [props])

    return (
      <VirtualList
        items={props.items}
        itemHeight={options.itemHeight}
        containerHeight={options.containerHeight}
        overscan={options.overscan}
        renderItem={renderItem}
      />
    )
  })

  VirtualizedList.displayName = `Virtualized${ListComponent.displayName ?? ListComponent.name ?? 'List'}`

  return VirtualizedList
}

export function useVirtualList<T>(
  items: T[],
  itemHeight: number | ((index: number, item: T) => number),
  containerHeight: number,
  overscan = 5
) {
  const [scrollTop, setScrollTop] = useState(0)

  const getItemHeight = useCallback(
    (index: number): number => {
      if (typeof itemHeight === 'function') {
        return itemHeight(index, items[index])
      }
      return itemHeight
    },
    [itemHeight, items]
  )

  const itemInfos = useMemo<ItemInfo[]>(() => {
    const infos: ItemInfo[] = []
    let top = 0

    for (let index = 0; index < items.length; index += 1) {
      const height = getItemHeight(index)
      infos.push({ index, top, height })
      top += height
    }

    return infos
  }, [items, getItemHeight])

  const totalHeight = useMemo(() => {
    if (itemInfos.length === 0) {
      return 0
    }
    const lastItem = itemInfos[itemInfos.length - 1]
    return lastItem.top + lastItem.height
  }, [itemInfos])

  const findStartIndex = useCallback(
    (currentScrollTop: number): number => {
      let left = 0
      let right = itemInfos.length - 1

      while (left <= right) {
        const mid = Math.floor((left + right) / 2)
        const item = itemInfos[mid]

        if (item.top <= currentScrollTop && item.top + item.height > currentScrollTop) {
          return mid
        }

        if (item.top < currentScrollTop) {
          left = mid + 1
        } else {
          right = mid - 1
        }
      }

      return Math.max(0, Math.min(left, itemInfos.length - 1))
    },
    [itemInfos]
  )

  const visibleRange = useMemo(() => {
    if (itemInfos.length === 0) {
      return { start: 0, end: 0 }
    }

    const startIndex = findStartIndex(scrollTop)
    let endIndex = startIndex
    let currentTop = itemInfos[startIndex].top

    while (endIndex < itemInfos.length && currentTop < scrollTop + containerHeight) {
      currentTop += itemInfos[endIndex].height
      endIndex += 1
    }

    const start = Math.max(0, startIndex - overscan)
    const end = Math.min(itemInfos.length, endIndex + overscan)

    return { start, end }
  }, [containerHeight, findStartIndex, itemInfos, overscan, scrollTop])

  return {
    totalHeight,
    visibleRange,
    setScrollTop,
    itemInfos
  }
}

export default VirtualList
