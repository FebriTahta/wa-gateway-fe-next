"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import {
  ArrowLeftIcon,
  CheckCheckIcon,
  ContactIcon,
  CopyIcon,
  FileTextIcon,
  ImageIcon,
  InboxIcon,
  ListChecksIcon,
  Loader2Icon,
  MapPinIcon,
  MessageSquarePlusIcon,
  MicIcon,
  SearchIcon,
  SendIcon,
  SmileIcon,
  StickerIcon,
  UsersIcon,
  VideoIcon,
  XIcon,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { api, formatJID, type WAMessage } from "@/lib/api"
import { cn } from "@/lib/utils"

interface Room {
  jid: string
  name: string
  isGroup: boolean
  messages: WAMessage[]
  last: WAMessage
  /** Number of messages received (not sent) in this room. */
  incoming: number
}

const NEW_CHAT = "__new__"

const timeFmt = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" })
const formatTime = (iso: string | number) => timeFmt.format(new Date(iso))

const TYPE_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  image: ImageIcon,
  video: VideoIcon,
  document: FileTextIcon,
  audio: MicIcon,
  sticker: StickerIcon,
  location: MapPinIcon,
  contact: ContactIcon,
  poll: ListChecksIcon,
  reaction: SmileIcon,
}

const TYPE_LABEL: Record<string, string> = {
  image: "Foto",
  video: "Video",
  document: "Dokumen",
  audio: "Pesan suara",
  sticker: "Stiker",
  location: "Lokasi",
  contact: "Kontak",
  poll: "Polling",
  reaction: "Reaksi",
  other: "Pesan",
  unknown: "Pesan",
}

function buildRooms(messages: WAMessage[]): Room[] {
  const map = new Map<string, Room>()
  for (const m of messages) {
    let room = map.get(m.chat)
    if (!room) {
      room = {
        jid: m.chat,
        name: "",
        isGroup: m.isGroup,
        messages: [],
        last: m,
        incoming: 0,
      }
      map.set(m.chat, room)
    }
    room.messages.push(m)
    room.last = m
    if (!m.fromMe) room.incoming++
    if (m.isGroup && m.chatName) room.name = m.chatName
    else if (!m.isGroup && !m.fromMe && m.pushName) room.name = m.pushName
  }
  for (const r of map.values()) {
    if (!r.name) r.name = r.isGroup ? "Grup" : formatJID(r.jid)
  }
  return [...map.values()].sort(
    (a, b) => new Date(b.last.timestamp).getTime() - new Date(a.last.timestamp).getTime()
  )
}

function hue(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360
  return h
}

function initials(name: string) {
  const parts = name.replace(/[^\p{L}\p{N} ]/gu, "").trim().split(/\s+/)
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "#"
}

function Avatar({ room, className }: { room: Pick<Room, "jid" | "name" | "isGroup">; className?: string }) {
  const h = hue(room.jid)
  return (
    <div
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
        className
      )}
      style={{
        background: `oklch(0.9 0.06 ${h})`,
        color: `oklch(0.38 0.1 ${h})`,
      }}
    >
      {room.isGroup ? <UsersIcon className="size-5" /> : initials(room.name)}
    </div>
  )
}

function preview(m: WAMessage) {
  const label = m.text || `[${TYPE_LABEL[m.type] ?? m.type}]`
  if (m.fromMe) return `Anda: ${label}`
  if (m.isGroup) return `${m.pushName || formatJID(m.sender)}: ${label}`
  return label
}

