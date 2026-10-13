import Link from "next/link"
import {
  ArrowDownIcon,
  ArrowRightIcon,
  BellRingIcon,
  BookOpenIcon,
  BotIcon,
  CalendarClockIcon,
  CheckCheckIcon,
  CheckIcon,
  CodeIcon,
  FeatherIcon,
  InboxIcon,
  PackageCheckIcon,
  PlugIcon,
  QrCodeIcon,
  MegaphoneIcon,
  RadioIcon,
  ServerIcon,
  SirenIcon,
  WalletIcon,
  WorkflowIcon,
  XIcon,
} from "lucide-react"

import { CodeBlock, type CodeSample } from "@/components/code-block"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { buttonVariants } from "@/components/ui/button"
import { API_URL } from "@/lib/api"
import { cn } from "@/lib/utils"

const HERO_SAMPLES: CodeSample[] = [
  {
    label: "cURL",
    code: `curl -X POST ${API_URL}/api/send \\
  -H 'Content-Type: application/json' \\
  -d '{"to":"081234567890",
       "message":"Pesanan #1042 sudah dikirim 🚚"}'`,
  },
  {
    label: "JavaScript",
    code: `await fetch("${API_URL}/api/send", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    to: "081234567890",
    message: "Pesanan #1042 sudah dikirim 🚚",
  }),
})`,
  },
  {
    label: "PHP",
    code: `$ch = curl_init("${API_URL}/api/send");
curl_setopt_array($ch, [
  CURLOPT_POST => true,
  CURLOPT_HTTPHEADER => ["Content-Type: application/json"],
  CURLOPT_POSTFIELDS => json_encode([
    "to" => "081234567890",
    "message" => "Pesanan #1042 sudah dikirim 🚚",
  ]),
]);
curl_exec($ch);`,
  },
  {
    label: "Python",
    code: `requests.post("${API_URL}/api/send", json={
    "to": "081234567890",
    "message": "Pesanan #1042 sudah dikirim 🚚",
})`,
  },
]

const ZERO_COST = [
  { value: "Rp0", label: "biaya per pesan" },
  { value: "Rp0", label: "langganan bulanan" },
  { value: "100%", label: "berjalan di server Anda" },
  { value: "1", label: "request untuk kirim pesan" },
]

const USE_CASES = [
  {
    icon: PackageCheckIcon,
    title: "Notifikasi transaksi",
    body: "Konfirmasi pesanan, status pengiriman, dan bukti pembayaran terkirim otomatis dari toko online atau POS Anda.",
  },
  {
    icon: CalendarClockIcon,
    title: "Penjadwalan & pengingat",
    body: "Pengingat janji temu, jatuh tempo tagihan, atau ucapan rutin: jadwalkan dari cron, scheduler aplikasi, atau n8n.",
  },
  {
    icon: BotIcon,
    title: "Bot & auto-reply",
    body: "Dengarkan pesan masuk secara realtime, lalu balas otomatis: FAQ, cek status pesanan, atau teruskan ke AI.",
  },
  {
    icon: WorkflowIcon,
    title: "Integrasi CRM & ERP",
    body: "Hubungkan WhatsApp ke sistem internal: catat percakapan ke CRM, buat tiket, atau picu alur kerja.",
  },
  {
    icon: SirenIcon,
    title: "Alert sistem",
    body: "Server down, stok menipis, atau transaksi mencurigakan? Kirim peringatan langsung ke WhatsApp tim.",
  },
  {
    icon: BellRingIcon,
    title: "Laporan berkala",
    body: "Ringkasan penjualan harian atau rekap absensi dikirim otomatis ke pemilik usaha setiap pagi.",
  },
]

