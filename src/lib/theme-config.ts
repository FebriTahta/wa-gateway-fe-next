// Shared by the root layout (server) and the theme hook (client): keep React-free.

export const ACCENTS = [
  { id: "emerald", label: "Emerald", swatch: "oklch(0.65 0.15 160)" },
  { id: "blue", label: "Biru", swatch: "oklch(0.6 0.2 262)" },
  { id: "violet", label: "Ungu", swatch: "oklch(0.6 0.22 293)" },
  { id: "rose", label: "Rose", swatch: "oklch(0.64 0.21 12)" },
  { id: "amber", label: "Amber", swatch: "oklch(0.76 0.16 70)" },
  { id: "zinc", label: "Netral", swatch: "oklch(0.45 0 0)" },
] as const

export const RADII = [
  { id: "none", label: "0" },
  { id: "sm", label: "S" },
  { id: "md", label: "M" },
  { id: "lg", label: "L" },
  { id: "xl", label: "XL" },
] as const

export type Accent = (typeof ACCENTS)[number]["id"]
export type Radius = (typeof RADII)[number]["id"]

export interface ThemeSettings {
  accent: Accent
  radius: Radius
}

export const DEFAULT_THEME: ThemeSettings = { accent: "emerald", radius: "md" }

export const STORAGE_KEY = "wa-theme"
export const CHANGE_EVENT = "wa-theme-change"

/**
 * Runs in <head> before first paint so the stored accent/radius is applied without a flash.
 * Keep in sync with applyTheme.
 */
export const themeInitScript = `try{var t=JSON.parse(localStorage.getItem(${JSON.stringify(
  STORAGE_KEY
)})||"{}"),d=document.documentElement;d.dataset.accent=t.accent||${JSON.stringify(
  DEFAULT_THEME.accent
)};d.dataset.radius=t.radius||${JSON.stringify(DEFAULT_THEME.radius)}}catch(e){}`
