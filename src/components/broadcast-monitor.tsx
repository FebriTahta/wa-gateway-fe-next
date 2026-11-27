"use client"

import { useEffect, useState } from "react"
import {
  CheckCircle2Icon,
  CircleDashedIcon,
  CopyIcon,
  Loader2Icon,
  MegaphoneIcon,
  PaperclipIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  SquareIcon,
  XCircleIcon,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  api,
  type Broadcast,
  type BroadcastDetail,
  type BroadcastEvent,
  type BroadcastStatus,
  type Recipient,
  type RecipientStatus,
} from "@/lib/api"
import { formatBytes, formatDuration } from "@/lib/broadcast"
import { cn } from "@/lib/utils"

const STATUS: Record<BroadcastStatus, { label: string; className: string }> = {
  running: { label: "Berjalan", className: "bg-primary/15 text-primary" },
  paused: { label: "Dijeda", className: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  done: { label: "Selesai", className: "bg-muted text-muted-foreground" },
  cancelled: { label: "Dibatalkan", className: "bg-destructive/10 text-destructive" },
}

const RECIPIENT_ICON: Record<RecipientStatus, React.ReactNode> = {
  sent: <CheckCircle2Icon className="size-4 text-primary" />,
  failed: <XCircleIcon className="size-4 text-destructive" />,
  pending: <CircleDashedIcon className="size-4 text-muted-foreground" />,
}

const MAX_ROWS = 300
const timeFmt = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })

export function StatusPill({ status }: { status: BroadcastStatus }) {
  const s = STATUS[status]
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium", s.className)}>
      {status === "running" && <span className="size-1.5 animate-pulse rounded-full bg-current" />}
      {s.label}
    </span>
  )
}

