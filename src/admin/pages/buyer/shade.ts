/**
 * A share (0–1) as a cell shade (U107): one hue, light to dark. Since U161
 * (J216) it stops at 70% of the series colour, so the admin ink reads on
 * every cell in both themes; white text on the darker cells was 2.1–3.8:1.
 */
export function shade(v: number) {
  const p = Math.round(12 + Math.max(0, Math.min(1, v)) * 58)
  return { background: `color-mix(in oklab, var(--color-adm-s1) ${p}%, var(--color-adm-surface))` }
}