export function Inbox({
  messages,
  connected,
  since,
  onSent,
}: {
  messages: WAMessage[]
  connected: boolean
  since: number
  onSent: (msg: WAMessage) => void
}) {
  const rooms = useMemo(() => buildRooms(messages), [messages])
  const [active, setActive] = useState<string | null>(null)
  // Per room: how many incoming messages the user has already seen.
  const [seen, setSeen] = useState<Record<string, number>>({})
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<"all" | "unread" | "group">("all")

  const activeRoom = rooms.find((r) => r.jid === active) ?? null
  const unreadOf = (r: Room) => (r.jid === active ? 0 : r.incoming - (seen[r.jid] ?? 0))
  const totalUnread = rooms.reduce((n, r) => n + unreadOf(r), 0)

  function open(jid: string | null) {
    // Mark both the room being left and the one being opened as read.
    setSeen((prev) => {
      const next = { ...prev }
      for (const id of [active, jid]) {
        const r = rooms.find((x) => x.jid === id)
        if (r) next[r.jid] = r.incoming
      }
      return next
    })
    setActive(jid)
  }

  useEffect(() => {
    const base = "Dashboard · WA Gateway"
    document.title = totalUnread > 0 ? `(${totalUnread}) ${base}` : base
  }, [totalUnread])

  const q = query.trim().toLowerCase()
  const visible = rooms.filter((r) => {
    if (filter === "unread" && unreadOf(r) === 0) return false
    if (filter === "group" && !r.isGroup) return false
    return !q || r.name.toLowerCase().includes(q) || r.jid.includes(q)
  })

  return (
    <div className="flex h-full min-h-0 overflow-hidden rounded-2xl border bg-card shadow-sm">
      {/* Room list */}
      <aside
        className={cn(
          "w-full shrink-0 flex-col border-r md:flex md:w-80 lg:w-96",
          active ? "hidden" : "flex"
        )}
      >
        <div className="space-y-3 border-b p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 font-semibold">
                Room
                {totalUnread > 0 && (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
                    {totalUnread}
                  </span>
                )}
              </h2>
              <p className="text-xs text-muted-foreground" suppressHydrationWarning>
                Pesan baru sejak {formatTime(since)}
              </p>
            </div>
            <Button
              size="icon"
              variant={active === NEW_CHAT ? "default" : "outline"}
              aria-label="Pesan baru"
              onClick={() => open(NEW_CHAT)}
              disabled={!connected}
            >
              <MessageSquarePlusIcon />
            </Button>
          </div>
          <div className="relative">
            <SearchIcon className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari room…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-8"
            />
          </div>
          <div className="flex gap-1.5">
            {(
              [
                ["all", "Semua"],
                ["unread", "Belum dibaca"],
                ["group", "Grup"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                  filter === id
                    ? "bg-primary/15 text-primary"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {rooms.length === 0 ? (
            <EmptyRooms connected={connected} />
          ) : visible.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">Tidak ada room yang cocok.</p>
          ) : (
            <ul className="space-y-0.5">
              {visible.map((r) => {
                const unread = unreadOf(r)
                const Icon = TYPE_ICON[r.last.type]
                return (
                  <li key={r.jid}>
                    <button
                      type="button"
                      onClick={() => open(r.jid)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors animate-in fade-in slide-in-from-top-1",
                        r.jid === active ? "bg-primary/10" : "hover:bg-muted"
                      )}
                    >
                      <Avatar room={r} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className={cn("truncate text-sm", unread > 0 ? "font-semibold" : "font-medium")}>
                            {r.name}
                          </p>
                          <span
                            className={cn(
                              "shrink-0 text-[11px]",
                              unread > 0 ? "font-medium text-primary" : "text-muted-foreground"
                            )}
                          >
                            {formatTime(r.last.timestamp)}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-2">
                          <p
                            className={cn(
                              "flex min-w-0 flex-1 items-center gap-1 truncate text-xs",
                              unread > 0 ? "text-foreground" : "text-muted-foreground"
                            )}
                          >
                            {r.last.fromMe && <CheckCheckIcon className="size-3.5 shrink-0 text-primary" />}
                            {Icon && <Icon className="size-3.5 shrink-0" />}
                            <span className="truncate">{preview(r.last)}</span>
                          </p>
                          {unread > 0 && (
                            <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">
                              {unread}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </aside>

      {/* Room view */}
      <section className={cn("min-w-0 flex-1 flex-col", active ? "flex" : "hidden md:flex")}>
        {active === NEW_CHAT ? (
          <NewChat
            connected={connected}
            onClose={() => open(null)}
            onSent={(msg) => {
              onSent(msg)
              open(msg.chat)
            }}
          />
        ) : activeRoom ? (
          <RoomView
            key={activeRoom.jid}
            room={activeRoom}
            connected={connected}
            onBack={() => open(null)}
            onSent={onSent}
          />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <InboxIcon className="size-7" />
            </div>
            <p className="font-medium">Pilih room</p>
            <p className="max-w-xs text-sm text-muted-foreground">
              Klik salah satu room di kiri untuk membaca dan membalas pesan barunya.
            </p>
          </div>
        )}
      </section>
    </div>
  )
}

function EmptyRooms({ connected }: { connected: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      <div className="relative flex size-14 items-center justify-center rounded-2xl bg-muted">
        <InboxIcon className="size-6 text-muted-foreground" />
        {connected && (
          <span className="absolute -top-1 -right-1 flex size-3">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex size-3 rounded-full bg-primary" />
          </span>
        )}
      </div>
      <p className="text-sm font-medium">{connected ? "Menunggu pesan baru…" : "Belum ada pesan"}</p>
      <p className="text-xs text-muted-foreground">
        Hanya pesan yang masuk setelah halaman ini dibuka yang ditampilkan. Setiap lawan bicara
        atau grup akan muncul sebagai room.
      </p>
    </div>
  )
}

function RoomView({
  room,
  connected,
  onBack,
  onSent,
}: {
  room: Room
  connected: boolean
  onBack: () => void
  onSent: (msg: WAMessage) => void
}) {
  const endRef = useRef<HTMLDivElement>(null)
  const count = room.messages.length

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [count])

  return (
    <>
      <header className="flex items-center gap-3 border-b px-4 py-3">
        <Button variant="ghost" size="icon" className="md:hidden" onClick={onBack} aria-label="Kembali">
          <ArrowLeftIcon />
        </Button>
        <Avatar room={room} className="size-10" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{room.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {room.isGroup ? "Grup · " : ""}
            {formatJID(room.jid)}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Salin JID"
          onClick={async () => {
            await navigator.clipboard.writeText(room.jid)
            toast.success("JID disalin")
          }}
        >
          <CopyIcon />
        </Button>
      </header>

      <div className="relative min-h-0 flex-1 overflow-y-auto bg-muted/30">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative space-y-1 p-4 md:px-8">
          <div className="mb-4 flex justify-center">
            <span className="rounded-full border bg-background/80 px-3 py-1 text-[11px] text-muted-foreground backdrop-blur">
              Pesan lama tidak ditampilkan
            </span>
          </div>
          {room.messages.map((m, i) => {
            const prev = room.messages[i - 1]
            const first = !prev || prev.fromMe !== m.fromMe || prev.sender !== m.sender
            return <Bubble key={m.id} m={m} first={first} showSender={room.isGroup && !m.fromMe && first} />
          })}
          <div ref={endRef} />
        </div>
      </div>

      <Composer
        disabled={!connected}
        onSend={async (text) => {
          const msg = await api.send(room.jid, text)
          onSent(msg)
        }}
      />
    </>
  )
}

function Bubble({ m, first, showSender }: { m: WAMessage; first: boolean; showSender: boolean }) {
  const Icon = TYPE_ICON[m.type]
  const senderName = m.pushName || formatJID(m.sender)
  return (
    <div
      className={cn(
        "flex animate-in fade-in slide-in-from-bottom-1",
        m.fromMe ? "justify-end" : "justify-start",
        first && "pt-2"
      )}
    >
      <div
        className={cn(
          "max-w-[min(80%,36rem)] rounded-2xl px-3.5 py-2 text-sm shadow-sm",
          m.fromMe ? "bg-primary text-primary-foreground" : "bg-card ring-1 ring-border",
          first && (m.fromMe ? "rounded-tr-md" : "rounded-tl-md")
        )}
      >
        {showSender && (
          <p className="mb-0.5 text-xs font-semibold" style={{ color: `oklch(0.6 0.15 ${hue(m.sender)})` }}>
            {senderName}
          </p>
        )}
        {m.type !== "text" && (
          <p className="mb-1 flex items-center gap-1.5 text-xs opacity-80">
            {Icon && <Icon className="size-3.5" />}
            {TYPE_LABEL[m.type] ?? m.type}
          </p>
        )}
        {m.text && <p className="break-words whitespace-pre-wrap">{m.text}</p>}
        <p className="mt-0.5 flex items-center justify-end gap-1 text-[10px] opacity-60">
          {formatTime(m.timestamp)}
          {m.fromMe && <CheckCheckIcon className="size-3" />}
        </p>
      </div>
    </div>
  )
}

function Composer({
  disabled,
  onSend,
}: {
  disabled: boolean
  onSend: (text: string) => Promise<void>
}) {
  const [text, setText] = useState("")
  const [sending, setSending] = useState(false)

  async function submit(e?: React.FormEvent) {
    e?.preventDefault()
    const value = text.trim()
    if (!value || sending) return
    setSending(true)
    try {
      await onSend(value)
      setText("")
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex items-end gap-2 border-t bg-card p-3">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            submit()
          }
        }}
        rows={1}
        placeholder={disabled ? "WhatsApp belum terhubung" : "Tulis pesan… (Enter kirim, Shift+Enter baris baru)"}
        disabled={disabled}
        className="field-sizing-content max-h-40 min-h-10 flex-1 resize-none rounded-xl border bg-background px-3.5 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:opacity-50"
      />
      <Button
        type="submit"
        size="icon-lg"
        className="size-10 rounded-xl"
        disabled={disabled || sending || !text.trim()}
        aria-label="Kirim"
      >
        {sending ? <Loader2Icon className="animate-spin" /> : <SendIcon />}
      </Button>
    </form>
  )
}

function NewChat({
  connected,
  onClose,
  onSent,
}: {
  connected: boolean
  onClose: () => void
  onSent: (msg: WAMessage) => void
}) {
  const [to, setTo] = useState("")
  return (
    <>
      <header className="flex items-center gap-3 border-b px-4 py-3">
        <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
          <MessageSquarePlusIcon className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-medium">Pesan baru</p>
          <p className="text-xs text-muted-foreground">Nomor 08xx / 628xx, atau JID grup (…@g.us)</p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Tutup">
          <XIcon />
        </Button>
      </header>
      <div className="flex-1 space-y-2 p-4 md:p-8">
        <label htmlFor="new-to" className="text-sm font-medium">
          Tujuan
        </label>
        <Input
          id="new-to"
          autoFocus
          placeholder="081234567890"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          inputMode="tel"
          className="h-10"
        />
        <p className="text-xs text-muted-foreground">
          Room akan muncul di daftar setelah pesan pertama terkirim.
        </p>
      </div>
      <Composer
        disabled={!connected || !to.trim()}
        onSend={async (text) => onSent(await api.send(to, text))}
      />
    </>
  )
}
