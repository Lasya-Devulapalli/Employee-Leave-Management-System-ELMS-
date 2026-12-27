import { useEffect, useRef } from "react";

// Keep the current view mounted so edits, filters and scroll position survive updates.
export default function useLiveData(load, key) {
  const latest = useRef(load);
  useEffect(() => { latest.current = load; }, [load]);

  useEffect(() => {
    let running = false;
    let initial = true;
    async function update() {
      if (running || document.hidden || !navigator.onLine) return;
      running = true;
      try {
        await latest.current(!initial);
        initial = false;
      } finally {
        running = false;
      }
    }
    update();
    const interval = setInterval(update, 5000);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("online", update);
    window.addEventListener("focus", update);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("online", update);
      window.removeEventListener("focus", update);
    };
  }, [key]);
}
