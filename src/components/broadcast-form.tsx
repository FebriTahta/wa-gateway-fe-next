"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import {
  BracesIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClipboardPasteIcon,
  FileAudioIcon,
  FileIcon,
  FileVideoIcon,
  PaperclipIcon,
  XIcon,
  ShuffleIcon,
  Loader2Icon,
  RocketIcon,
  SparklesIcon,
  TimerIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  api,
  MAX_ATTACHMENT_BYTES,
  type Attachment,
  type BroadcastDetail,
  type BroadcastSettings,
} from "@/lib/api"
import {
  estimateSeconds,
  formatBytes,
  formatDuration,
  parseRecipients,
  PRESETS,
  recipientsToText,
  type ParsedRecipients,
} from "@/lib/broadcast"
import { hasSpintax, renderTemplate, templateVariables } from "@/lib/template"
import { cn } from "@/lib/utils"

export function BroadcastForm({
  recipientsText,
  onRecipientsTextChange,
  connected,
  busy,
  onStarted,
}: {
  recipientsText: string
  onRecipientsTextChange: (v: string) => void
  connected: boolean
  /** Another broadcast is still running or paused. */
  busy: boolean
  onStarted: (b: BroadcastDetail) => void
}) {
  const [message, setMessage] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [settings, setSettings] = useState<BroadcastSettings>(PRESETS[0].settings)
  const [restEnabled, setRestEnabled] = useState(true)
  const [confirming, setConfirming] = useState(false)
  const [starting, setStarting] = useState(false)

  const parsed = parseRecipients(recipientsText)
  const count = parsed.recipients.length
  const known = new Set(["nomor", ...parsed.columns])
  const unknownVars = templateVariables(message).filter((v) => !known.has(v.name))
  const effective: BroadcastSettings = restEnabled ? settings : { ...settings, batchSize: 0 }
  const eta = estimateSeconds(count, effective)
  const activePreset = PRESETS.find(
    (p) =>
      p.settings.delayMin === settings.delayMin &&
      p.settings.delayMax === settings.delayMax &&
      p.settings.batchSize === settings.batchSize &&
      p.settings.batchSleep === settings.batchSleep
  )?.id

  const settingsError =
    settings.delayMin < 1
      ? "Delay minimal 1 detik"
      : settings.delayMax < settings.delayMin
        ? "Delay maksimum harus ≥ minimum"
        : restEnabled && (settings.batchSize < 1 || settings.batchSleep < 1)
          ? "Isi jumlah pesan dan lama istirahat"
          : null

  const canStart =
    connected &&
    !busy &&
    !starting &&
    count > 0 &&
    (message.trim() || file) &&
    !settingsError &&
    unknownVars.length === 0

  function set<K extends keyof BroadcastSettings>(key: K, value: string) {
    setSettings((s) => ({ ...s, [key]: Math.max(0, Math.floor(Number(value) || 0)) }))
    setConfirming(false)
  }

  async function start() {
    if (!confirming) {
      setConfirming(true)
      return
    }
    setStarting(true)
    try {
      const b = await api.startBroadcast({ recipients: parsed.recipients, message, ...effective }, file)
      toast.success(`Broadcast dimulai ke ${b.total} nomor`)
      setConfirming(false)
      onStarted(b)
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setStarting(false)
    }
  }

  return (
    <div className="space-y-5 rounded-2xl border bg-card p-5 shadow-sm">
      <div>
        <h2 className="font-semibold">Broadcast baru</h2>
        <p className="text-sm text-muted-foreground">
          Pesan dikirim satu per satu oleh server, jadi tetap berjalan walau halaman ditutup.
        </p>
      </div>

      {/* Recipients */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="bc-to" className="text-sm font-medium">
            Nomor tujuan
          </label>
          <div className="flex gap-1">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={async () => {
                try {
                  const text = await navigator.clipboard.readText()
                  onRecipientsTextChange(recipientsText ? `${recipientsText}\n${text}` : text)
                } catch {
                  toast.error("Izin clipboard ditolak. Tempel manual dengan Ctrl/Cmd+V.")
                }
              }}
            >
              <ClipboardPasteIcon /> Tempel
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={!recipientsText}
              onClick={() => onRecipientsTextChange(recipientsToText(parsed.recipients))}
            >
              <SparklesIcon /> Rapikan
            </Button>
          </div>
        </div>
        <textarea
          id="bc-to"
          value={recipientsText}
          onChange={(e) => {
            onRecipientsTextChange(e.target.value)
            setConfirming(false)
          }}
          rows={6}
          spellCheck={false}
          placeholder={"081234567890\n6289876543210, 0857-1111-2222\n\natau tabel dengan header:\nnomor,nama,kota\n081234567890,Rina,Bandung"}
          className="w-full resize-y rounded-xl border bg-background px-3.5 py-2.5 font-mono text-sm outline-none placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
        />
        <div className="flex flex-wrap gap-1.5 text-xs">
          <Chip tone="primary">{count} nomor valid</Chip>
          {parsed.mode === "table" && (
            <Chip>
              Tabel · kolom {parsed.columns.map((c) => `{${c}}`).join(" ") || "-"}
            </Chip>
          )}
          {parsed.duplicates > 0 && <Chip>{parsed.duplicates} duplikat dihapus</Chip>}
          {parsed.invalid.length > 0 && (
            <Chip tone="destructive" title={parsed.invalid.join(", ")}>
              {parsed.invalid.length} tidak valid: {parsed.invalid.slice(0, 3).join(", ")}
              {parsed.invalid.length > 3 && "…"}
            </Chip>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Pisahkan dengan baris baru, koma, atau titik koma. Untuk personalisasi, tempel tabel
          dari Excel / Google Sheets (atau CSV) dengan baris header berisi kolom{" "}
          <code className="rounded bg-muted px-1">nomor</code>; kolom lain menjadi variabel.
        </p>
      </div>

      <AttachmentPicker
        file={file}
        onChange={(f) => {
          setFile(f)
          setConfirming(false)
        }}
      />

      <MessageComposer
        message={message}
        onChange={(v) => {
          setMessage(v)
          setConfirming(false)
        }}
        parsed={parsed}
        file={file}
      />

      {/* Pacing */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Kecepatan pengiriman</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSettings(p.settings)
                setRestEnabled(true)
                setConfirming(false)
              }}
              className={cn(
                "rounded-xl border p-2.5 text-left transition-colors hover:bg-muted",
                activePreset === p.id && restEnabled && "border-primary bg-primary/10 ring-1 ring-primary"
              )}
            >
              <p className="text-sm font-medium">{p.label}</p>
              <p className="text-[11px] leading-tight text-muted-foreground">{p.hint}</p>
            </button>
          ))}
        </div>

        <div className="space-y-3 rounded-xl bg-muted/50 p-3.5">
          <div className="space-y-1.5">
            <p className="text-xs font-medium">Delay antar pesan (detik, acak)</p>
            <div className="flex items-center gap-2">
              <NumberInput
                aria-label="Delay minimum"
                value={settings.delayMin}
                onChange={(v) => set("delayMin", v)}
              />
              <span className="text-xs text-muted-foreground">sampai</span>
              <NumberInput
                aria-label="Delay maksimum"
                value={settings.delayMax}
                onChange={(v) => set("delayMax", v)}
              />
              <span className="text-xs text-muted-foreground">dtk</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={restEnabled}
                onChange={(e) => {
                  setRestEnabled(e.target.checked)
                  setConfirming(false)
                }}
                className="size-3.5 accent-(--primary)"
              />
              Istirahat (sleep) setiap beberapa pesan
            </label>
            <div
              className={cn("flex flex-wrap items-center gap-2", !restEnabled && "pointer-events-none opacity-40")}
            >
              <span className="text-xs text-muted-foreground">Setiap</span>
              <NumberInput
                aria-label="Jumlah pesan per batch"
                value={settings.batchSize}
                onChange={(v) => set("batchSize", v)}
              />
              <span className="text-xs text-muted-foreground">pesan, istirahat</span>
              <NumberInput
                aria-label="Lama istirahat dalam detik"
                value={settings.batchSleep}
                onChange={(v) => set("batchSleep", v)}
              />
              <span className="text-xs text-muted-foreground">dtk</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <TimerIcon className="size-4 text-primary" />
          {settingsError ? (
            <span className="text-destructive">{settingsError}</span>
          ) : (
            <span>
              Estimasi selesai{" "}
              <strong>± {formatDuration(eta)}</strong>
              <span className="text-muted-foreground"> untuk {count} nomor</span>
            </span>
          )}
        </div>
      </div>

      <div className="flex gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs">
        <TriangleAlertIcon className="mt-0.5 size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
        <p>
          Kirim hanya ke kontak yang mengharapkan pesan Anda. Delay terlalu pendek atau terlalu
          banyak nomor yang belum pernah chat dapat membuat nomor diblokir WhatsApp.
        </p>
      </div>

      <Button
        className="h-10 w-full"
        variant={confirming ? "destructive" : "default"}
        disabled={!canStart}
        onClick={start}
      >
        {starting ? <Loader2Icon className="animate-spin" /> : <RocketIcon />}
        {starting && file
          ? "Mengunggah file…"
          : unknownVars.length > 0
          ? "Perbaiki variabel yang tidak dikenal"
          : confirming
          ? `Yakin? Kirim ke ${count} nomor`
          : busy
            ? "Tunggu broadcast aktif selesai"
            : !connected
              ? "WhatsApp belum terhubung"
              : "Mulai broadcast"}
      </Button>
    </div>
  )
}