const INTEGRATION_STEPS: { title: string; body: string; samples: CodeSample[] }[] = [
  {
    title: "Kirim dari sistem Anda",
    body: "Satu endpoint POST untuk nomor pribadi maupun grup. Format 08xx otomatis dikenali.",
    samples: [
      {
        label: "POST /api/send",
        code: `curl -X POST ${API_URL}/api/send \\
  -H 'Content-Type: application/json' \\
  -d '{"to":"081234567890","message":"Halo!"}'`,
      },
    ],
  },
  {
    title: "Jadwalkan sesuai kebutuhan",
    body: "Gunakan scheduler yang sudah Anda punya. Contoh: pengingat tagihan setiap tanggal 1 pukul 08.00.",
    samples: [
      {
        label: "crontab",
        code: `# menit jam tanggal bulan hari
0 8 1 * *  curl -X POST ${API_URL}/api/send \\
  -H 'Content-Type: application/json' \\
  -d '{"to":"081234567890","message":"Tagihan bulan ini sudah terbit"}'`,
      },
    ],
  },
  {
    title: "Tanggapi pesan masuk",
    body: "Stream event realtime: setiap pesan masuk langsung diterima sistem Anda tanpa polling.",
    samples: [
      {
        label: "GET /api/events",
        code: `const es = new EventSource("${API_URL}/api/events")
es.addEventListener("message", (e) => {
  const msg = JSON.parse(e.data)
  if (!msg.fromMe) autoReply(msg.chat, msg.text)
})`,
      },
    ],
  },
]

const COMPARISON: [string, string, string][] = [
  ["Biaya per pesan", "Gratis", "Umumnya dihitung per pesan / percakapan"],
  ["Biaya langganan", "Gratis", "Umumnya bulanan"],
  ["Lokasi data pesan", "Server Anda sendiri", "Server pihak ketiga"],
  ["Kuota dari penyedia", "Tidak ada", "Sesuai paket"],
  ["Kendali penuh atas sistem", "Ya", "Terbatas"],
]

const FEATURES = [
  { icon: QrCodeIcon, title: "Tautkan dengan QR", body: "Scan sekali, atau pakai kode pairing tanpa kamera." },
  { icon: RadioIcon, title: "Event realtime", body: "Pesan masuk dan status koneksi di-stream lewat SSE." },
  { icon: InboxIcon, title: "Dashboard inbox", body: "Pantau dan balas pesan baru per room langsung dari browser." },
  { icon: FeatherIcon, title: "Ringan", body: "Satu server kecil dengan database lokal, tanpa browser headless." },
  { icon: MegaphoneIcon, title: "Broadcast terkendali", body: "Tempel banyak nomor sekaligus, atur delay acak dan istirahat tiap sekian pesan." },
  { icon: CodeIcon, title: "Bahasa apa pun", body: "Cukup HTTP + JSON: PHP, Node.js, Python, Go, n8n, dan lainnya." },
]

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <ZeroCostStrip />
        <UseCasesSection />
        <IntegrationSection />
        <WhySelfHostedSection />
        <FeaturesSection />
        <CtaSection />
      </main>
      <SiteFooter />
    </>
  )
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="bg-grid absolute inset-0 mask-[radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
      <div className="absolute -top-40 left-1/2 h-[360px] w-[600px] -translate-x-1/2 sm:h-[500px] sm:w-[900px] rounded-full bg-linear-to-r from-primary/30 to-brand-2/30 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 pt-12 pb-16 sm:pt-20 sm:pb-20 md:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12 lg:pt-28">
        <div className="space-y-6 sm:space-y-7">
          <span className="inline-flex items-center gap-2 rounded-full border bg-background/60 px-3 py-1 text-xs font-medium backdrop-blur">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-primary" />
            </span>
            Gratis · Self-hosted · API-first
          </span>
          <h1 className="text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            WhatsApp API Anda sendiri. <span className="text-gradient">Rp0 per pesan.</span>
          </h1>
          <p className="max-w-xl text-base text-pretty text-muted-foreground sm:text-lg">
            Kirim notifikasi, pengingat, dan balasan otomatis dari sistem Anda cukup dengan satu
            request. Tanpa langganan, berjalan di server Anda sendiri.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/docs" className={cn(buttonVariants({ size: "lg" }), "h-11 px-5")}>
              <BookOpenIcon /> Lihat dokumentasi API
            </Link>
            <Link
              href="/dashboard"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 px-5")}
            >
              Hubungkan WhatsApp <ArrowRightIcon />
            </Link>
          </div>
        </div>

        <HeroVisual />
      </div>
    </section>
  )
}

