import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';

/* A quick tap can end before the face has visibly moved, so each press is held
   down for a moment. The face also leans towards the side that was pressed. */

const HOLD_MS = 90;
const RELEASED_BY = ['pointerup', 'pointercancel', 'dragend', 'blur', 'keyup'] as const;

export function usePress() {
  const [tilt, setTilt] = useState<number | null>(null);
  const since = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const isDown = tilt !== null;

  function press(key: HTMLElement, clientX?: number) {
    const box = key.getBoundingClientRect();
    const side = clientX === undefined ? 0 : ((clientX - box.left) / box.width) * 2 - 1;
    const lean = Math.min(1.6, 110 / box.width);
    window.clearTimeout(timer.current);
    since.current = performance.now();
    setTilt(side * lean);
  }

  useEffect(() => {
    if (!isDown) return;
    const release = () => {
      window.clearTimeout(timer.current);
      const wait = Math.max(0, HOLD_MS - (performance.now() - since.current));
      timer.current = window.setTimeout(() => setTilt(null), wait);
    };
    // Coming back with the browser's Back button must not show a stuck key
    const reset = () => setTilt(null);
    RELEASED_BY.forEach((type) => window.addEventListener(type, release));
    window.addEventListener('pageshow', reset);
    return () => {
      RELEASED_BY.forEach((type) => window.removeEventListener(type, release));
      window.removeEventListener('pageshow', reset);
      window.clearTimeout(timer.current);
    };
  }, [isDown]);

  const style: CSSProperties = isDown ? { '--tilt': `${tilt.toFixed(2)}deg` } : {};

  return {
    isDown,
    style,
    handlers: {
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        if (event.button === 0) press(event.currentTarget, event.clientX);
      },
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        const works =
          event.key === 'Enter' || (event.key === ' ' && event.currentTarget.tagName === 'BUTTON');
        if (works && !event.repeat) press(event.currentTarget);
      },
    },
  };
}
