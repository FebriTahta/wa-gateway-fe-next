"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import {
  CheckIcon,
  CopyIcon,
  KeyRoundIcon,
  Loader2Icon,
  QrCodeIcon,
  RefreshCwIcon,
  ServerCrashIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { api, API_URL, type ConnectionStatus, type WAState } from "@/lib/api"
import { cn } from "@/lib/utils"

const STATUS_LABEL: Record<ConnectionStatus, string> = {
  disconnected: "Terputus",
  connecting: "Menghubungkan",
  qr: "Menunggu scan",
  connected: "Terhubung",
}

export function StatusBadge({ status }: { status?: ConnectionStatus }) {
  if (!status) return <Badge variant="outline">Backend offline</Badge>
  const variant =
    status === "connected" ? "default" : status === "disconnected" ? "destructive" : "secondary"
  return <Badge variant={variant}>{STATUS_LABEL[status]}</Badge>
}

const QR_STEPS = [
  "Buka WhatsApp di HP yang nomornya akan dipakai.",
  "Ketuk ⋮ (Android) atau Pengaturan (iPhone), lalu Perangkat tertaut.",
  "Ketuk Tautkan perangkat, lalu arahkan kamera ke QR.",
]

const CODE_STEPS = [
  "Masukkan nomor WhatsApp yang akan ditautkan, lalu klik Minta kode.",
  "Di HP: Perangkat tertaut → Tautkan perangkat → Tautkan dengan nomor telepon saja.",
  "Ketik kode 8 karakter yang muncul di sini.",
]

/** Grace period before calling the backend unreachable, so the page doesn't flash an error on load. */
const OFFLINE_GRACE_MS = 3000

