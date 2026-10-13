"use client"

import { createContext, useContext } from "react"

import { useWhatsApp } from "@/hooks/use-whatsapp"

type WhatsAppContextValue = ReturnType<typeof useWhatsApp> & { connected: boolean }

const WhatsAppContext = createContext<WhatsAppContextValue | null>(null)

/**
 * One SSE connection shared by every dashboard page, so switching menus keeps the inbox
 * (and the "new messages since" moment) intact.
 */
export function WhatsAppProvider({ children }: { children: React.ReactNode }) {
  const wa = useWhatsApp()
  const connected = wa.online && wa.state?.status === "connected"
  return <WhatsAppContext value={{ ...wa, connected }}>{children}</WhatsAppContext>
}

export function useWhatsAppContext() {
  const ctx = useContext(WhatsAppContext)
  if (!ctx) throw new Error("useWhatsAppContext must be used inside WhatsAppProvider")
  return ctx
}
