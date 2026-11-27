import type { Metadata } from "next"
import { InfoIcon, TriangleAlertIcon } from "lucide-react"

import { CodeBlock, type CodeSample } from "@/components/code-block"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { API_URL } from "@/lib/api"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Dokumentasi API",
  description: "Referensi REST API dan event realtime WA Gateway.",
}

type Method = "GET" | "POST"

interface Field {
  name: string
  type: string
  required?: boolean
  desc: string
}

interface Endpoint {
  id: string
  method: Method
  path: string
  title: string
  desc: React.ReactNode
  query?: Field[]
  body?: Field[]
  samples: CodeSample[]
  response: string
  status?: number
  errors?: [number, string][]
}

const B = API_URL

function samples(
  method: Method,
  path: string,
  body?: Record<string, unknown>
): CodeSample[] {
  const json = body ? JSON.stringify(body) : undefined
  const pretty = body ? JSON.stringify(body, null, 2) : undefined
  return [
    {
      label: "cURL",
      code:
        method === "GET"
          ? `curl ${B}${path}`
          : `curl -X POST ${B}${path}${json ? ` \\\n  -H 'Content-Type: application/json' \\\n  -d '${json}'` : ""}`,
    },
    {
      label: "JavaScript",
      code: `const res = await fetch("${B}${path}"${
        method === "POST"
          ? `, {\n  method: "POST",${
              pretty
                ? `\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify(${pretty.replace(/\n/g, "\n  ")}),`
                : ""
            }\n}`
          : ""
      })\nconst data = await res.json()\nif (!res.ok) throw new Error(data.error)`,
    },
    {
      label: "Python",
      code: `import requests\n\nres = requests.${method.toLowerCase()}("${B}${path}"${
        pretty ? `, json=${pretty}` : ""
      })\nres.raise_for_status()\nprint(res.json())`,
    },
    {
      label: "Go",
      code: `${
        json
          ? `body := strings.NewReader(\`${json}\`)\nres, err := http.Post("${B}${path}", "application/json", body)`
          : method === "POST"
            ? `res, err := http.Post("${B}${path}", "application/json", nil)`
            : `res, err := http.Get("${B}${path}")`
      }\nif err != nil {\n    log.Fatal(err)\n}\ndefer res.Body.Close()`,
    },
  ]
}

const STATE_EXAMPLE = `{
  "status": "connected",
  "jid": "6281234567890@s.whatsapp.net",
  "pushName": "Toko Sejahtera"
}`

const MESSAGE_EXAMPLE = `{
  "id": "3EB0C431D2A1B6F1A2B3",
  "chat": "6281234567890@s.whatsapp.net",
  "sender": "6281234567890@s.whatsapp.net",
  "pushName": "Rina",
  "text": "Halo, pesanan saya sudah dikirim?",
  "type": "text",
  "fromMe": false,
  "isGroup": false,
  "timestamp": "2026-10-13T09:41:00+07:00"
}`

const ENDPOINTS: Endpoint[] = [
  {
    id: "health",
    method: "GET",
    path: "/api/health",
    title: "Health check",
    desc: "Memastikan proses backend hidup. Tidak bergantung pada status WhatsApp.",
    samples: samples("GET", "/api/health"),
    response: `{ "status": "ok" }`,
  },
  {
    id: "status",
    method: "GET",
    path: "/api/status",
    title: "Status koneksi",
    desc: (
      <>
        Mengembalikan objek <a href="#obj-state">WAState</a>. Saat status <code>qr</code>, field{" "}
        <code>qr</code> berisi gambar PNG (data URL) yang bisa langsung dipakai di{" "}
        <code>&lt;img src&gt;</code>.
      </>
    ),
    samples: samples("GET", "/api/status"),
    response: STATE_EXAMPLE,
  },
  {
    id: "login",
    method: "POST",
    path: "/api/login",
    title: "Mulai login QR",
    desc: (
      <>
        Memulai pairing. QR berganti otomatis tiap ~20 detik; ikuti lewat event <code>state</code>{" "}
        atau polling <code>/api/status</code>. Mengembalikan <code>202 Accepted</code>.
      </>
    ),
    samples: samples("POST", "/api/login"),
    response: `{ "status": "connecting" }`,
    status: 202,
    errors: [[400, "Sudah login, atau gagal membuka koneksi"]],
  },
  {
    id: "pair-phone",
    method: "POST",
    path: "/api/pair-phone",
    title: "Login dengan kode pairing",
    desc: "Alternatif QR: menghasilkan kode 8 karakter yang dimasukkan di HP lewat Perangkat tertaut → Tautkan dengan nomor telepon.",
    body: [
      {
        name: "phone",
        type: "string",
        required: true,
        desc: "Nomor yang akan ditautkan. Format 08xx atau 628xx; karakter non-digit diabaikan.",
      },
    ],
    samples: samples("POST", "/api/pair-phone", { phone: "6281234567890" }),
    response: `{ "code": "ABCD-1234" }`,
    errors: [[400, "Body tidak valid, nomor tidak valid, atau sudah login"]],
  },
  {
    id: "send",
    method: "POST",
    path: "/api/send",
    title: "Kirim pesan teks",
    desc: (
      <>
        Mengirim teks ke nomor atau grup dan mengembalikan objek{" "}
        <a href="#obj-message">WAMessage</a> yang terkirim. Nomor dicek dulu dengan{" "}
        <code>IsOnWhatsApp</code>.
      </>
    ),
    body: [
      {
        name: "to",
        type: "string",
        required: true,
        desc: "Nomor (08xx / 628xx) atau JID lengkap: …@s.whatsapp.net untuk pribadi, …@g.us untuk grup.",
      },
      { name: "message", type: "string", required: true, desc: "Isi pesan teks." },
    ],
    samples: samples("POST", "/api/send", { to: "081234567890", message: "Halo dari API" }),
    response: MESSAGE_EXAMPLE.replace('"fromMe": false', '"fromMe": true').replace(
      /"pushName": "Rina",\n {2}/,
      ""
    ),
    errors: [
      [400, "Body tidak valid, field kosong, atau nomor tidak valid"],
      [502, "Nomor tidak terdaftar di WhatsApp / gagal mengirim"],
      [503, "WhatsApp belum terhubung"],
    ],
  },
  {
    id: "messages",
    method: "GET",
    path: "/api/messages",
    title: "Daftar pesan",
    desc: (
      <>
        Pesan masuk & keluar yang ditampung di memori (maks. 500, hilang saat backend restart).
        Gunakan <code>since</code> agar hanya pesan baru yang diambil, misalnya saat resync setelah
        koneksi SSE terputus.
      </>
    ),
    query: [
      {
        name: "since",
        type: "integer",
        desc: "Unix timestamp dalam milidetik. Hanya pesan dengan timestamp ≥ nilai ini yang dikembalikan.",
      },
    ],
    samples: samples("GET", "/api/messages?since=1791866460000"),
    response: `[\n  ${MESSAGE_EXAMPLE.replace(/\n/g, "\n  ")}\n]`,
    errors: [[400, "Parameter since bukan angka"]],
  },
  {
    id: "broadcast-create",
    method: "POST",
    path: "/api/broadcasts",
    title: "Mulai broadcast",
    desc: (
      <>
        Mengirim satu pesan ke banyak nomor secara bertahap di server (tetap berjalan walau
        klien terputus). Nomor duplikat dibuang, nomor tidak valid langsung ditandai gagal. Hanya
        satu broadcast yang boleh aktif. Progres dikirim lewat event <code>broadcast</code>.
        <br />
        <br />
        Untuk melampirkan file (gambar, video, atau dokumen, maks. 64 MB), kirim{" "}
        <code>multipart/form-data</code> dengan field <code>data</code> berisi JSON di bawah dan
        field <code>file</code>. File diunggah sekali ke WhatsApp lalu dikirim ke semua penerima
        dengan <code>message</code> sebagai caption dalam satu bubble. JPG/PNG dikirim sebagai
        gambar, MP4 sebagai video, format lain sebagai dokumen.
      </>
    ),
    body: [
      { name: "to", type: "string[]", desc: "Daftar nomor (08xx / 628xx) atau JID tanpa personalisasi." },
      {
        name: "recipients",
        type: "{ to, vars? }[]",
        desc: "Penerima dengan variabel personalisasi, mis. { \"to\": \"0812…\", \"vars\": { \"nama\": \"Rina\" } }. Bisa digabung dengan to; total maks. 5000.",
      },
      {
        name: "message",
        type: "string",
        required: true,
        desc: "Template pesan: {nama}, {nama:default}, dan spintax {Halo|Hai}. Lihat bagian Personalisasi. Boleh kosong bila ada file; dengan file, teks ini menjadi caption.",
      },
      { name: "delayMin", type: "integer", required: true, desc: "Delay minimum antar pesan (detik, ≥ 1)." },
      { name: "delayMax", type: "integer", required: true, desc: "Delay maksimum (detik). Delay diacak di antara min dan max." },
      { name: "batchSize", type: "integer", desc: "Istirahat setiap N pesan. 0 = tanpa istirahat." },
      { name: "batchSleep", type: "integer", desc: "Lama istirahat (detik) setelah setiap batch." },
    ],
    samples: samples("POST", "/api/broadcasts", {
      recipients: [
        { to: "081234567890", vars: { nama: "Rina", kota: "Bandung" } },
        { to: "089876543210", vars: { nama: "Budi" } },
      ],
      message: "{Halo|Hai} {nama:Kak}! Promo untuk {kota:kotamu} sudah dimulai.",
      delayMin: 10,
      delayMax: 20,
      batchSize: 20,
      batchSleep: 300,
    }),
    status: 202,
    response: `{
  "id": "a1b2c3d4e5f6",
  "status": "running",
  "total": 2, "sent": 0, "failed": 0,
  "settings": { "delayMin": 10, "delayMax": 20, "batchSize": 20, "batchSleep": 300 },
  "recipients": [
    { "to": "6281234567890", "vars": { "nama": "Rina", "kota": "Bandung" }, "status": "pending" },
    { "to": "6289876543210", "vars": { "nama": "Budi" }, "status": "pending" }
  ]
}`,
    errors: [
      [400, "Input tidak valid (pesan kosong, delay < 1, dll.)"],
      [409, "Masih ada broadcast yang berjalan atau dijeda"],
      [503, "WhatsApp belum terhubung"],
    ],
  },
  {
    id: "broadcast-get",
    method: "GET",
    path: "/api/broadcasts/{id}",
    title: "Detail & progres broadcast",
    desc: (
      <>
        Status per nomor (<code>pending</code>, <code>sent</code>, <code>failed</code> + alasan).{" "}
        <code>GET /api/broadcasts</code> mengembalikan ringkasan 20 broadcast terakhir (disimpan
        di memori, hilang saat backend restart).
      </>
    ),
    samples: samples("GET", "/api/broadcasts/a1b2c3d4e5f6"),
    response: `{
  "id": "a1b2c3d4e5f6",
  "status": "running",
  "note": "Istirahat setelah 20 pesan",
  "nextAt": "2026-10-13T10:05:00+07:00",
  "total": 120, "sent": 40, "failed": 1,
  "recipients": [
    { "to": "6281234567890", "status": "sent", "sentAt": "…",
      "text": "Hai Rina! Promo untuk Bandung sudah dimulai." },
    …
  ]
}`,
    errors: [[404, "Broadcast tidak ditemukan"]],
  },
  {
    id: "broadcast-control",
    method: "POST",
    path: "/api/broadcasts/{id}/{action}",
    title: "Jeda, lanjutkan, batalkan",
    desc: (
      <>
        <code>action</code> berisi <code>pause</code>, <code>resume</code>, atau{" "}
        <code>cancel</code>. Bila WhatsApp terputus di tengah jalan, broadcast otomatis dijeda dan
        nomor yang sedang diproses tidak dilewati; panggil <code>resume</code> setelah terhubung.
      </>
    ),
    samples: samples("POST", "/api/broadcasts/a1b2c3d4e5f6/pause"),
    response: `{ "id": "a1b2c3d4e5f6", "status": "paused", … }`,
    errors: [[400, "Status tidak sesuai aksi, atau aksi tidak dikenal"]],
  },
  {
    id: "logout",
    method: "POST",
    path: "/api/logout",
    title: "Logout",
    desc: "Memutus tautan perangkat dan menghapus sesi dari database. Perlu scan ulang untuk login.",
    samples: samples("POST", "/api/logout"),
    response: `{ "status": "disconnected" }`,
    errors: [[400, "Belum login"]],
  },
]

const STATE_FIELDS: Field[] = [
  {
    name: "status",
    type: '"disconnected" | "connecting" | "qr" | "connected"',
    required: true,
    desc: "Status koneksi saat ini.",
  },
  { name: "jid", type: "string", desc: "JID akun yang tertaut (hanya saat connected)." },
  { name: "pushName", type: "string", desc: "Nama profil WhatsApp akun." },
  { name: "qr", type: "string", desc: "QR code sebagai data URL PNG (hanya saat status qr)." },
  { name: "qrExpiry", type: "number", desc: "Kedaluwarsa QR, Unix milidetik." },
  { name: "error", type: "string", desc: "Alasan terakhir terputus / gagal pairing." },
]

const MESSAGE_FIELDS: Field[] = [
  { name: "id", type: "string", required: true, desc: "ID pesan dari WhatsApp." },
  { name: "chat", type: "string", required: true, desc: "JID room: nomor lawan bicara atau grup (…@g.us)." },
  { name: "sender", type: "string", required: true, desc: "JID pengirim (di grup berbeda dengan chat)." },
  { name: "pushName", type: "string", desc: "Nama profil pengirim (pesan masuk saja)." },
  { name: "text", type: "string", required: true, desc: "Teks / caption / nama file. Kosong untuk audio, stiker, dsb." },
  {
    name: "type",
    type: "string",
    required: true,
    desc: "text, image, video, document, audio, sticker, location, contact, poll, reaction, other.",
  },
  { name: "fromMe", type: "boolean", required: true, desc: "true bila dikirim dari akun ini." },
  { name: "isGroup", type: "boolean", required: true, desc: "true bila pesan grup." },
  { name: "timestamp", type: "string (RFC 3339)", required: true, desc: "Waktu pesan menurut server WhatsApp." },
]

const SSE_SAMPLES: CodeSample[] = [
  {
    label: "Browser",
    code: `const since = Date.now()
const es = new EventSource("${B}/api/events")

es.addEventListener("state", (e) => {
  const state = JSON.parse(e.data)
  console.log("status:", state.status)
})

es.addEventListener("message", (e) => {
  const msg = JSON.parse(e.data)
  // Abaikan pesan lama (mis. pesan offline yang baru tersinkron)
  if (new Date(msg.timestamp).getTime() < since) return
  console.log(msg.pushName ?? msg.sender, ":", msg.text)
})`,
  },
  {
    label: "cURL",
    code: `curl -N ${B}/api/events

# event: state
# data: {"status":"connected","jid":"62812…@s.whatsapp.net"}
#
# event: message
# data: {"id":"3EB0…","chat":"62812…@s.whatsapp.net","text":"Halo",…}
#
# : ping`,
  },
]

const BOT_SAMPLE: CodeSample[] = [
  {
    label: "Node.js",
    code: `// bot.mjs — Node 18+
import { EventSource } from "eventsource" // npm i eventsource

const API = "${B}"
const startedAt = Date.now()
const es = new EventSource(\`\${API}/api/events\`)

es.addEventListener("message", async (e) => {
  const msg = JSON.parse(e.data)
  if (msg.fromMe || msg.isGroup) return
  if (new Date(msg.timestamp).getTime() < startedAt) return

  if (msg.text.trim().toLowerCase() === "ping") {
    await fetch(\`\${API}/api/send\`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to: msg.chat, message: "pong 🏓" }),
    })
  }
})`,
  },
  {
    label: "Python",
    code: `# pip install requests sseclient-py
import json, time, requests, sseclient

API = "${B}"
started_at = time.time()
stream = requests.get(f"{API}/api/events", stream=True)

for ev in sseclient.SSEClient(stream).events():
    if ev.event != "message":
        continue
    msg = json.loads(ev.data)
    if msg["fromMe"] or msg["isGroup"]:
        continue
    if msg["text"].strip().lower() == "ping":
        requests.post(f"{API}/api/send", json={"to": msg["chat"], "message": "pong 🏓"})`,
  },
]

const SCHEDULE_SAMPLE: CodeSample[] = [
  {
    label: "crontab",
    code: `# Setiap tanggal 1 pukul 08.00: pengingat tagihan
0 8 1 * *  curl -s -X POST ${B}/api/send \\
  -H 'Content-Type: application/json' \\
  -d '{"to":"081234567890","message":"Tagihan bulan ini sudah terbit"}'

# Setiap hari kerja pukul 07.30: laporan ke grup tim
30 7 * * 1-5  /usr/local/bin/kirim-laporan.sh`,
  },
  {
    label: "Node.js",
    code: `// npm i node-cron
import cron from "node-cron"

const send = (to, message) =>
  fetch("${B}/api/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ to, message }),
  })

// Setiap hari pukul 09.00 WIB
cron.schedule("0 9 * * *", async () => {
  for (const c of await getAppointmentsTomorrow()) {
    await send(c.phone, \`Halo \${c.name}, jangan lupa janji temu besok pukul \${c.time}.\`)
    await new Promise((r) => setTimeout(r, 3000)) // beri jeda antar pesan
  }
}, { timezone: "Asia/Jakarta" })`,
  },
  {
    label: "PHP (Laravel)",
    code: `// app/Console/Kernel.php → schedule()
$schedule->call(function () {
    foreach (Invoice::dueTomorrow()->get() as $inv) {
        Http::post(config('services.wa.url') . '/api/send', [
            'to' => $inv->customer_phone,
            'message' => "Tagihan {$inv->number} jatuh tempo besok.",
        ]);
        sleep(3); // beri jeda antar pesan
    }
})->dailyAt('09:00')->timezone('Asia/Jakarta');`,
  },
]

const NAV = [
  { group: "Mulai", items: [
    { id: "pendahuluan", label: "Pendahuluan" },
    { id: "konvensi", label: "Base URL & format" },
    { id: "keamanan", label: "Keamanan" },
  ] },
  { group: "Endpoint", items: ENDPOINTS.map((e) => ({ id: e.id, label: e.title, method: e.method })) },
  { group: "Realtime", items: [{ id: "events", label: "Server-Sent Events" }] },
  { group: "Objek", items: [
    { id: "obj-state", label: "WAState" },
    { id: "obj-message", label: "WAMessage" },
  ] },
  { group: "Panduan", items: [
    { id: "nomor", label: "Format nomor & JID" },
    { id: "personalisasi", label: "Personalisasi broadcast" },
    { id: "jadwal", label: "Penjadwalan pesan" },
    { id: "bot", label: "Contoh bot auto-reply" },
  ] },
]

export default function DocsPage() {
  return (
    <>
      <SiteHeader />
      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-10 px-4 md:px-6">
        <aside className="sticky top-14 hidden h-[calc(100svh-3.5rem)] w-56 shrink-0 overflow-y-auto py-10 lg:block">
          <nav className="space-y-6 text-sm">
            {NAV.map((g) => (
              <div key={g.group} className="space-y-1">
                <p className="px-2 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {g.group}
                </p>
                {g.items.map((it) => (
                  <a
                    key={it.id}
                    href={`#${it.id}`}
                    className="flex items-center gap-2 rounded-md px-2 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    {"method" in it && <MethodBadge method={it.method} small />}
                    <span className="truncate">{it.label}</span>
                  </a>
                ))}
              </div>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 space-y-16 py-10 pb-24 [&_a:not([class])]:text-primary [&_a:not([class])]:underline-offset-4 [&_a:not([class])]:hover:underline [&_code:not(pre_code)]:rounded [&_code:not(pre_code)]:bg-muted [&_code:not(pre_code)]:px-1.5 [&_code:not(pre_code)]:py-0.5 [&_code:not(pre_code)]:font-mono [&_code:not(pre_code)]:text-[0.85em]">
          <section id="pendahuluan" className="scroll-mt-20 space-y-4">
            <p className="text-sm font-semibold text-primary">Dokumentasi API</p>
            <h1 className="text-4xl font-semibold tracking-tight">Integrasi WhatsApp Gateway</h1>
            <p className="max-w-2xl text-lg text-muted-foreground">
              WA Gateway menyediakan REST API JSON dan stream Server-Sent Events. Aplikasi apa pun yang bisa
              melakukan HTTP request bisa mengirim & menerima pesan WhatsApp.
            </p>
            <div className="grid gap-3 pt-2 sm:grid-cols-3">
              {[
                ["1", "Tautkan", "POST /api/login lalu scan QR dari /api/status"],
                ["2", "Dengarkan", "GET /api/events untuk pesan masuk realtime"],
                ["3", "Balas", "POST /api/send ke field chat dari pesan"],
              ].map(([n, t, d]) => (
                <div key={n} className="rounded-xl border bg-card p-4">
                  <span className="text-xs font-semibold text-primary">Langkah {n}</span>
                  <p className="mt-1 font-medium">{t}</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">{d}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="konvensi" className="scroll-mt-20 space-y-4">
            <H2>Base URL & format</H2>
            <p className="text-muted-foreground">
              Semua endpoint berada di bawah prefix <code>/api</code>. Request & response memakai
              JSON (<code>Content-Type: application/json</code>). Base URL dashboard ini:
            </p>
            <CodeBlock samples={[{ label: "Base URL", code: B }]} />
            <p className="text-muted-foreground">
              Error selalu berbentuk objek dengan satu field <code>error</code> dan status HTTP 4xx/5xx:
            </p>
            <CodeBlock samples={[{ label: "Error", code: `{ "error": "whatsapp belum terhubung" }` }]} />
          </section>

          <section id="keamanan" className="scroll-mt-20 space-y-4">
            <H2>Keamanan</H2>
            <Callout tone="warn">
              API belum memiliki autentikasi. Siapa pun yang bisa menjangkau port backend dapat
              mengirim pesan atas nama nomor Anda. Jalankan di jaringan privat, atau pasang di
              belakang reverse proxy dengan API key / basic auth. Atur origin yang diizinkan lewat
              env <code>CORS_ORIGINS</code>.
            </Callout>
          </section>

          {ENDPOINTS.map((e) => (
            <EndpointSection key={e.id} endpoint={e} />
          ))}

          <section id="events" className="scroll-mt-20 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <MethodBadge method="GET" />
              <code className="font-mono text-sm">/api/events</code>
            </div>
            <H2>Server-Sent Events</H2>
            <p className="text-muted-foreground">
              Koneksi HTTP yang tetap terbuka dan mengirim event saat sesuatu terjadi. Saat
              tersambung, server langsung mengirim satu event <code>state</code>. Komentar{" "}
              <code>: ping</code> dikirim tiap 20 detik agar koneksi tidak diputus proxy.
            </p>
            <FieldTable
              heading="Event"
              fields={[
                { name: "state", type: "WAState", desc: "Status koneksi berubah (QR baru, terhubung, logout, …)." },
                { name: "message", type: "WAMessage", desc: "Pesan masuk, atau pesan keluar (termasuk yang dikirim dari HP). Pesan broadcast tidak dikirim lewat event ini." },
                { name: "broadcast", type: "{ broadcast, index?, recipient? }", desc: "Progres broadcast: ringkasan terbaru, plus nomor yang baru diproses." },
              ]}
            />
            <Callout tone="info">
              Setelah reconnect, WhatsApp dapat mengirim ulang pesan yang tertunda selama offline
              dengan <code>timestamp</code> lama. Bandingkan <code>timestamp</code> dengan waktu
              aplikasi Anda mulai mendengarkan bila hanya ingin memproses pesan baru. Dashboard
              memakai cara ini.
            </Callout>
            <CodeBlock samples={SSE_SAMPLES} />
          </section>

          <section id="obj-state" className="scroll-mt-20 space-y-4">
            <H2>Objek WAState</H2>
            <FieldTable fields={STATE_FIELDS} />
          </section>

          <section id="obj-message" className="scroll-mt-20 space-y-4">
            <H2>Objek WAMessage</H2>
            <FieldTable fields={MESSAGE_FIELDS} />
            <CodeBlock samples={[{ label: "Contoh", code: MESSAGE_EXAMPLE }]} />
          </section>

          <section id="nomor" className="scroll-mt-20 space-y-4">
            <H2>Format nomor & JID</H2>
            <p className="text-muted-foreground">
              WhatsApp mengidentifikasi akun & grup dengan JID. Field <code>to</code> menerima
              nomor biasa atau JID:
            </p>
            <div className="overflow-hidden rounded-xl border">
              <table className="w-full text-sm">
                <tbody className="divide-y">
                  {[
                    ["081234567890", "→ 6281234567890@s.whatsapp.net", "0 di depan diganti 62"],
                    ["+62 812-3456-7890", "→ 6281234567890@s.whatsapp.net", "spasi & tanda diabaikan"],
                    ["1203630…@g.us", "dipakai apa adanya", "grup"],
                    ["2384…@lid", "dipakai apa adanya", "ID privasi (LID) bila nomor tidak diketahui"],
                  ].map(([a, b, c]) => (
                    <tr key={a}>
                      <td className="px-4 py-2.5 font-mono text-xs">{a}</td>
                      <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">{b}</td>
                      <td className="hidden px-4 py-2.5 text-muted-foreground sm:table-cell">{c}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-muted-foreground">
              Untuk membalas pesan, kirim ke field <code>chat</code> dari pesan tersebut, sehingga
              balasan grup masuk ke grup dan balasan pribadi ke pengirim.
            </p>
          </section>

          <section id="personalisasi" className="scroll-mt-20 space-y-4">
            <H2>Personalisasi broadcast</H2>
            <p className="text-muted-foreground">
              Field <code>message</code> pada broadcast adalah template yang dirender di server untuk
              setiap penerima. Teks hasil render disimpan di field <code>text</code> tiap penerima.
            </p>
            <div className="overflow-hidden rounded-xl border">
              <table className="w-full text-sm">
                <tbody className="divide-y">
                  {[
                    ["{nama}", "Nilai variabel nama dari vars penerima (huruf besar/kecil tidak berpengaruh). Kosong bila tidak ada."],
                    ["{nama:Kak}", "Seperti di atas, tetapi memakai “Kak” bila nilainya kosong."],
                    ["{nomor}", "Nomor tujuan (selalu tersedia)."],
                    ["{Halo|Hai|Hei}", "Spintax: satu opsi dipilih acak per penerima, agar pesan tidak identik."],
                  ].map(([a, b]) => (
                    <tr key={a}>
                      <td className="px-4 py-2.5 font-mono text-xs whitespace-nowrap">{a}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <CodeBlock
              samples={[
                {
                  label: "Contoh",
                  code: `Template : {Halo|Hai} {nama:Kak}! Pesanan {invoice} siap diambil di {cabang}.
vars     : { "nama": "Rina", "invoice": "INV-1042", "cabang": "Bandung" }
Hasil    : Hai Rina! Pesanan INV-1042 siap diambil di Bandung.`,
                },
              ]}
            />
            <p className="text-muted-foreground">
              Di dashboard, variabel diambil dari tabel yang ditempel: baris pertama adalah header
              dengan kolom nomor (<code>nomor</code>, <code>no_hp</code>, <code>phone</code>,{" "}
              <code>wa</code>, …), dan setiap kolom lain otomatis menjadi variabel.
            </p>
          </section>

          <section id="jadwal" className="scroll-mt-20 space-y-4">
            <H2>Penjadwalan pesan</H2>
            <p className="text-muted-foreground">
              Gateway mengirim pesan seketika saat <code>/api/send</code> dipanggil, sehingga
              penjadwalan cukup dilakukan dari scheduler yang sudah Anda pakai: cron, task
              scheduler aplikasi, atau workflow tool seperti n8n.
            </p>
            <CodeBlock samples={SCHEDULE_SAMPLE} />
            <Callout tone="info">
              Beri jeda beberapa detik antar pesan saat mengirim ke banyak nomor, dan kirim hanya
              ke kontak yang memang mengharapkan pesan Anda. Pola kirim massal yang agresif adalah
              penyebab utama nomor diblokir WhatsApp.
            </Callout>
          </section>

          <section id="bot" className="scroll-mt-20 space-y-4">
            <H2>Contoh bot auto-reply</H2>
            <p className="text-muted-foreground">
              Mendengarkan pesan pribadi baru dan membalas <code>ping</code> dengan{" "}
              <code>pong</code>. Pola yang sama bisa dipakai untuk meneruskan pesan ke webhook,
              CRM, atau LLM.
            </p>
            <CodeBlock samples={BOT_SAMPLE} />
          </section>
        </main>
      </div>
      <SiteFooter />
    </>
  )
}

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="text-2xl font-semibold tracking-tight">{children}</h2>
}

function MethodBadge({ method, small }: { method: Method; small?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md font-mono font-semibold",
        small ? "w-9 py-px text-[10px]" : "px-2 py-0.5 text-xs",
        method === "GET"
          ? "bg-sky-500/15 text-sky-700 dark:text-sky-300"
          : "bg-primary/15 text-primary"
      )}
    >
      {method}
    </span>
  )
}

function Callout({ tone, children }: { tone: "info" | "warn"; children: React.ReactNode }) {
  const Icon = tone === "warn" ? TriangleAlertIcon : InfoIcon
  return (
    <div
      className={cn(
        "flex gap-3 rounded-xl border p-4 text-sm",
        tone === "warn" ? "border-amber-500/30 bg-amber-500/10" : "border-primary/25 bg-primary/5"
      )}
    >
      <Icon
        className={cn(
          "mt-0.5 size-4 shrink-0",
          tone === "warn" ? "text-amber-600 dark:text-amber-400" : "text-primary"
        )}
      />
      <div>{children}</div>
    </div>
  )
}

function FieldTable({ fields, heading = "Field" }: { fields: Field[]; heading?: string }) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
          <tr>
            <th className="px-4 py-2.5 font-medium">{heading}</th>
            <th className="px-4 py-2.5 font-medium">Tipe</th>
            <th className="px-4 py-2.5 font-medium">Keterangan</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {fields.map((f) => (
            <tr key={f.name} className="align-top">
              <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">
                {f.name}
                {f.required && <span className="ml-1 text-destructive">*</span>}
              </td>
              <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{f.type}</td>
              <td className="px-4 py-3 text-muted-foreground">{f.desc}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function EndpointSection({ endpoint: e }: { endpoint: Endpoint }) {
  return (
    <section id={e.id} className="scroll-mt-20 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <MethodBadge method={e.method} />
        <code className="font-mono text-sm">{e.path}</code>
      </div>
      <H2>{e.title}</H2>
      <p className="text-muted-foreground">{e.desc}</p>
      {e.query && <FieldTable heading="Query" fields={e.query} />}
      {e.body && <FieldTable heading="Body" fields={e.body} />}
      <div className="grid gap-4 xl:grid-cols-2">
        <CodeBlock title="Request" samples={e.samples} />
        <CodeBlock title={`Response ${e.status ?? 200}`} samples={[{ label: String(e.status ?? 200), code: e.response }]} />
      </div>
      {e.errors && (
        <div className="flex flex-wrap gap-2 text-xs">
          {e.errors.map(([code, msg]) => (
            <span key={code} className="rounded-full border px-2.5 py-1 text-muted-foreground">
              <span className="font-mono font-semibold text-destructive">{code}</span> {msg}
            </span>
          ))}
        </div>
      )}
    </section>
  )
}
