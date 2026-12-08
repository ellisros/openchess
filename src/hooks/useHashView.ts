import { useCallback, useEffect, useState } from 'react'

export type View = 'home' | 'play'

const read = (): View => (location.hash === '#/play' ? 'play' : 'home')

/** Hash routing keeps deep links working on GitHub Pages without server rewrites. */
export function useHashView() {
  const [view, setView] = useState<View>(read)
  useEffect(() => {
    const onChange = () => setView(read())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  const go = useCallback((v: View) => {
    location.hash = v === 'play' ? '#/play' : '#/'
  }, [])
  return [view, go] as const
}