export function BroadcastMonitor({
  broadcast,
  initialDetail,
  onBroadcastEvent,
  onReuseRecipients,
}: {
  broadcast: Broadcast
  initialDetail?: BroadcastDetail
  onBroadcastEvent: (fn: (e: BroadcastEvent) => void) => () => void
  onReuseRecipients: (recipients: Recipient[]) => void
}) {
  const id = broadcast.id
  const [detail, setDetail] = useState<BroadcastDetail | null>(
    initialDetail?.id === id ? initialDetail : null
  )
  const [filter, setFilter] = useState<RecipientStatus | "all">("all")
  const [acting, setActing] = useState(false)
  const now = useNow(broadcast.nextAt ? 500 : null)

  useEffect(() => {
    let cancelled = false
    api
      .broadcast(id)
      .then((d) => !cancelled && setDetail(d))
      .catch((err) => toast.error((err as Error).message))
    const off = onBroadcastEvent((ev) => {
      if (ev.broadcast.id !== id || ev.index == null || !ev.recipient) return
      const { index, recipient } = ev
      setDetail((d) => {
        if (!d || d.id !== id) return d
        const recipients = [...d.recipients]
        recipients[index] = recipient
        return { ...d, recipients }
      })
    })
    return () => {
      cancelled = true
      off()
    }
  }, [id, onBroadcastEvent])

  async function control(action: "pause" | "resume" | "cancel") {
    setActing(true)
    try {
      await api.controlBroadcast(id, action)
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setActing(false)
    }
  }

  const b = broadcast
  const processed = b.sent + b.failed
  const pct = b.total ? Math.round((processed / b.total) * 100) : 0
  const active = b.status === "running" || b.status === "paused"
  const recipients = detail?.id === id ? detail.recipients : []
  const visible = filter === "all" ? recipients : recipients.filter((r) => r.status === filter)
  const failed = recipients.filter((r) => r.status === "failed")
  const pending = recipients.filter((r) => r.status === "pending")
  const failedNumbers = failed.map((r) => r.to)
  const countdown = b.nextAt ? (new Date(b.nextAt).getTime() - now) / 1000 : null

  return (
    <div className="flex min-h-0 flex-col rounded-2xl border bg-card shadow-sm">
      <div className="space-y-4 border-b p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <StatusPill status={b.status} />
              <span className="text-xs text-muted-foreground">
                {dateFmt.format(new Date(b.createdAt))}
              </span>
            </div>
            {b.attachment && (
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <PaperclipIcon className="size-3.5 shrink-0" />
                <span className="min-w-0 truncate">{b.attachment.name}</span>
                <span className="shrink-0">· {formatBytes(b.attachment.size)}</span>
              </p>
            )}
            {b.message && <p className="line-clamp-2 text-sm whitespace-pre-wrap">{b.message}</p>}
          </div>
          {active && (
            <div className="flex gap-1.5">
              {b.status === "running" ? (
                <Button variant="outline" size="sm" disabled={acting} onClick={() => control("pause")}>
                  <PauseIcon /> Jeda
                </Button>
              ) : (
                <Button size="sm" disabled={acting} onClick={() => control("resume")}>
                  <PlayIcon /> Lanjutkan
                </Button>
              )}
              <Button variant="destructive" size="sm" disabled={acting} onClick={() => control("cancel")}>
                <SquareIcon /> Batalkan
              </Button>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div className="h-2.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-linear-to-r from-primary to-brand-2 transition-[width] duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex gap-3">
              <span>
                <strong className="text-primary">{b.sent}</strong> terkirim
              </span>
              <span>
                <strong className="text-destructive">{b.failed}</strong> gagal
              </span>
              <span>
                <strong>{b.total - processed}</strong> menunggu
              </span>
            </div>
            <span className="font-medium">{pct}%</span>
          </div>
          {active && (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              {b.status === "running" && <Loader2Icon className="size-3.5 animate-spin" />}
              {b.status === "paused"
                ? b.note || "Dijeda"
                : countdown != null
                  ? `${b.note || "Pesan berikutnya"} · ${formatDuration(Math.max(0, countdown))}`
                  : b.note || "Mengirim…"}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-b px-5 py-2.5">
        {(
          [
            ["all", "Semua", recipients.length],
            ["sent", "Terkirim", b.sent],
            ["failed", "Gagal", b.failed],
            ["pending", "Menunggu", b.total - processed],
          ] as const
        ).map(([key, label, n]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium transition-colors",
              filter === key ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {label} {n}
          </button>
        ))}
        <div className="ml-auto flex gap-1">
          {failedNumbers.length > 0 && (
            <Button
              variant="ghost"
              size="xs"
              onClick={async () => {
                await navigator.clipboard.writeText(failedNumbers.join("\n"))
                toast.success(`${failedNumbers.length} nomor gagal disalin`)
              }}
            >
              <CopyIcon /> Salin gagal
            </Button>
          )}
          {!active && (failed.length > 0 || pending.length > 0) && (
            <Button variant="ghost" size="xs" onClick={() => onReuseRecipients([...failed, ...pending])}>
              <RotateCcwIcon /> Kirim ulang yang belum terkirim
            </Button>
          )}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {!detail ? (
          <div className="flex justify-center p-8">
            <Loader2Icon className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : visible.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">Tidak ada nomor.</p>
        ) : (
          <ul className="divide-y text-sm">
            {visible.slice(0, MAX_ROWS).map((r) => (
              <li key={r.to} className="flex items-center gap-3 px-5 py-2">
                {RECIPIENT_ICON[r.status]}
                <div className="min-w-0">
                  <p className="font-mono text-xs">
                    {r.to}
                    {r.vars?.nama && <span className="ml-2 font-sans text-muted-foreground">{r.vars.nama}</span>}
                  </p>
                  {r.text && (
                    <p className="truncate text-xs text-muted-foreground" title={r.text}>
                      {r.text}
                    </p>
                  )}
                </div>
                <span className="ml-auto max-w-[45%] shrink-0 truncate text-right text-xs text-muted-foreground">
                  {r.status === "failed"
                    ? r.error
                    : r.sentAt
                      ? timeFmt.format(new Date(r.sentAt))
                      : ""}
                </span>
              </li>
            ))}
            {visible.length > MAX_ROWS && (
              <li className="px-5 py-3 text-center text-xs text-muted-foreground">
                +{visible.length - MAX_ROWS} nomor lainnya
              </li>
            )}
          </ul>
        )}
      </div>
    </div>
  )
}

export function BroadcastHistory({
  broadcasts,
  selected,
  onSelect,
}: {
  broadcasts: Broadcast[]
  selected: string | null
  onSelect: (id: string) => void
}) {
  if (broadcasts.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed p-10 text-center">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <MegaphoneIcon className="size-5" />
        </div>
        <p className="text-sm font-medium">Belum ada broadcast</p>
        <p className="max-w-xs text-xs text-muted-foreground">
          Progres pengiriman akan tampil di sini secara realtime setelah broadcast dimulai.
        </p>
      </div>
    )
  }
  return (
    <ul className="space-y-1.5">
      {broadcasts.map((b) => (
        <li key={b.id}>
          <button
            type="button"
            onClick={() => onSelect(b.id)}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition-colors",
              b.id === selected ? "border-primary/50 bg-primary/5" : "bg-card hover:bg-muted"
            )}
          >
            <StatusPill status={b.status} />
            <span className="flex min-w-0 flex-1 items-center gap-1.5 text-sm">
              {b.attachment && <PaperclipIcon className="size-3.5 shrink-0 text-muted-foreground" />}
              <span className="min-w-0 truncate">{b.message || b.attachment?.name}</span>
            </span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {b.sent + b.failed}/{b.total}
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

/** Current time, refreshed every `interval` ms while interval is non-null. */
function useNow(interval: number | null) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (interval == null) return
    const t = setInterval(() => setNow(Date.now()), interval)
    return () => clearInterval(t)
  }, [interval])
  return now
}
