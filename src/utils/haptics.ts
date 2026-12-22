type HapticKind = "tap" | "select" | "success" | "subtle" | "error" | "warning";

const patterns: Record<HapticKind, number | number[]> = {
  subtle: 6,
  tap: 9,
  select: 13,
  success: [10, 35, 10],
  error: [50, 30, 50],
  warning: [20, 20, 20, 20, 20],
};

export function triggerHaptic(kind: HapticKind): void {
  if (typeof window === "undefined") return;
  const enabled = localStorage.getItem("fragpedia_haptics_v1") !== "false";
  if (!enabled) return;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;
  if (!navigator.vibrate) return;

  const pattern = patterns[kind];
  navigator.vibrate(pattern);
}

import { useLocalStorage } from "@hooks/useLocalStorage";
import { useCallback } from "react";

export function useHaptics() {
  const [enabled, setEnabled] = useLocalStorage<boolean>("fragpedia_haptics_v1", true);

  const trigger = useCallback((kind: HapticKind) => {
    if (!enabled) return;
    triggerHaptic(kind);
  }, [enabled]);

  const toggle = useCallback(() => setEnabled(!enabled), [enabled, setEnabled]);

  return { enabled, toggle, trigger };
}
