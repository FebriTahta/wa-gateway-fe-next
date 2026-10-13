// Mirrors backend/internal/wa/template.go so the preview matches what is sent.

const PLACEHOLDER = /\{([^{}]*)\}/g
const VAR = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*(?::([\s\S]*))?$/

/**
 * {nama} → value, {nama:Kak} → value or "Kak", {Halo|Hai} → random option.
 * Unknown variables without fallback become "".
 */
export function renderTemplate(
  tmpl: string,
  vars: Record<string, string>,
  random: () => number = Math.random
): string {
  return tmpl
    .replace(PLACEHOLDER, (m, inner: string) => {
      if (inner.includes("|")) {
        const opts = inner.split("|")
        return opts[Math.floor(random() * opts.length)]
      }
      const v = VAR.exec(inner)
      if (!v) return m
      const value = vars[v[1].toLowerCase()]?.trim()
      return value ? value : (v[2] ?? "")
    })
    .trim()
}

export interface TemplateVariable {
  name: string
  hasFallback: boolean
}

/** Variables used in a template (spintax groups excluded), de-duplicated by name. */
export function templateVariables(tmpl: string): TemplateVariable[] {
  const out = new Map<string, TemplateVariable>()
  for (const [, inner] of tmpl.matchAll(PLACEHOLDER)) {
    if (inner.includes("|")) continue
    const v = VAR.exec(inner)
    if (!v) continue
    const name = v[1].toLowerCase()
    const prev = out.get(name)
    out.set(name, { name, hasFallback: (prev?.hasFallback ?? true) && v[2] !== undefined })
  }
  return [...out.values()]
}

export function hasSpintax(tmpl: string): boolean {
  return [...tmpl.matchAll(PLACEHOLDER)].some(([, inner]) => inner.includes("|"))
}
