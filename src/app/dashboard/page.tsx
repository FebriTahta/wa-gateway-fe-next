"use client"

import { WifiOffIcon } from "lucide-react"

import { ConnectPanel } from "@/components/connect-panel"
import { Inbox } from "@/components/inbox"
import { useWhatsAppContext } from "@/components/whatsapp-provider"

export default function DashboardPage() {
  const { state, messages, online, connected, since, addMessage } = useWhatsAppContext()
  // Keep the inbox visible during short disconnects instead of jumping back to the login screen.
  const showInbox = connected || messages.length > 0

  if (!showInbox) return <ConnectPanel state={state} online={online} />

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
