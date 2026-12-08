import { useCallback, useEffect, useState } from 'react'

export type View = 'home' | 'bot' | 'online' | 'play'

const VIEWS: View[] = ['bot', 'online', 'play']
const read = (): View => VIEWS.find((v) => location.hash === `#/${v}`) ?? 'home'

/** Hash routing keeps deep links working on GitHub Pages without server rewrites. */
export function useHashView() {
  const [view, setView] = useState<View>(read)
  useEffect(() => {
    const onChange = () => setView(read())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  const go = useCallback((v: View) => {
    location.hash = v === 'home' ? '#/' : `#/${v}`
  }, [])
  return [view, go] as const
}
