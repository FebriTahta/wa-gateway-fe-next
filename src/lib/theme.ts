"use client"

import { useSyncExternalStore } from "react"

import {
  CHANGE_EVENT,
  DEFAULT_THEME,
  STORAGE_KEY,
  type Accent,
  type Radius,
  type ThemeSettings,
} from "@/lib/theme-config"

function applyTheme(t: ThemeSettings) {
  const d = document.documentElement
  d.dataset.accent = t.accent
  d.dataset.radius = t.radius
}

function read(): ThemeSettings {
  const d = document.documentElement
  return {
    accent: (d.dataset.accent as Accent) || DEFAULT_THEME.accent,
    radius: (d.dataset.radius as Radius) || DEFAULT_THEME.radius,
  }
}

// useSyncExternalStore needs a stable snapshot, so cache by value.
let snapshot: ThemeSettings = DEFAULT_THEME
function getSnapshot(): ThemeSettings {
  const next = read()
  if (next.accent !== snapshot.accent || next.radius !== snapshot.radius) snapshot = next
  return snapshot
}

function subscribe(cb: () => void) {
  window.addEventListener(CHANGE_EVENT, cb)
  window.addEventListener("storage", cb)
  return () => {
    window.removeEventListener(CHANGE_EVENT, cb)
    window.removeEventListener("storage", cb)
  }
}

export function setThemeSettings(patch: Partial<ThemeSettings>) {
  const next = { ...read(), ...patch }
  applyTheme(next)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {}
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

/** Accent + radius chosen by the user; light/dark mode is handled by next-themes. */
export function useThemeSettings() {
  return useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_THEME)
}
