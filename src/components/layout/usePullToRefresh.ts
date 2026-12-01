import { useEffect, useRef, useState } from 'react'

const THRESHOLD = 60
const MAX_PULL = 84

interface PullToRefreshState {
  pullDistance: number
  refreshing: boolean
  ready: boolean
}

export function usePullToRefresh(
  scrollEl: HTMLElement | null,
  onRefresh: () => void,
): PullToRefreshState {
  const [pullDistance, setPullDistance] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const startRef = useRef<{ x: number; y: number } | null>(null)
  const pullRef = useRef(0)
  const refreshingRef = useRef(false)

  useEffect(() => {
    if (!scrollEl) return

    function onTouchStart(event: TouchEvent) {
      if (refreshingRef.current || !scrollEl || scrollEl.scrollTop > 0) return
      const touch = event.touches[0]
      if (!touch) return
      startRef.current = { x: touch.clientX, y: touch.clientY }
    }

    function onTouchMove(event: TouchEvent) {
      const start = startRef.current
      if (!start || refreshingRef.current || !scrollEl) return
      if (scrollEl.scrollTop > 0) {
        startRef.current = null
        pullRef.current = 0
        setPullDistance(0)
        return
      }
      const touch = event.touches[0]
      if (!touch) return
      const dy = touch.clientY - start.y
      const dx = Math.abs(touch.clientX - start.x)
      if (dy <= 10 || dy < dx * 1.4) {
        if (pullRef.current !== 0) {
          pullRef.current = 0
          setPullDistance(0)
        }
        return
      }
      const next = Math.min(MAX_PULL, Math.round((dy - 10) * 0.45))
      pullRef.current = next
      setPullDistance(next)
    }

    function onTouchEnd() {
      startRef.current = null
      const pulled = pullRef.current
      pullRef.current = 0
      if (pulled >= THRESHOLD && !refreshingRef.current) {
        refreshingRef.current = true
        setRefreshing(true)
        setPullDistance(44)
        onRefresh()
        window.setTimeout(() => {
          refreshingRef.current = false
          setRefreshing(false)
          setPullDistance(0)
        }, 650)
        return
      }
      setPullDistance(0)
    }

    scrollEl.addEventListener('touchstart', onTouchStart, { passive: true })
    scrollEl.addEventListener('touchmove', onTouchMove, { passive: true })
    scrollEl.addEventListener('touchend', onTouchEnd, { passive: true })
    scrollEl.addEventListener('touchcancel', onTouchEnd, { passive: true })

    return () => {
      scrollEl.removeEventListener('touchstart', onTouchStart)
      scrollEl.removeEventListener('touchmove', onTouchMove)
      scrollEl.removeEventListener('touchend', onTouchEnd)
      scrollEl.removeEventListener('touchcancel', onTouchEnd)
    }
  }, [onRefresh, scrollEl])

  return {
    pullDistance,
    refreshing,
    ready: pullDistance >= THRESHOLD,
  }
}
