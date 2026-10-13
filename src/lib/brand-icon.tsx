// Shared by the generated app icons and Open Graph image (next/og), which can't use Tailwind classes.

export const BRAND_FROM = "#009a60"
export const BRAND_TO = "#00a6ae"
export const BRAND_GRADIENT = `linear-gradient(135deg, ${BRAND_FROM}, ${BRAND_TO})`

/** WA·Gateway logo mark: chat bubble on a gradient tile (same as the header logo). */
export function BrandMark({ size, radius }: { size: number; radius: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: BRAND_GRADIENT,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg
        width={size * 0.56}
        height={size * 0.56}
        viewBox="0 0 24 24"
        fill="none"
        stroke="white"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" />
      </svg>
    </div>
  )
}
