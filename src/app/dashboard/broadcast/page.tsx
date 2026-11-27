"use client"

import { useState } from "react"

import { BroadcastForm } from "@/components/broadcast-form"
import { BroadcastHistory, BroadcastMonitor } from "@/components/broadcast-monitor"
import { useWhatsAppContext } from "@/components/whatsapp-provider"
import type { BroadcastDetail } from "@/lib/api"
import { recipientsToText } from "@/lib/broadcast"

export default function BroadcastPage() {
  const { broadcasts, connected, onBroadcastEvent } = useWhatsAppContext()
  const [recipientsText, setRecipientsText] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [started, setStarted] = useState<BroadcastDetail | undefined>()

  // Default to the newest broadcast until the user picks one.
  const selected = broadcasts.find((b) => b.id === selectedId) ?? broadcasts[0] ?? null
  const busy = broadcasts.some((b) => b.status === "running" || b.status === "paused")

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto grid max-w-7xl gap-6 p-3 md:p-6 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)]">
        <BroadcastForm
          recipientsText={recipientsText}
          onRecipientsTextChange={setRecipientsText}
          connected={connected}
          busy={busy}
          onStarted={(b) => {
            setStarted(b)
            setSelectedId(b.id)
          }}
        />

        <div className="flex min-h-0 min-w-0 flex-col gap-4 lg:h-[calc(100svh-3.5rem-3rem)]">
          {selected && (
            <BroadcastMonitor
              key={selected.id}
              broadcast={selected}
              initialDetail={started}
              onBroadcastEvent={onBroadcastEvent}
              onReuseRecipients={(list) => {
                setRecipientsText(recipientsToText(list))
                document.getElementById("bc-to")?.focus()
              }}
            />
          )}
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Riwayat broadcast
            </p>
            <BroadcastHistory
              broadcasts={broadcasts}
              selected={selected?.id ?? null}
              onSelect={setSelectedId}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
