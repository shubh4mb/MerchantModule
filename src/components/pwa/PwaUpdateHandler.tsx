import React, { useEffect, useRef, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";

const IDLE_TIMEOUT_MS = 90 * 1000; // 90 seconds of inactivity
const UPDATE_CHECK_INTERVAL_MS = 15 * 60 * 1000; // Check for SW updates every 15 min

/**
 * Listens for waiting service worker updates:
 * - Shows a non-intrusive toast so the user can reload immediately when ready.
 * - Automatically applies the update if the user is inactive for 90s or switches away from the tab.
 */
export const PwaUpdateHandler: React.FC = () => {
  const [dismissed, setDismissed] = useState(false);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      setInterval(() => {
        registration.update().catch(() => {});
      }, UPDATE_CHECK_INTERVAL_MS);
    },
  });

  useEffect(() => {
    if (!needRefresh) return;

    const applyUpdate = () => {
      updateServiceWorker(true).catch(() => {});
    };

    const resetIdleTimer = () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(applyUpdate, IDLE_TIMEOUT_MS);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        applyUpdate();
      }
    };

    const activityEvents: (keyof WindowEventMap)[] = [
      "pointerdown",
      "keydown",
      "scroll",
      "touchstart",
    ];

    activityEvents.forEach((evt) =>
      window.addEventListener(evt, resetIdleTimer, { passive: true })
    );
    document.addEventListener("visibilitychange", handleVisibilityChange);
    resetIdleTimer();

    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      activityEvents.forEach((evt) =>
        window.removeEventListener(evt, resetIdleTimer)
      );
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [needRefresh, updateServiceWorker]);

  if (!needRefresh || dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[calc(72px+env(safe-area-inset-bottom,0px))] md:bottom-4 right-4 z-[1050] flex items-center gap-3 rounded-xl bg-neutral-900 px-4 py-3 text-sm text-white shadow-xl border border-neutral-700"
    >
      <span>New update available</span>
      <button
        type="button"
        onClick={() => updateServiceWorker(true)}
        className="rounded-lg bg-white px-3 py-1 text-xs font-semibold text-neutral-900 hover:bg-neutral-200 transition"
      >
        Reload
      </button>
      <button
        type="button"
        onClick={() => {
          setDismissed(true);
          setNeedRefresh(false);
        }}
        aria-label="Dismiss update notification"
        className="text-neutral-400 hover:text-white text-xs px-1"
      >
        ✕
      </button>
    </div>
  );
};
