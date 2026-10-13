"use client"

import Link from "next/link"
import { LockIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { WhatsmeowInfo } from "@/components/whatsmeow-info"
import { useWhatsAppContext } from "@/components/whatsapp-provider"

export default function TeknologiPage() {
  const { connected } = useWhatsAppContext()

  if (connected) {
    return (
      <div className="h-full overflow-y-auto">
        <div className="mx-auto max-w-6xl p-4 py-8 md:p-8">
          <WhatsmeowInfo />
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full items-center justify-center p-6">
      <div className="max-w-sm space-y-4 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-muted">
          <LockIcon className="size-6 text-muted-foreground" />
        </div>
        <div className="space-y-1">
          <h1 className="text-lg font-semibold">Hubungkan WhatsApp terlebih dahulu</h1>
          <p className="text-sm text-muted-foreground">
            Menu ini hanya tersedia setelah akun WhatsApp Anda tertaut.
          </p>
        </div>
        <Link href="/dashboard" className={buttonVariants()}>
          Tautkan sekarang
        </Link>
      </div>
    </div>
  )
}
