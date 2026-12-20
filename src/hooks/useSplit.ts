import {
  useEffect,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from "react";

const KEY = "split-ratio";
const DEFAULT = 0.42; // response panel = 42% of the main area
const MIN_REQUEST = 240; // px
const MIN_RESPONSE = 140; // px
const STEP = 0.03; // keyboard step

export function useSplit(containerRef: RefObject<HTMLElement | null>) {
  const [ratio, setRatio] = useState(() => {
    const saved = Number(localStorage.getItem(KEY));
    return saved > 0 && saved < 1 ? saved : DEFAULT;
  });
  const [dragging, setDragging] = useState(false);

  // Keep the response panel between its min height and (container - request min height)
  const clamp = (value: number, height: number) => {
    const min = MIN_RESPONSE / height;
    const max = Math.max(min, 1 - MIN_REQUEST / height);
    return Math.min(Math.max(value, min), max);
  };

  // Save only after the drag ends, not on every pixel
  useEffect(() => {
    if (!dragging) localStorage.setItem(KEY, String(ratio));
  }, [ratio, dragging]);

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId); // keep receiving moves outside the handle
    setDragging(true);
  };

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (!dragging || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    // Response height = distance from the pointer to the bottom of the container
    setRatio(clamp((rect.bottom - e.clientY) / rect.height, rect.height));
  };

  const stop = () => setDragging(false);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const h = containerRef.current?.getBoundingClientRect().height;
    if (!h) return;
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setRatio((r) => clamp(r + STEP, h)); // divider moves up, response grows
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setRatio((r) => clamp(r - STEP, h));
    }
  };

  return {
    ratio,
    dragging,
    handleProps: {
      role: "separator",
      "aria-orientation": "horizontal" as const,
      "aria-label": "Resize request and response panels",
      "aria-valuenow": Math.round(ratio * 100),
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      tabIndex: 0,
      onPointerDown,
      onPointerMove,
      onPointerUp: stop,
      onPointerCancel: stop,
      onDoubleClick: () => setRatio(DEFAULT),
      onKeyDown,
    },
  };
}
