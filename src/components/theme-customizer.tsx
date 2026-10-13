"use client"

import { CheckIcon, MonitorIcon, MoonIcon, PaletteIcon, RotateCcwIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { setThemeSettings, useThemeSettings } from "@/lib/theme"
import { ACCENTS, DEFAULT_THEME, RADII } from "@/lib/theme-config"
import { cn } from "@/lib/utils"

const MODES = [
  { id: "light", label: "Terang", icon: SunIcon },
  { id: "dark", label: "Gelap", icon: MoonIcon },
  { id: "system", label: "Sistem", icon: MonitorIcon },
] as const

export function ThemeCustomizer() {
  const { theme, setTheme } = useTheme()
  const { accent, radius } = useThemeSettings()

  return (
    <Popover>
      <PopoverTrigger
        render={<Button variant="ghost" size="icon" aria-label="Pengaturan tema" />}
      >
        <PaletteIcon />
      </PopoverTrigger>
      <PopoverContent className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Tema</p>
            <p className="text-xs text-muted-foreground">Tersimpan di browser ini.</p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Reset tema"
            onClick={() => {
              setTheme("system")
              setThemeSettings(DEFAULT_THEME)
            }}
          >
            <RotateCcwIcon />
          </Button>
        </div>

        <Section title="Mode">
          <div className="grid grid-cols-3 gap-2">
            {MODES.map(({ id, label, icon: Icon }) => (
              <OptionButton key={id} active={theme === id} onClick={() => setTheme(id)}>
                <Icon className="size-4" />
                {label}
              </OptionButton>
            ))}
          </div>
        </Section>

        <Section title="Warna aksen">
          <div className="grid grid-cols-3 gap-2">
            {ACCENTS.map((a) => (
              <OptionButton
                key={a.id}
                active={accent === a.id}
                onClick={() => setThemeSettings({ accent: a.id })}
              >
                <span
                  className="flex size-4 items-center justify-center rounded-full"
                  style={{ background: a.swatch }}
                >
                  {accent === a.id && <CheckIcon className="size-3 text-white" />}
                </span>
                {a.label}
              </OptionButton>
            ))}
          </div>
        </Section>

        <Section title="Sudut (radius)">
          <div className="grid grid-cols-5 gap-2">
            {RADII.map((r) => (
              <OptionButton
                key={r.id}
                active={radius === r.id}
                onClick={() => setThemeSettings({ radius: r.id })}
              >
                {r.label}
              </OptionButton>
            ))}
          </div>
        </Section>
      </PopoverContent>
    </Popover>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{title}</p>
      {children}
    </div>
  )
}

function OptionButton({
  active,
  className,
  ...props
}: React.ComponentProps<"button"> & { active: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "flex h-9 items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-medium transition-colors hover:bg-muted",
        active && "border-primary bg-primary/10 text-foreground ring-1 ring-primary",
        className
      )}
      {...props}
    />
  )
}
