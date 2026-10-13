"use client"

import { WifiOffIcon } from "lucide-react"

import { ConnectionCard } from "@/components/connection-card"
import { Inbox } from "@/components/inbox"
import { useWhatsAppContext } from "@/components/whatsapp-provider"

export default function DashboardPage() {
  const { state, messages, online, connected, since, addMessage } = useWhatsAppContext()
  // Keep the inbox visible during short disconnects instead of jumping back to the login screen.
  const showInbox = connected || messages.length > 0

  if (!showInbox) {
    return (
      <div className="relative flex h-full items-center justify-center overflow-y-auto p-3 md:p-6">
        <div className="bg-grid absolute inset-0 mask-[radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
        <div className="absolute top-1/2 left-1/2 size-[480px] -translate-1/2 rounded-full bg-primary/15 blur-3xl" />
        <div className="relative w-full max-w-md space-y-4 py-6">
          <div className="space-y-1 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">Tautkan WhatsApp</h1>
            <p className="text-sm text-muted-foreground">
              Setelah terhubung, pesan baru akan muncul sebagai room di sini.
            </p>
          </div>
          <ConnectionCard state={state} online={online} />
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex h-full max-w-7xl flex-col gap-3 p-3 md:p-6">
      {!connected && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm">
          <WifiOffIcon className="size-4 text-amber-600 dark:text-amber-400" />
          {online
            ? "WhatsApp terputus. Mencoba menyambung kembali…"
            : "Backend tidak terjangkau. Pesan baru akan muncul lagi setelah tersambung."}
        </div>
      )}
      <div className="min-h-0 flex-1">
        <Inbox messages={messages} connected={connected} since={since} onSent={addMessage} />
      </div>
    </div>
  )
}