export function ConnectPanel({ state, online }: { state: WAState | null; online: boolean }) {
  const [method, setMethod] = useState<"qr" | "code">("qr")
  const [graceOver, setGraceOver] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setGraceOver(true), OFFLINE_GRACE_MS)
    return () => clearTimeout(t)
  }, [])

  const status = online ? state?.status : undefined
  const steps = method === "qr" ? QR_STEPS : CODE_STEPS

  return (
    // Plain block scrolling (no flex centering on the scroll container) so tall content is never
    // clipped at the top on short screens or when zoomed in.
    <div className="h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-8">
          <div className="min-w-0 space-y-1">
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Tautkan / Hubungkan WhatsApp</h1>
            <p className="text-sm text-muted-foreground">
              Setelah terhubung, pesan baru akan muncul sebagai room di Inbox.
            </p>
          </div>
          {/* The top bar shows the badge on wider screens */}
          <span className="sm:hidden">
            <StatusBadge status={status} />
          </span>
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
          {/* Connect card first on small screens, on the right on large ones */}
          <section className="rounded-2xl border bg-card shadow-sm lg:order-2">
            {!online ? (
              graceOver ? (
                <BackendOffline />
              ) : (
                <CenteredNote icon={<Loader2Icon className="size-6 animate-spin" />}>
                  Menghubungi backend…
                </CenteredNote>
              )
            ) : (
              <>
                <MethodSwitch method={method} onChange={setMethod} />
                <div className="p-4 sm:p-6">
                  {state?.error && status !== "qr" && (
                    <div className="mb-4 flex gap-2 rounded-xl bg-amber-500/10 px-3 py-2.5 text-sm text-amber-800 dark:text-amber-200">
                      <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" />
                      <span className="min-w-0 break-words">{state.error}</span>
                    </div>
                  )}
                  {method === "qr" ? (
                    <QrMethod state={state} onUseCode={() => setMethod("code")} />
                  ) : (
                    <CodeMethod />
                  )}
                </div>
              </>
            )}
          </section>

          <aside className="space-y-4 lg:order-1">
            <div className="rounded-2xl border bg-card p-5 sm:p-6">
              <h2 className="font-medium">
                {method === "qr" ? "Cara scan QR" : "Cara memakai kode pairing"}
              </h2>
              <ol className="mt-4 space-y-3">
                {steps.map((s, i) => (
                  <li key={s} className="flex gap-3 text-sm">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                      {i + 1}
                    </span>
                    <span className="pt-0.5 text-muted-foreground">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="flex gap-3 rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">
              <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
              <p>
                Sesi disimpan di server, jadi Anda cukup menautkan sekali. Gunakan nomor cadangan;
                akses tidak resmi seperti ini bisa membuat nomor diblokir WhatsApp.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

function MethodSwitch({
  method,
  onChange,
}: {
  method: "qr" | "code"
  onChange: (m: "qr" | "code") => void
}) {
  const items = [
    { id: "qr", label: "Scan QR", icon: QrCodeIcon },
    { id: "code", label: "Kode pairing", icon: SmartphoneIcon },
  ] as const
  return (
    <div className="border-b p-2">
      <div role="tablist" className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
        {items.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={method === id}
            onClick={() => onChange(id)}
            className={cn(
              "flex h-9 items-center justify-center gap-2 rounded-lg text-sm font-medium text-muted-foreground transition-colors",
              method === id ? "bg-background text-foreground shadow-sm" : "hover:text-foreground"
            )}
          >
            <Icon className="size-4" />
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

function QrMethod({ state, onUseCode }: { state: WAState | null; onUseCode: () => void }) {
  const [busy, setBusy] = useState(false)
  const status = state?.status

  async function generate() {
    setBusy(true)
    try {
      await api.login()
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Responsive square: shrinks with the card, never larger than 288px */}
      <div className="relative aspect-square w-full max-w-72">
        {status === "qr" && state?.qr ? (
          // White frame keeps the QR's quiet zone readable in dark mode.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={state.qr}
            alt="QR code untuk menautkan WhatsApp"
            className="size-full rounded-2xl border bg-white p-3 [image-rendering:pixelated]"
          />
        ) : status === "connecting" || busy ? (
          <div className="flex size-full flex-col items-center justify-center gap-3 rounded-2xl border bg-muted/50 text-sm text-muted-foreground">
            <Loader2Icon className="size-6 animate-spin" />
            Menyiapkan QR…
          </div>
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed p-6 text-center">
            <QrCodeIcon className="size-10 text-muted-foreground/60" />
            <p className="text-sm text-muted-foreground">QR belum dibuat</p>
          </div>
        )}
      </div>

      {status === "qr" && state?.qrExpiry ? (
        <QrCountdown key={state.qrExpiry} expiry={state.qrExpiry} />
      ) : (
        <Button className="h-10 w-full max-w-72" onClick={generate} disabled={busy || status === "connecting"}>
          {busy || status === "connecting" ? <Loader2Icon className="animate-spin" /> : <QrCodeIcon />}
          {state?.error ? "Buat QR baru" : "Generate QR"}
        </Button>
      )}

      <p className="text-center text-xs text-muted-foreground">
        Membuka halaman ini dari HP yang sama?{" "}
        <button type="button" onClick={onUseCode} className="font-medium text-primary underline-offset-4 hover:underline">
          Pakai kode pairing
        </button>
      </p>
    </div>
  )
}

function QrCountdown({ expiry }: { expiry: number }) {
  const now = useNow()
  // Remounted (via key) for every new QR, so this is the full lifetime of the current code.
  const [total] = useState(() => Math.max(1, expiry - Date.now()))
  const left = now == null ? total : Math.max(0, expiry - now)
  return (
    <div className="w-full max-w-72 space-y-1.5">
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-1000 ease-linear"
          style={{ width: `${Math.min(100, (left / total) * 100)}%` }}
        />
      </div>
      <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <RefreshCwIcon className="size-3" />
        QR berganti otomatis dalam {Math.ceil(left / 1000)} dtk
      </p>
    </div>
  )
}

function CodeMethod() {
  const [phone, setPhone] = useState("")
  const [code, setCode] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      const res = await api.pairPhone(phone)
      setCode(res.code)
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <form onSubmit={submit} className="space-y-2">
        <label htmlFor="pair-phone" className="text-sm font-medium">
          Nomor WhatsApp yang akan ditautkan
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id="pair-phone"
            placeholder="081234567890"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            autoComplete="tel"
            className="h-10 min-w-0 flex-1"
          />
          <Button type="submit" className="h-10 sm:w-auto" disabled={busy || !phone.trim()}>
            {busy ? <Loader2Icon className="animate-spin" /> : <KeyRoundIcon />}
            Minta kode
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">Format 08xx atau 628xx.</p>
      </form>

      {code && (
        <div className="space-y-3 rounded-2xl border bg-muted/40 p-4 text-center">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Kode pairing
          </p>
          {/* Scales with the card width and wraps instead of overflowing on narrow phones */}
          <p className="font-mono text-[clamp(1.5rem,7vw,2.25rem)] leading-tight font-semibold tracking-[0.15em] break-all select-all">
            {code}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              await navigator.clipboard.writeText(code.replace(/-/g, ""))
              setCopied(true)
              setTimeout(() => setCopied(false), 1500)
            }}
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
            {copied ? "Disalin" : "Salin kode"}
          </Button>
          <p className="text-xs text-muted-foreground">Kode berlaku beberapa menit. Minta kode baru bila kedaluwarsa.</p>
        </div>
      )}
    </div>
  )
}

const noopSubscribe = () => () => { }

/** Shown when the SSE stream can't be opened: lists what to check on a real server. */
function BackendOffline() {
  // window.location is only available in the browser; "" during server render.
  const origin = useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => ""
  )
  const checks = [
    {
      title: "Backend berjalan",
      body: (
        <>
          Dari server, jalankan <Code>curl {API_URL}/api/health</Code>. Hasilnya harus{" "}
          <Code>{'{"status":"ok"}'}</Code>.
        </>
      ),
    },
    {
      title: "CORS mengizinkan halaman ini",
      body: (
        <>
          Env backend <Code>CORS_ORIGINS</Code> harus memuat <Code>{origin || "origin halaman ini"}</Code>{" "}
          (tanpa garis miring di akhir), lalu restart backend. Tidak perlu bila API dan dashboard
          berada di domain yang sama.
        </>
      ),
    },
    {
      title: "URL API benar",
      body: (
        <>
          Dashboard ini memanggil <Code>{API_URL}</Code>. Jika salah, ubah{" "}
          <Code>NEXT_PUBLIC_API_URL</Code> di <Code>.env.local</Code> lalu jalankan{" "}
          <Code>npm run build</Code> ulang.
        </>
      ),
    },
    {
      title: "HTTPS konsisten",
      body: <>Halaman HTTPS tidak bisa memanggil API HTTP (mixed content). Pakai HTTPS di keduanya.</>,
    },
  ]

  return (
    <div className="p-4 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
          <ServerCrashIcon className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="font-medium">Tidak bisa terhubung ke backend</p>
          <p className="text-sm text-muted-foreground">
            Halaman akan mencoba menyambung ulang secara otomatis. Periksa hal berikut:
          </p>
        </div>
      </div>
      <ol className="mt-5 space-y-4">
        {checks.map((c, i) => (
          <li key={c.title} className="flex gap-3 text-sm">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
              {i + 1}
            </span>
            <div className="min-w-0 space-y-0.5">
              <p className="font-medium">{c.title}</p>
              <p className="break-words text-muted-foreground">{c.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <Button variant="outline" className="mt-5 h-10 w-full" onClick={() => window.location.reload()}>
        <RefreshCwIcon /> Muat ulang halaman
      </Button>
    </div>
  )
}

function Code({ children }: { children: React.ReactNode }) {
  return <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.8em] break-all">{children}</code>
}

function CenteredNote({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 p-10 text-sm text-muted-foreground">
      {icon}
      {children}
    </div>
  )
}

/** Current time ticking every second; null until mounted (avoids hydration mismatch). */
function useNow() {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    const tick = () => setNow(Date.now())
    const t = setInterval(tick, 1000)
    const first = setTimeout(tick, 0)
    return () => {
      clearInterval(t)
      clearTimeout(first)
    }
  }, [])
  return now
}
