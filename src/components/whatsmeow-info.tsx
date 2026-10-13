import {
  ArrowRightIcon,
  DatabaseIcon,
  ExternalLinkIcon,
  InboxIcon,
  KeyRoundIcon,
  LockIcon,
  ServerIcon,
  SmartphoneIcon,
  TriangleAlertIcon,
  UsersIcon,
} from "lucide-react"

const FACTS = [
  {
    icon: SmartphoneIcon,
    title: "Protokol multi-device",
    body: "Terhubung sebagai perangkat tertaut (seperti WhatsApp Web), jadi HP tidak perlu terus online.",
  },
  {
    icon: LockIcon,
    title: "End-to-end encryption",
    body: "Mengimplementasikan Signal Protocol: pesan didekripsi langsung di server Anda, bukan pihak ketiga.",
  },
  {
    icon: UsersIcon,
    title: "Chat pribadi & grup",
    body: "Kirim/terima teks, media, reaksi, polling, read receipt, presence, dan manajemen grup.",
  },
  {
    icon: DatabaseIcon,
    title: "Penyimpanan sesi",
    body: "Kunci, sesi, dan kontak hasil sinkronisasi disimpan lewat sqlstore (SQLite/PostgreSQL).",
  },
]

const ARCH = [
  { icon: SmartphoneIcon, title: "Server WhatsApp", sub: "WebSocket + Noise + Signal" },
  { icon: ServerIcon, title: "Backend Go", sub: "whatsmeow · SQLite · :8090" },
  { icon: KeyRoundIcon, title: "REST + SSE", sub: "/api/send · /api/events" },
  { icon: InboxIcon, title: "Aplikasi Anda", sub: "Dashboard, bot, CRM, webhook" },
]

const LINKS = [
  ["Repositori", "github.com/tulir/whatsmeow", "https://github.com/tulir/whatsmeow"],
  ["Referensi Go", "pkg.go.dev/go.mau.fi/whatsmeow", "https://pkg.go.dev/go.mau.fi/whatsmeow"],
]

const GO_SAMPLE = `container, _ := sqlstore.New(ctx, "sqlite3", "file:wa.db?_foreign_keys=on", nil)
device, _ := container.GetFirstDevice(ctx)
client := whatsmeow.NewClient(device, nil)

client.AddEventHandler(func(evt any) {
    if msg, ok := evt.(*events.Message); ok {
        fmt.Println("pesan:", msg.Message.GetConversation())
    }
})
client.Connect()

client.SendMessage(ctx, jid, &waE2E.Message{
    Conversation: proto.String("Halo dari whatsmeow"),
})`

/** Technical background on whatsmeow; shown only inside the dashboard once connected. */
export function WhatsmeowInfo() {
  return (
    <div className="space-y-10">
      <div className="space-y-3">
        <p className="text-sm font-semibold tracking-wide text-primary uppercase">Teknologi</p>
        <h1 className="text-3xl font-semibold tracking-tight">Apa itu whatsmeow?</h1>
        <p className="max-w-3xl text-muted-foreground">
          whatsmeow adalah library Go open-source (lisensi MPL-2.0) karya Tulir Asokan untuk
          protokol multi-device WhatsApp Web. Library ini menjadi fondasi bridge mautrix-whatsapp
          dan banyak gateway WhatsApp lainnya, termasuk backend gateway ini.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {FACTS.map((f) => (
          <div
            key={f.title}
            className="group rounded-xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
          >
            <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <f.icon className="size-5" />
            </div>
            <h3 className="font-medium">{f.title}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{f.body}</p>
          </div>
        ))}
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">Alur data</h2>
        <div className="grid gap-3 md:grid-cols-4">
          {ARCH.map((n, i) => (
            <div key={n.title} className="relative">
              <div className="h-full rounded-xl border bg-card p-5 text-center">
                <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-full bg-linear-to-br from-primary to-brand-2 text-primary-foreground shadow-lg shadow-primary/25">
                  <n.icon className="size-5" />
                </div>
                <p className="font-medium">{n.title}</p>
                <p className="mt-1 font-mono text-xs text-muted-foreground">{n.sub}</p>
              </div>
              {i < ARCH.length - 1 && (
                <ArrowRightIcon className="absolute top-1/2 -right-3 z-10 hidden size-5 -translate-y-1/2 rounded-full border bg-background p-0.5 text-primary md:block" />
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-4 rounded-xl border bg-card p-6">
          <div>
            <h2 className="font-semibold">Inti alur whatsmeow</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Kode di samping (koneksi, event, kirim pesan) adalah yang dibungkus backend gateway
              ini menjadi REST API dan Server-Sent Events.
            </p>
          </div>
          <ul className="space-y-2 text-sm">
            {LINKS.map(([k, v, href]) => (
              <li key={k}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-4 rounded-lg bg-muted/60 px-3 py-2 transition-colors hover:bg-muted"
                >
                  <span className="text-muted-foreground">{k}</span>
                  <span className="flex min-w-0 items-center gap-1.5 font-mono text-xs">
                    <span className="truncate">{v}</span>
                    <ExternalLinkIcon className="size-3 shrink-0" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <pre className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 p-5 font-mono text-[13px] leading-relaxed text-zinc-200">
          <code>{GO_SAMPLE}</code>
        </pre>
      </section>

      <div className="flex gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
        <TriangleAlertIcon className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <p>
          <strong>whatsmeow bukan API resmi.</strong> Penggunaannya dapat melanggar Ketentuan
          Layanan WhatsApp dan nomor bisa diblokir, terutama untuk broadcast/spam. Gunakan nomor
          cadangan dan jangan expose API ke internet tanpa autentikasi.
        </p>
      </div>
    </div>
  )
}
