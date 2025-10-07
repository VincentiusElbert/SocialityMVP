import { useEffect, useState } from 'react';

export function useMediaQuery(query: string): boolean {
  const getMatches = (mediaQuery: string): boolean => {
    if (typeof window === 'undefined' || typeof window.matchMedia === 'undefined') {
      return false;
    }
    return window.matchMedia(mediaQuery).matches;
  };

  const [matches, setMatches] = useState<boolean>(getMatches(query));

  useEffect(() => {
    const mediaQueryList = window.matchMedia(query);
    const handler = (event: MediaQueryListEvent) => setMatches(event.matches);

    // Initial check
    setMatches(mediaQueryList.matches);

    if (typeof mediaQueryList.addEventListener === 'function') {
      mediaQueryList.addEventListener('change', handler);
      return () => mediaQueryList.removeEventListener('change', handler);
    } else {
      // Safari < 14 fallback using deprecated API
      (mediaQueryList as MediaQueryList & { addListener: (listener: (ev: MediaQueryListEvent) => void) => void }).addListener(handler);
      return () => {
        (mediaQueryList as MediaQueryList & { removeListener: (listener: (ev: MediaQueryListEvent) => void) => void }).removeListener(handler);
      };
    }
  }, [query]);

  return matches;
}

export default useMediaQuery;
