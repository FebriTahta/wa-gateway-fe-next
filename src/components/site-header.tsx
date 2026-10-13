import Link from "next/link"
import { MessageCircleIcon } from "lucide-react"

import { MobileNav } from "@/components/mobile-nav"
import { ThemeCustomizer } from "@/components/theme-customizer"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function Logo({ className, labelClassName }: { className?: string; labelClassName?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5 font-semibold", className)}>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-primary to-brand-2 text-primary-foreground shadow-md shadow-primary/30">
        <MessageCircleIcon className="size-4.5" />
      </span>
      <span className={cn("tracking-tight", labelClassName)}>
        WA<span className="text-muted-foreground">·</span>Gateway
      </span>
    </Link>
  )
}

const NAV = [
  { href: "/#use-case", label: "Use case" },
  { href: "/#integrasi", label: "Integrasi" },
  { href: "/#mandiri", label: "Kenapa gratis" },
  { href: "/docs", label: "Dokumentasi API" },
]

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 md:gap-6 md:px-6">
        <Logo labelClassName="max-[359px]:hidden" />
        <nav className="hidden items-center gap-1 text-sm md:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <ThemeCustomizer />
          <MobileNav items={NAV} />
          <Link href="/dashboard" className={cn(buttonVariants(), "ml-1")}>
            Dashboard
          </Link>
        </div>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between md:px-6">
        <Logo className="text-foreground" />
        <p>Tidak berafiliasi dengan WhatsApp maupun Meta.</p>
      </div>
    </footer>
  )
}
