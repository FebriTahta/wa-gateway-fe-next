"use client"

import { useState } from "react"
import { CheckIcon, CopyIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface CodeSample {
  label: string
  code: string
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Salin kode"
      className="text-zinc-400 hover:bg-white/10 hover:text-zinc-100"
      onClick={async () => {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      }}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
    </Button>
  )
}

/** Dark code panel with optional language tabs and a copy button. */
export function CodeBlock({
  samples,
  title,
  className,
}: {
  samples: CodeSample[]
  title?: string
  className?: string
}) {
  const [active, setActive] = useState(0)
  const current = samples[Math.min(active, samples.length - 1)]

  return (
    <div className={cn("overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950", className)}>
      <div className="flex items-center gap-1 border-b border-zinc-800 px-2 py-1.5">
        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none]">
          {title && <span className="px-2 text-xs text-zinc-400">{title}</span>}
          {samples.length > 1 &&
            samples.map((s, i) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setActive(i)}
                className={cn(
                  "shrink-0 rounded-md px-2.5 py-1 text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-100",
                  i === active && "bg-white/10 text-zinc-100"
                )}
              >
                {s.label}
              </button>
            ))}
          {samples.length === 1 && !title && (
            <span className="px-2 text-xs text-zinc-400">{current.label}</span>
          )}
        </div>
        <div className="shrink-0">
          <CopyButton text={current.code} />
        </div>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-zinc-200 sm:p-4 sm:text-[13px]">
        <code>{current.code}</code>
      </pre>
    </div>
  )
}
