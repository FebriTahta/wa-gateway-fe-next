import { ImageResponse } from "next/og"

import { BRAND_FROM, BRAND_GRADIENT, BrandMark } from "@/lib/brand-icon"

export const alt = "WA Gateway: WhatsApp API Anda sendiri, Rp0 per pesan"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "linear-gradient(160deg, #ecfdf5 0%, #ffffff 55%, #ecfeff 100%)",
          color: "#0a0a0a",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <BrandMark size={88} radius={22} />
          <div style={{ display: "flex", fontSize: 44, fontWeight: 700, letterSpacing: -1 }}>
            WA<span style={{ color: "#a3a3a3" }}>·</span>Gateway
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 76,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: -2,
            }}
          >
            <span>WhatsApp API Anda sendiri.</span>
            <span style={{ color: BRAND_FROM }}>Rp0 per pesan.</span>
          </div>
          <div style={{ fontSize: 32, color: "#525252" }}>
            Notifikasi, pengingat, dan balasan otomatis lewat satu request.
          </div>
        </div>

        <div style={{ display: "flex", gap: 16 }}>
          {["Gratis", "Self-hosted", "REST API"].map((t) => (
            <div
              key={t}
              style={{
                display: "flex",
                padding: "10px 24px",
                borderRadius: 999,
                background: BRAND_GRADIENT,
                color: "white",
                fontSize: 26,
                fontWeight: 600,
              }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    size
  )
}
