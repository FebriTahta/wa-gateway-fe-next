"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { api, type Broadcast, type BroadcastEvent, type WAMessage, type WAState } from "@/lib/api"

const ts = (m: WAMessage) => new Date(m.timestamp).getTime()

/**
 * Live WhatsApp state and message feed over Server-Sent Events.
 *
 * Only messages from the moment the page was opened are kept: older ones (backend history,
 * offline messages WhatsApp re-delivers after a reconnect) are never shown.
 */
export function useWhatsApp() {
  // WhatsApp timestamps have 1s resolution, so round down to not drop a message
  // that arrives within the same second the page opened.
  const [since] = useState(() => Math.floor(Date.now() / 1000) * 1000)
  const [state, setState] = useState<WAState | null>(null)
  const [messages, setMessages] = useState<WAMessage[]>([])
  const [online, setOnline] = useState(false)
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([])
  const broadcastListeners = useRef(new Set<(e: BroadcastEvent) => void>())

  /** Subscribe to per-recipient broadcast updates; returns an unsubscribe function. */
  const onBroadcastEvent = useCallback((fn: (e: BroadcastEvent) => void) => {
    const set = broadcastListeners.current
    set.add(fn)
    return () => {
      set.delete(fn)
    }
  }, [])

  const addMessages = useCallback(
    (incoming: WAMessage[]) => {
      const fresh = incoming.filter((m) => ts(m) >= since)
      if (fresh.length === 0) return
      setMessages((prev) => {
        const seen = new Set(prev.map((m) => `${m.chat}/${m.id}`))
        const added = fresh.filter((m) => !seen.has(`${m.chat}/${m.id}`))
        if (added.length === 0) return prev
        return [...prev, ...added].sort((a, b) => ts(a) - ts(b))
      })
    },
    [since]
  )

  const addMessage = useCallback((msg: WAMessage) => addMessages([msg]), [addMessages])

  useEffect(() => {
    const es = new EventSource(api.eventsUrl())

    es.onopen = () => {
      setOnline(true)
      // Resync after (re)connecting: picks up new messages missed while the stream was down.
      api.messages(since).then(addMessages).catch(() => {})
      api.broadcasts().then(setBroadcasts).catch(() => {})
    }
    es.onerror = () => setOnline(false)
    es.addEventListener("state", (e) => setState(JSON.parse((e as MessageEvent).data)))
    es.addEventListener("message", (e) => addMessage(JSON.parse((e as MessageEvent).data)))
    es.addEventListener("broadcast", (e) => {
      const ev: BroadcastEvent = JSON.parse((e as MessageEvent).data)
      setBroadcasts((prev) => {
        const i = prev.findIndex((b) => b.id === ev.broadcast.id)
        if (i === -1) return [ev.broadcast, ...prev]
        const next = [...prev]
        next[i] = ev.broadcast
        return next
      })
      for (const fn of broadcastListeners.current) fn(ev)
    })

    return () => es.close()
  }, [since, addMessage, addMessages])

  return { state, messages, online, since, addMessage, broadcasts, onBroadcastEvent }
}
