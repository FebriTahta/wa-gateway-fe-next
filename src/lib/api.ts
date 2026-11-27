export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:8090"

export type ConnectionStatus = "disconnected" | "connecting" | "qr" | "connected"

export interface WAState {
  status: ConnectionStatus
  jid?: string
  pushName?: string
  qr?: string
  qrExpiry?: number
  error?: string
}

export interface WAMessage {
  id: string
  chat: string
  chatName?: string
  sender: string
  pushName?: string
  text: string
  type: string
  fromMe: boolean
  isGroup: boolean
  timestamp: string
}

export interface BroadcastSettings {
  /** Seconds; each gap is random within [delayMin, delayMax]. */
  delayMin: number
  delayMax: number
  /** Rest after every `batchSize` messages (0 = never). */
  batchSize: number
  /** Seconds. */
  batchSleep: number
}

export type BroadcastStatus = "running" | "paused" | "done" | "cancelled"
export type RecipientStatus = "pending" | "sent" | "failed"

/** Must match MaxAttachmentBytes in the backend. */
export const MAX_ATTACHMENT_BYTES = 64 * 1024 * 1024

export interface Attachment {
  name: string
  mimeType: string
  size: number
  /** How WhatsApp shows it; unsupported formats are sent as documents. */
  kind: "image" | "video" | "audio" | "document"
}

export interface Broadcast {
  id: string
  message: string
  /** File sent to every recipient, with the message as its caption. */
  attachment?: Attachment
  settings: BroadcastSettings
  status: BroadcastStatus
  note?: string
  total: number
  sent: number
  failed: number
  createdAt: string
  finishedAt?: string
  nextAt?: string
}

export interface Recipient {
  to: string
  /** Personalisation values (lower-case keys). */
  vars?: Record<string, string>
  /** The personalised message actually sent. */
  text?: string
  status: RecipientStatus
  error?: string
  sentAt?: string
}

export interface BroadcastDetail extends Broadcast {
  recipients: Recipient[]
}

export interface BroadcastEvent {
  broadcast: Broadcast
  index?: number
  recipient?: Recipient
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    // FormData bodies need the browser to set the multipart boundary itself.
    headers:
      init?.body instanceof FormData
        ? init.headers
        : { "Content-Type": "application/json", ...init?.headers },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data?.error ?? `Request gagal (${res.status})`)
  }
  return data as T
}

export const api = {
  status: () => request<WAState>("/api/status"),
  /** Messages at or after `since` (Unix ms). */
  messages: (since: number) => request<WAMessage[]>(`/api/messages?since=${since}`),
  login: () => request<WAState>("/api/login", { method: "POST" }),
  logout: () => request<WAState>("/api/logout", { method: "POST" }),
  pairPhone: (phone: string) =>
    request<{ code: string }>("/api/pair-phone", {
      method: "POST",
      body: JSON.stringify({ phone }),
    }),
  send: (to: string, message: string) =>
    request<WAMessage>("/api/send", {
      method: "POST",
      body: JSON.stringify({ to, message }),
    }),
  broadcasts: () => request<Broadcast[]>("/api/broadcasts"),
  broadcast: (id: string) => request<BroadcastDetail>(`/api/broadcasts/${id}`),
  startBroadcast: (
    body: {
      to?: string[]
      recipients?: { to: string; vars?: Record<string, string> }[]
      /** Template: {var}, {var:default}, {a|b} spintax. Used as the caption with a file. */
      message: string
    } & BroadcastSettings,
    file?: File | null
  ) => {
    if (!file) {
      return request<BroadcastDetail>("/api/broadcasts", { method: "POST", body: JSON.stringify(body) })
    }
    const form = new FormData()
    form.append("data", JSON.stringify(body))
    form.append("file", file)
    return request<BroadcastDetail>("/api/broadcasts", { method: "POST", body: form })
  },
  controlBroadcast: (id: string, action: "pause" | "resume" | "cancel") =>
    request<Broadcast>(`/api/broadcasts/${id}/${action}`, { method: "POST" }),
  eventsUrl: () => `${API_URL}/api/events`,
}

/** "6281234@s.whatsapp.net" -> "+6281234" */
export function formatJID(jid: string): string {
  const [user, server] = jid.split("@")
  if (server === "s.whatsapp.net") return `+${user.split(":")[0]}`
  // LID = WhatsApp privacy ID, shown when the phone number is not known.
  if (server === "lid") return `${user.split(":")[0]} (LID)`
  return jid
}
