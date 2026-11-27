import type { BroadcastSettings } from "@/lib/api"

export interface ParsedRecipient {
  to: string
  vars?: Record<string, string>
}

export interface ParsedRecipients {
  recipients: ParsedRecipient[]
  invalid: string[]
  duplicates: number
  /** "table" when the first line is a header with a phone column. */
  mode: "list" | "table"
  /** Variable columns detected in table mode (lower-case, phone column excluded). */
  columns: string[]
}

const PHONE_HEADER = /^(nomor|no|no\.?\s*(hp|wa|telp)|no_?(hp|wa|telp)|hp|phone|phone_?number|telepon|telp|whatsapp|wa|number|nomor_?(hp|wa))$/i

/** Normalises one phone/JID entry; returns null when invalid. */
function normalizeTarget(entry: string): string | null {
  if (entry.includes("@")) return entry
  let digits = entry.replace(/\D/g, "")
  if (digits.startsWith("0")) digits = "62" + digits.slice(1)
  return digits.length >= 10 && digits.length <= 15 ? digits : null
}

/** Splits one CSV/TSV line, honouring "quoted, values". */
function splitRow(line: string, delimiter: string): string[] {
  const cells: string[] = []
  let cur = ""
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        cur += '"'
        i++
      } else {
        quoted = !quoted
      }
    } else if (ch === delimiter && !quoted) {
      cells.push(cur.trim())
      cur = ""
    } else {
      cur += ch
    }
  }
  cells.push(cur.trim())
  return cells
}

function detectTable(firstLine: string) {
  for (const delimiter of ["\t", ";", ","]) {
    if (!firstLine.includes(delimiter)) continue
    const headers = splitRow(firstLine, delimiter).map((h) =>
      h.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "")
    )
    const phoneIndex = headers.findIndex((h) => PHONE_HEADER.test(h))
    if (phoneIndex !== -1 && headers.length > 1) return { delimiter, headers, phoneIndex }
  }
  return null
}

/**
 * Parses pasted recipients in one of two shapes:
 *
 * - **List**: numbers split on new lines, commas, semicolons, or tabs (not spaces, so
 *   "0812 3456 7890" stays one number).
 * - **Table**: first line is a header with a phone column (nomor / no_hp / phone / wa…),
 *   separated by tab (Excel/Sheets paste), semicolon, or comma. Other columns become
 *   template variables, e.g. header "nomor,nama" → {nama}.
 *
 * Local "08…" numbers become "628…"; JIDs (…@g.us) are kept as-is.
 */
export function parseRecipients(text: string): ParsedRecipients {
  const seen = new Set<string>()
  const recipients: ParsedRecipient[] = []
  const invalid: string[] = []
  let duplicates = 0

  const add = (raw: string, vars?: Record<string, string>) => {
    const to = normalizeTarget(raw)
    if (!to) {
      invalid.push(raw || "(kosong)")
      return
    }
    if (seen.has(to)) {
      duplicates++
      return
    }
    seen.add(to)
    recipients.push(vars ? { to, vars } : { to })
  }

  const lines = text.split(/\r?\n/).filter((l) => l.trim())
  const table = lines.length > 0 ? detectTable(lines[0]) : null

  if (table) {
    const columns = table.headers.filter((h, i) => i !== table.phoneIndex && h)
    for (const line of lines.slice(1)) {
      const cells = splitRow(line, table.delimiter)
      const vars: Record<string, string> = {}
      table.headers.forEach((h, i) => {
        if (i !== table.phoneIndex && h) vars[h] = cells[i] ?? ""
      })
      add(cells[table.phoneIndex] ?? "", vars)
    }
    return { recipients, invalid, duplicates, mode: "table", columns }
  }

  for (const raw of text.split(/[\n,;\t]+/)) {
    const entry = raw.trim()
    if (entry) add(entry)
  }
  return { recipients, invalid, duplicates, mode: "list", columns: [] }
}

/** Turns recipients back into pasteable text (a TSV table when they carry variables). */
export function recipientsToText(list: ParsedRecipient[]): string {
  const columns = [...new Set(list.flatMap((r) => Object.keys(r.vars ?? {})))]
  if (columns.length === 0) return list.map((r) => r.to).join("\n")
  const clean = (v: string) => v.replace(/[\t\n]/g, " ")
  return [
    ["nomor", ...columns].join("\t"),
    ...list.map((r) => [r.to, ...columns.map((c) => clean(r.vars?.[c] ?? ""))].join("\t")),
  ].join("\n")
}

export const PRESETS: { id: string; label: string; hint: string; settings: BroadcastSettings }[] = [
  {
    id: "aman",
    label: "Aman",
    hint: "Disarankan untuk nomor baru",
    settings: { delayMin: 10, delayMax: 20, batchSize: 20, batchSleep: 300 },
  },
  {
    id: "normal",
    label: "Normal",
    hint: "Nomor yang sudah lama aktif",
    settings: { delayMin: 5, delayMax: 12, batchSize: 30, batchSleep: 120 },
  },
  {
    id: "cepat",
    label: "Cepat",
    hint: "Risiko blokir lebih tinggi",
    settings: { delayMin: 3, delayMax: 6, batchSize: 50, batchSleep: 60 },
  },
]

/** Expected total duration in seconds for `count` messages (send time itself ignored). */
export function estimateSeconds(count: number, s: BroadcastSettings): number {
  if (count <= 1) return 0
  const gaps = count - 1
  const rests = s.batchSize > 0 ? Math.floor(gaps / s.batchSize) : 0
  return (gaps - rests) * ((s.delayMin + s.delayMax) / 2) + rests * s.batchSleep
}

export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  if (h > 0) return `${h} jam ${m} mnt`
  if (m > 0) return sec > 0 ? `${m} mnt ${sec} dtk` : `${m} mnt`
  return `${sec} dtk`
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}
