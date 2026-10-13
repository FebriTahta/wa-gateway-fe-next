import { Suspense } from "react"
import type { Metadata } from "next"
import { Loader2Icon } from "lucide-react"

import { DashboardShell } from "@/components/dashboard-shell"
import { WhatsAppProvider } from "@/components/whatsapp-provider"

export const metadata: Metadata = { title: "Dashboard" }

// The dashboard records the moment it was opened (to hide older messages), so it is
// rendered per visit instead of being prerendered.
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <Suspense
      fallback={
        <div className="flex h-svh items-center justify-center text-muted-foreground">
          <Loader2Icon className="size-6 animate-spin" />
        </div>
      }
    >
      <WhatsAppProvider>
        <DashboardShell>{children}</DashboardShell>
      </WhatsAppProvider>
    </Suspense>
  )
}