function HeroVisual() {
  return (
    <div className="relative">
      <div className="absolute -inset-4 rounded-[2rem] bg-linear-to-br from-primary/20 to-brand-2/20 blur-2xl" />
      <div className="relative space-y-3">
        <CodeBlock samples={HERO_SAMPLES} className="shadow-2xl" />
        <div className="flex justify-center">
          <span className="flex items-center gap-1.5 rounded-full border bg-background/80 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
            <ArrowDownIcon className="size-3.5 text-primary" /> terkirim dalam hitungan detik
          </span>
        </div>
        <div className="overflow-hidden rounded-2xl border bg-card/90 shadow-xl backdrop-blur">
          <div className="flex items-center gap-3 border-b px-4 py-2.5">
            <div className="flex size-8 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
              TS
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">Toko Sejahtera</p>
              <p className="text-[11px] text-muted-foreground">di WhatsApp pelanggan</p>
            </div>
          </div>
          <div className="p-4">
            <div className="max-w-[80%] rounded-2xl rounded-tl-md bg-muted px-3.5 py-2 text-sm">
              Pesanan #1042 sudah dikirim 🚚
              <span className="mt-0.5 flex items-center justify-end gap-1 text-[10px] text-muted-foreground">
                09:41 <CheckCheckIcon className="size-3 text-primary" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ZeroCostStrip() {
  return (
    <section className="border-y bg-muted/30">
      <div className="mx-auto grid max-w-6xl grid-cols-2 md:grid-cols-4 md:px-6">
        {ZERO_COST.map((s, i) => (
          <div
            key={s.label}
            className={cn(
              "px-3 py-6 text-center sm:px-4 sm:py-8",
              i % 2 === 1 && "border-l",
              i >= 2 && "border-t md:border-t-0",
              i === 2 && "md:border-l"
            )}
          >
            <p className="text-gradient text-3xl font-semibold tracking-tight sm:text-4xl">{s.value}</p>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function SectionHeading({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string
  title: string
  children?: React.ReactNode
}) {
  return (
    <div className="mx-auto max-w-2xl space-y-3 text-center">
      <p className="text-sm font-semibold tracking-wide text-primary uppercase">{eyebrow}</p>
      <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
      {children && <p className="text-pretty text-muted-foreground">{children}</p>}
    </div>
  )
}

function UseCasesSection() {
  return (
    <section id="use-case" className="scroll-mt-16 py-16 md:py-24">
      <div className="mx-auto max-w-6xl space-y-10 px-4 md:space-y-12 md:px-6">
        <SectionHeading eyebrow="Use case" title="Satu API, banyak otomatisasi bisnis">
          Apa pun yang bisa melakukan HTTP request bisa mengirim dan menerima pesan WhatsApp.
        </SectionHeading>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {USE_CASES.map((u) => (
            <div
              key={u.title}
              className="group rounded-xl border bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
            >
              <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-linear-to-br group-hover:from-primary group-hover:to-brand-2 group-hover:text-primary-foreground">
                <u.icon className="size-5" />
              </div>
              <h3 className="font-medium">{u.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{u.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function IntegrationSection() {
  return (
    <section id="integrasi" className="scroll-mt-16 border-t bg-muted/30 py-16 md:py-24">
      <div className="mx-auto max-w-6xl space-y-10 px-4 md:space-y-12 md:px-6">
        <SectionHeading eyebrow="Integrasi" title="Terhubung ke sistem Anda dalam hitungan menit">
          Tautkan nomor sekali lewat dashboard, lalu semuanya bisa dikendalikan dari kode Anda.
        </SectionHeading>
        <ol className="space-y-6">
          {INTEGRATION_STEPS.map((s, i) => (
            <li key={s.title} className="grid grid-cols-1 items-center gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-6">
              <div className="flex gap-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary to-brand-2 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/25">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-lg font-medium">{s.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
                </div>
              </div>
              <CodeBlock samples={s.samples} />
            </li>
          ))}
        </ol>
        <div className="flex justify-center">
          <Link href="/docs" className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}>
            <PlugIcon /> Semua endpoint & contoh kode
          </Link>
        </div>
      </div>
    </section>
  )
}

function WhySelfHostedSection() {
  return (
    <section id="mandiri" className="scroll-mt-16 py-16 md:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 md:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-12">
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-semibold tracking-wide text-primary uppercase">Mandiri</p>
            <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-4xl">
              Gateway Anda, aturan Anda.
            </h2>
            <p className="text-muted-foreground">
              Tidak ada pihak ketiga di antara sistem Anda dan WhatsApp. Biaya yang tersisa hanya
              server tempat gateway dijalankan, yang bisa sekecil VPS termurah atau komputer kantor.
            </p>
          </div>
          <ul className="space-y-4">
            {[
              { icon: WalletIcon, text: "Tanpa biaya langganan maupun biaya per pesan" },
              { icon: ServerIcon, text: "Data percakapan tidak pernah singgah di server orang lain" },
              { icon: PlugIcon, text: "Integrasikan sebebasnya, tanpa batasan paket" },
            ].map((p) => (
              <li key={p.text} className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <p.icon className="size-4.5" />
                </span>
                <span className="text-sm">{p.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <table className="w-full text-xs sm:text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left">
                <th className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium text-muted-foreground" />
                <th className="px-3 py-2.5 sm:px-4 sm:py-3 font-semibold text-primary">WA Gateway</th>
                <th className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium text-muted-foreground">Layanan berbayar</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {COMPARISON.map(([label, ours, theirs]) => (
                <tr key={label}>
                  <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-muted-foreground">{label}</td>
                  <td className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium">
                    <span className="flex items-center gap-1.5">
                      <CheckIcon className="size-4 shrink-0 text-primary" />
                      {ours}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <XIcon className="size-4 shrink-0 opacity-50" />
                      {theirs}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

function FeaturesSection() {
  return (
    <section id="fitur" className="scroll-mt-16 border-t bg-muted/30 py-16 md:py-24">
      <div className="mx-auto max-w-6xl space-y-10 px-4 md:space-y-12 md:px-6">
        <SectionHeading eyebrow="Fitur" title="Semua yang dibutuhkan untuk mulai" />
        <div className="grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-card p-6 transition-colors hover:bg-muted/40">
              <f.icon className="size-5 text-primary" />
              <h3 className="mt-4 font-medium">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function CtaSection() {
  return (
    <section className="px-4 py-16 md:px-6 md:py-24">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-linear-to-br from-primary to-brand-2 px-5 py-12 sm:px-6 sm:py-16 text-center text-primary-foreground shadow-2xl shadow-primary/20">
        <div className="bg-grid absolute inset-0 opacity-30" />
        <div className="relative space-y-6">
          <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-4xl">
            Mulai otomatisasi WhatsApp bisnis Anda hari ini.
          </h2>
          <p className="mx-auto max-w-xl opacity-90">
            Tautkan nomor, panggil API, dan biarkan sistem Anda yang bekerja. Gratis, tanpa batas
            paket.
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 bg-background px-5 text-foreground hover:bg-background/90"
              )}
            >
              Hubungkan WhatsApp <ArrowRightIcon />
            </Link>
            <Link
              href="/docs"
              className={cn(
                buttonVariants({ variant: "ghost", size: "lg" }),
                "h-11 px-5 text-primary-foreground hover:bg-white/15 hover:text-primary-foreground"
              )}
            >
              Baca dokumentasi API
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
