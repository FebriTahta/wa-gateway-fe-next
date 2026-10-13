"use client"

import { useState } from "react"
import { Loader2Icon, LogOutIcon, QrCodeIcon, SmartphoneIcon } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { api, formatJID, type ConnectionStatus, type WAState } from "@/lib/api"

const STATUS_LABEL: Record<ConnectionStatus, string> = {
  disconnected: "Terputus",
  connecting: "Menghubungkan",
  qr: "Menunggu scan",
  connected: "Terhubung",
}

export function StatusBadge({ status }: { status?: ConnectionStatus }) {
  if (!status) return <Badge variant="outline">Backend offline</Badge>
  const variant =
    status === "connected" ? "default" : status === "disconnected" ? "destructive" : "secondary"
  return <Badge variant={variant}>{STATUS_LABEL[status]}</Badge>
}

export function ConnectionCard({ state, online }: { state: WAState | null; online: boolean }) {
  const [busy, setBusy] = useState(false)
  const [phone, setPhone] = useState("")
  const [pairCode, setPairCode] = useState<string | null>(null)

  async function run<T>(fn: () => Promise<T>): Promise<T | undefined> {
    setBusy(true)
    try {
      return await fn()
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function requestPairCode(e: React.FormEvent) {
    e.preventDefault()
    const res = await run(() => api.pairPhone(phone))
    if (res) setPairCode(res.code)
  }

  async function logout() {
    const res = await run(() => api.logout())
    if (res) {
      setPairCode(null)
      toast.success("Berhasil logout")
    }
  }

  const status = online ? state?.status : undefined

  return (
    <Card>
      <CardHeader>
        <CardTitle>Koneksi WhatsApp</CardTitle>
        <CardDescription>Tautkan perangkat seperti WhatsApp Web.</CardDescription>
        <CardAction>
          <StatusBadge status={status} />
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-4">
        {!online && (
          <Alert variant="destructive">
            <AlertDescription>
              Tidak bisa terhubung ke backend. Pastikan server Go berjalan.
            </AlertDescription>
          </Alert>
        )}

        {online && state?.error && status !== "connected" && (
          <Alert>
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        )}

        {status === "connected" && (
          <div className="flex items-center justify-between gap-4 rounded-lg border p-4">
            <div className="min-w-0">
              <p className="truncate font-medium">{state?.pushName || "Akun WhatsApp"}</p>
              <p className="text-sm text-muted-foreground">{formatJID(state?.jid ?? "")}</p>
            </div>
            <Button variant="outline" onClick={logout} disabled={busy}>
              {busy ? <Loader2Icon className="animate-spin" /> : <LogOutIcon />}
              Logout
            </Button>
          </div>
        )}

        {online && status !== "connected" && (
          <Tabs defaultValue="qr">
            <TabsList className="w-full">
              <TabsTrigger value="qr">
                <QrCodeIcon /> Scan QR
              </TabsTrigger>
              <TabsTrigger value="code">
                <SmartphoneIcon /> Kode pairing
              </TabsTrigger>
            </TabsList>

            <TabsContent value="qr" className="flex flex-col items-center gap-4 pt-4">
              {status === "qr" && state?.qr ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={state.qr}
                  alt="QR code WhatsApp"
                  className="size-64 rounded-lg border bg-white p-2"
                />
              ) : status === "connecting" ? (
                <Skeleton className="size-64 rounded-lg" />
              ) : (
                <div className="flex size-64 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
                  QR belum dibuat
                </div>
              )}
              <p className="text-center text-sm text-muted-foreground">
                Buka WhatsApp → Perangkat tertaut → Tautkan perangkat, lalu scan QR di atas.
              </p>
              {status !== "qr" && (
                <Button onClick={() => run(() => api.login())} disabled={busy || status === "connecting"}>
                  {(busy || status === "connecting") && <Loader2Icon className="animate-spin" />}
                  Generate QR
                </Button>
              )}
            </TabsContent>

            <TabsContent value="code" className="space-y-4 pt-4">
              <form onSubmit={requestPairCode} className="space-y-2">
                <Label htmlFor="pair-phone">Nomor WhatsApp yang akan ditautkan</Label>
                <div className="flex gap-2">
                  <Input
                    id="pair-phone"
                    placeholder="6281234567890"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    inputMode="tel"
                  />
                  <Button type="submit" disabled={busy || !phone.trim()}>
                    {busy && <Loader2Icon className="animate-spin" />}
                    Minta kode
                  </Button>
                </div>
              </form>
              {pairCode && (
                <div className="rounded-lg border p-4 text-center">
                  <p className="font-mono text-3xl font-semibold tracking-[0.3em]">{pairCode}</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Di HP: Perangkat tertaut → Tautkan perangkat → Tautkan dengan nomor telepon,
                    lalu masukkan kode ini.
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  )
}