/** Mirrors attachmentKind in the backend. */
function fileKind(file: File): Attachment["kind"] {
  if (["image/jpeg", "image/png"].includes(file.type)) return "image"
  if (["video/mp4", "video/3gpp"].includes(file.type)) return "video"
  if (["audio/ogg", "audio/mpeg", "audio/mp4", "audio/aac", "audio/amr"].includes(file.type)) return "audio"
  return "document"
}

const KIND_LABEL: Record<Attachment["kind"], string> = {
  image: "Gambar",
  video: "Video",
  audio: "Audio",
  document: "Dokumen",
}

function useObjectURL(file: File | null) {
  const url = useMemo(() => (file && fileKind(file) === "image" ? URL.createObjectURL(file) : null), [file])
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url])
  return url
}

function KindIcon({ kind, className }: { kind: Attachment["kind"]; className?: string }) {
  const Icon = kind === "video" ? FileVideoIcon : kind === "audio" ? FileAudioIcon : FileIcon
  return <Icon className={className} />
}

function AttachmentPicker({ file, onChange }: { file: File | null; onChange: (f: File | null) => void }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const thumb = useObjectURL(file)

  function pick(f: File | undefined) {
    if (!f) return
    if (f.size > MAX_ATTACHMENT_BYTES) {
      toast.error(`Ukuran file maksimal ${MAX_ATTACHMENT_BYTES / 1024 / 1024} MB`)
      return
    }
    onChange(f)
  }

  return (
    <div className="space-y-2">
      <span className="text-sm font-medium">
        Lampiran <span className="font-normal text-muted-foreground">(opsional)</span>
      </span>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept="image/jpeg,image/png,video/mp4,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt,.zip"
        onChange={(e) => {
          pick(e.target.files?.[0])
          e.target.value = ""
        }}
      />
      {file ? (
        <div className="flex items-center gap-3 rounded-xl border bg-background p-2.5">
          {thumb ? (
            // eslint-disable-next-line @next/next/no-img-element -- local blob preview
            <img src={thumb} alt="" className="size-12 shrink-0 rounded-lg object-cover" />
          ) : (
            <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted">
              <KindIcon kind={fileKind(file)} className="size-5 text-muted-foreground" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted-foreground">
              {KIND_LABEL[fileKind(file)]} · {formatBytes(file.size)}
            </p>
          </div>
          <Button variant="ghost" size="icon-xs" aria-label="Hapus lampiran" onClick={() => onChange(null)}>
            <XIcon />
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            pick(e.dataTransfer.files[0])
          }}
          className={cn(
            "flex w-full items-center justify-center gap-2 rounded-xl border border-dashed bg-background px-3 py-4 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary",
            dragging && "border-primary bg-primary/5 text-primary"
          )}
        >
          <PaperclipIcon className="size-4" />
          Pilih atau seret gambar, video, atau dokumen (maks. {MAX_ATTACHMENT_BYTES / 1024 / 1024} MB)
        </button>
      )}
      <p className="text-xs text-muted-foreground">
        File yang sama dikirim ke semua penerima, dengan pesan di bawah sebagai caption dalam satu
        bubble. Format selain JPG/PNG/MP4 dikirim sebagai dokumen.
      </p>
    </div>
  )
}

