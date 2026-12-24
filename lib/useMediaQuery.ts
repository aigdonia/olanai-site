import { useCallback, useSyncExternalStore } from 'react';

/** The design switches between its phone and desktop layouts here. Keep in sync with --breakpoint-desk in index.css. */
export const DESKTOP = '(min-width: 820px)';
export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback((notify: () => void) => {
    const mq = window.matchMedia(query);
    mq.addEventListener('change', notify);
    return () => mq.removeEventListener('change', notify);
  }, [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => true);
}
