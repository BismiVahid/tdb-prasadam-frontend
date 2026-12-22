import { useSyncExternalStore } from 'react'

/**
 * True while the CSS media query matches, and updates when the window is resized.
 * Without `matchMedia` (for example in tests) it assumes a desktop-sized screen.
 */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      if (typeof window.matchMedia !== 'function') return () => {}
      const list = window.matchMedia(query)
      list.addEventListener('change', notify)
      return () => list.removeEventListener('change', notify)
    },
    () => (typeof window.matchMedia === 'function' ? window.matchMedia(query).matches : true),
    () => true,
  )
}