function MessageComposer({
  message,
  onChange,
  parsed,
  file,
}: {
  message: string
  onChange: (v: string) => void
  parsed: ParsedRecipients
  file: File | null
}) {
  const thumb = useObjectURL(file)
  const ref = useRef<HTMLTextAreaElement>(null)
  const [previewIndex, setPreviewIndex] = useState(0)
  const [seed, setSeed] = useState(0)

  const recipients = parsed.recipients
  const idx = recipients.length ? Math.min(previewIndex, recipients.length - 1) : 0
  const sample = recipients[idx]
  const vars = { nomor: sample?.to ?? "6281234567890", ...sample?.vars }
  // Deterministic per (seed, recipient) so the preview doesn't flicker while typing.
  let state = (seed + 1) * 9301 + idx * 49297
  const random = () => {
    state = (state * 9301 + 49297) % 233280
    return state / 233280
  }
  const preview = message.trim() ? renderTemplate(message, vars, random) : ""

  const used = templateVariables(message)
  const known = new Set(["nomor", ...parsed.columns])
  const unknown = used.filter((v) => !known.has(v.name))
  const emptyCounts = used
    .filter((v) => known.has(v.name) && !v.hasFallback && v.name !== "nomor")
    .map((v) => ({
      name: v.name,
      n: recipients.filter((r) => !r.vars?.[v.name]?.trim()).length,
    }))
    .filter((e) => e.n > 0)

  function insert(token: string) {
    const el = ref.current
    const start = el?.selectionStart ?? message.length
    const end = el?.selectionEnd ?? message.length
    onChange(message.slice(0, start) + token + message.slice(end))
    requestAnimationFrame(() => {
      el?.focus()
      el?.setSelectionRange(start + token.length, start + token.length)
    })
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label htmlFor="bc-msg" className="text-sm font-medium">
          {file ? (
            <>
              Caption <span className="font-normal text-muted-foreground">(opsional)</span>
            </>
          ) : (
            "Pesan"
          )}
        </label>
        <span className="text-xs text-muted-foreground">{message.length} karakter</span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <BracesIcon className="size-3.5 text-muted-foreground" />
        {["nomor", ...parsed.columns].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => insert(`{${c}}`)}
            className="rounded-md border bg-background px-2 py-0.5 font-mono text-xs transition-colors hover:border-primary hover:text-primary"
          >
            {`{${c}}`}
          </button>
        ))}
        <button
          type="button"
          onClick={() => insert("{Halo|Hai|Selamat pagi}")}
          className="flex items-center gap-1 rounded-md border border-dashed bg-background px-2 py-0.5 text-xs transition-colors hover:border-primary hover:text-primary"
        >
          <ShuffleIcon className="size-3" /> Variasi acak
        </button>
      </div>

      <textarea
        ref={ref}
        id="bc-msg"
        value={message}
        onChange={(e) => onChange(e.target.value)}
        rows={5}
        placeholder={"{Halo|Hai} {nama:Kak}! Promo akhir bulan untuk pelanggan di {kota} sudah dimulai…"}
        className="w-full resize-y rounded-xl border bg-background px-3.5 py-2.5 text-sm outline-none placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
      />
      <p className="text-xs text-muted-foreground">
        <code className="rounded bg-muted px-1">{"{nama}"}</code> diisi dari kolom data,{" "}
        <code className="rounded bg-muted px-1">{"{nama:Kak}"}</code> memakai “Kak” bila kosong,{" "}
        <code className="rounded bg-muted px-1">{"{Halo|Hai}"}</code> dipilih acak per penerima
        agar pesan tidak seragam.
      </p>

      {unknown.length > 0 && (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
          Variabel {unknown.map((v) => `{${v.name}}`).join(", ")} tidak ada di data penerima.
          {parsed.mode === "list" && " Tempel data sebagai tabel dengan header agar kolom bisa dipakai."}
        </p>
      )}
      {emptyCounts.map((e) => (
        <p key={e.name} className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
          {e.n} penerima tidak punya nilai {`{${e.name}}`}. Tambahkan default, mis.{" "}
          <code className="font-mono">{`{${e.name}:Kak}`}</code>.
        </p>
      ))}

      {file && fileKind(file) === "audio" && message.trim() && (
        <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
          Audio tidak mendukung caption, jadi teks dikirim sebagai pesan terpisah setelah audio.
        </p>
      )}

      {(preview || file) && (
        <div className="space-y-2 rounded-xl bg-muted/50 p-3">
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="truncate">
              Pratinjau untuk <span className="font-mono text-foreground">{sample?.to ?? "contoh"}</span>
            </span>
            <div className="flex shrink-0 items-center gap-0.5">
              {hasSpintax(message) && (
                <Button variant="ghost" size="icon-xs" aria-label="Acak variasi" onClick={() => setSeed((n) => n + 1)}>
                  <ShuffleIcon />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Penerima sebelumnya"
                disabled={idx === 0}
                onClick={() => setPreviewIndex(idx - 1)}
              >
                <ChevronLeftIcon />
              </Button>
              <span className="tabular-nums">
                {recipients.length ? idx + 1 : 0}/{recipients.length}
              </span>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Penerima berikutnya"
                disabled={idx >= recipients.length - 1}
                onClick={() => setPreviewIndex(idx + 1)}
              >
                <ChevronRightIcon />
              </Button>
            </div>
          </div>
          <div className="flex justify-end">
            <div className="max-w-[90%] overflow-hidden rounded-2xl rounded-tr-md bg-primary text-sm text-primary-foreground shadow-sm">
              {file &&
                (thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element -- local blob preview
                  <img src={thumb} alt="" className="max-h-64 w-full rounded-[14px] object-cover p-1 pb-0" />
                ) : (
                  <div className="m-1 mb-0 flex items-center gap-2.5 rounded-xl bg-black/10 px-3 py-2.5">
                    <KindIcon kind={fileKind(file)} className="size-6 shrink-0" />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{file.name}</p>
                      <p className="text-xs opacity-80">
                        {KIND_LABEL[fileKind(file)]} · {formatBytes(file.size)}
                      </p>
                    </div>
                  </div>
                ))}
              {preview && <p className="px-3.5 py-2 whitespace-pre-wrap">{preview}</p>}
              {!preview && <div className="h-1" />}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function NumberInput({
  value,
  onChange,
  ...props
}: { value: number; onChange: (v: string) => void } & Omit<
  React.ComponentProps<"input">,
  "value" | "onChange"
>) {
  return (
    <Input
      type="number"
      min={0}
      inputMode="numeric"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-8 w-20 bg-background text-center"
      {...props}
    />
  )
}

function Chip({
  tone,
  className,
  ...props
}: React.ComponentProps<"span"> & { tone?: "primary" | "destructive" }) {
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-0.5 font-medium",
        tone === "primary"
          ? "bg-primary/15 text-primary"
          : tone === "destructive"
            ? "bg-destructive/10 text-destructive"
            : "bg-muted text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}
