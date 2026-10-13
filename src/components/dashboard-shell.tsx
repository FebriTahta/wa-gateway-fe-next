"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { BookOpenIcon, CpuIcon, InboxIcon, Loader2Icon, LogOutIcon, MegaphoneIcon } from "lucide-react"
import { toast } from "sonner"

import { StatusBadge } from "@/components/connect-panel"
import { Logo } from "@/components/site-header"
import { ThemeCustomizer } from "@/components/theme-customizer"
import { Button, buttonVariants } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useWhatsAppContext } from "@/components/whatsapp-provider"
import { api, formatJID, type WAState } from "@/lib/api"
import { cn } from "@/lib/utils"

const MENU = [
  { href: "/dashboard", label: "Inbox", icon: InboxIcon, requiresConnection: false },
  { href: "/dashboard/broadcast", label: "Broadcast", icon: MegaphoneIcon, requiresConnection: false },
  // Technical background is only revealed to users who have linked their WhatsApp.
  { href: "/dashboard/teknologi", label: "Teknologi", icon: CpuIcon, requiresConnection: true },
]

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { state, online, connected } = useWhatsAppContext()
  const pathname = usePathname()
  const menu = MENU.filter((m) => connected || !m.requiresConnection)

  return (
    <div className="flex h-svh flex-col">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-background/70 px-3 backdrop-blur-xl sm:gap-3 md:px-6">
        <Logo labelClassName="hidden sm:inline" />
        {menu.length > 1 && (
          <nav className="flex min-w-0 items-center gap-1 rounded-lg bg-muted p-1 sm:ml-2">
            {menu.map((m) => (
              <Link
                key={m.href}
                href={m.href}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                  pathname === m.href && "bg-background text-foreground shadow-sm"
                )}
              >
                <m.icon className="size-4" />
                <span className="hidden sm:inline">{m.label}</span>
              </Link>
            ))}
          </nav>
        )}
        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
          <span className="hidden sm:inline-flex">
            <StatusBadge status={online ? state?.status : undefined} />
          </span>
          <StatusDot status={online ? state?.status : undefined} />
          <Link
            href="/docs"
            className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
            aria-label="Dokumentasi API"
          >
            <BookOpenIcon />
          </Link>
          <ThemeCustomizer />
          {connected && state && <AccountMenu state={state} />}
        </div>
      </header>
      <main className="relative min-h-0 flex-1">{children}</main>
    </div>
  )
}

/** Compact status indicator for narrow screens, where the text badge doesn't fit. */
function StatusDot({ status }: { status?: WAState["status"] }) {
  const color =
    status === "connected"
      ? "bg-primary"
      : status === "qr" || status === "connecting"
        ? "bg-amber-500"
        : "bg-destructive"
  const label = status ? `Status: ${status}` : "Backend offline"
  return (
    <span role="img" aria-label={label} title={label} className="flex size-8 items-center justify-center sm:hidden">
      <span className={cn("size-2.5 rounded-full", color, status === "connected" && "animate-pulse")} />
    </span>
  )
}

function AccountMenu({ state }: { state: WAState }) {
  const [busy, setBusy] = useState(false)
  const name = state.pushName || "Akun WhatsApp"

  async function logout() {
    setBusy(true)
    try {
      await api.logout()
      toast.success("Berhasil logout")
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Popover>
      <PopoverTrigger
        render={
          <button
            type="button"
            className="ml-1 flex size-8 items-center justify-center rounded-full bg-linear-to-br from-primary to-brand-2 text-xs font-semibold text-primary-foreground ring-2 ring-background transition-transform hover:scale-105"
            aria-label="Akun"
          />
        }
      >
        {name.slice(0, 1).toUpperCase()}
      </PopoverTrigger>
      <PopoverContent className="w-64 space-y-3">
        <div>
          <p className="truncate font-medium">{name}</p>
          <p className="text-sm text-muted-foreground">{formatJID(state.jid ?? "")}</p>
        </div>
        <Button variant="destructive" className="w-full" onClick={logout} disabled={busy}>
          {busy ? <Loader2Icon className="animate-spin" /> : <LogOutIcon />}
          Logout & hapus sesi
        </Button>
      </PopoverContent>
    </Popover>
  )
}
