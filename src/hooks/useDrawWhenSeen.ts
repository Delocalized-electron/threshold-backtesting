import { useEffect, useRef, useState } from 'react';
import { prefersStill } from './motion';

/** Plays a drawing once, when `amount` of it (0 to 1) is on screen. Without
    JavaScript, or with reduced motion, the drawing is simply finished. */
export function useDrawWhenSeen<T extends Element>(amount: number) {
  const ref = useRef<T>(null);
  const [drawing, setDrawing] = useState('');

  useEffect(() => {
    const element = ref.current;
    if (!element || prefersStill() || !('IntersectionObserver' in window)) return;
    // The page is built as finished HTML, so only the browser can decide to hide it first
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDrawing('can-draw');
    const watcher = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setDrawing('can-draw is-seen');
        watcher.disconnect();
      },
      { threshold: amount },
    );
    watcher.observe(element);
    return () => watcher.disconnect();
  }, [amount]);

  return [ref, drawing] as const;
}
