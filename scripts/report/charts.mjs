/**
 * Small inline-SVG chart helpers for the AKP 2.1 report. Pure: data in, SVG
 * string out. One visual system: thin marks, 4px rounded ends, 2px gaps,
 * recessive axes, text in text inks, direct labels.
 */

export const INK = '#241503'
export const INK2 = '#574E42'
export const INK3 = '#7B7B7B'
export const LINE = '#E4E1DC'
export const SOFT = '#F2F1EF'
export const GOLD = '#D69E02'
export const GOLD_L = '#FFD242'
export const ESPRESSO = '#3C2405'

/** Concept colours, from the admin's big-picture page. */
export const FN = { Wellness: '#d03b3b', Product: '#2a78d6', Business: '#eda100', Brand: '#1baf7a', Analysis: '#c9a227' }
/** Media: order script, music, voice, image keeps purple away from blue. */
export const MEDIA = { script: '#8a5cd6', voice: '#2a78d6', music: '#1baf7a', image: '#eda100', video: '#a39a8c' }
export const MEDIA_NAME = { script: 'Script', voice: 'Voice', music: 'Music', image: 'Image', video: 'Video' }
export const PHASE = { mood: '#1baf7a', habit: '#eda100', skill: '#2a78d6' }
export const PHASE_NAME = { mood: 'Mood', habit: 'Habit', skill: 'Skill' }
export const LAYER = { Outcome: '#8a5cd6', Mechanism: '#c2418f', Method: '#2a78d6', Technique: '#eb6834', Skill: '#1baf7a', 'Person context': '#c9a227' }
export const SEGMENT = { B2C: '#2a78d6', B2B: '#8a5cd6', B2B2C: '#1baf7a', Shared: '#a39a8c' }
export const BEFORE = '#CBC4B8'
export const AFTER = '#D69E02'

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
export const fmt = (n, d = 0) => Number(n).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d })

const t = (x, y, s, o = {}) =>
  `<text x="${x}" y="${y}" font-size="${o.size ?? 10}" fill="${o.fill ?? INK2}" font-weight="${o.weight ?? 400}" text-anchor="${o.anchor ?? 'start'}"${o.italic ? ' font-style="italic"' : ''}${o.halo ? ' paint-order="stroke" stroke="#fff" stroke-width="3"' : ''}>${esc(s)}</text>`

/** A bar with 4px rounded data end (right) anchored at x0. */
function hbarRect(x0, y, w, h, fill) {
  if (w <= 0) return ''
  const r = Math.min(4, w / 2, h / 2)
  return `<path d="M${x0},${y} h${w - r} a${r},${r} 0 0 1 ${r},${r} v${h - 2 * r} a${r},${r} 0 0 1 -${r},${r} h-${w - r} z" fill="${fill}"/>`
}
function vbarRect(x, yBase, w, h, fill) {
  if (h <= 0) return ''
  const r = Math.min(4, w / 2, h / 2)
  return `<path d="M${x},${yBase} v-${h - r} a${r},${r} 0 0 1 ${r},-${r} h${w - 2 * r} a${r},${r} 0 0 1 ${r},${r} v${h - r} z" fill="${fill}"/>`
}

/**
 * Horizontal bars. rows: {label, value, color, valueText?, sub?}
 */
export function hbars(rows, { width = 690, labelW = 190, barH = 14, gap = 8, max, valueW = 70, title } = {}) {
  const m = max ?? Math.max(...rows.map((r) => r.value), 1)
  const plotW = width - labelW - valueW
  const top = title ? 18 : 2
  const h = top + rows.length * (barH + gap)
  let s = `<svg viewBox="0 0 ${width} ${h}" width="${width}" height="${h}" role="img">`
  if (title) s += t(0, 11, title, { size: 10, weight: 700, fill: INK })
  rows.forEach((r, i) => {
    const y = top + i * (barH + gap)
    s += t(labelW - 8, y + barH - 3, r.label, { anchor: 'end', size: 9.5, fill: INK })
    s += `<rect x="${labelW}" y="${y}" width="${plotW}" height="${barH}" fill="${SOFT}" rx="2"/>`
    s += hbarRect(labelW, y, Math.max(r.value > 0 ? 2 : 0, (r.value / m) * plotW), barH, r.color)
    s += t(labelW + Math.max(2, (r.value / m) * plotW) + 6, y + barH - 3, r.valueText ?? fmt(r.value), { size: 9.5, weight: 700, fill: INK })
  })
  return s + '</svg>'
}

/**
 * Horizontal stacked bars. rows: {label, parts:[{value,color,key}], total?, note?}
 */
export function hstack(rows, { width = 690, labelW = 150, barH = 14, gap = 7, max, valueW = 60, noteFill = INK3 } = {}) {
  const m = max ?? Math.max(...rows.map((r) => r.parts.reduce((a, p) => a + p.value, 0)), 1)
  const plotW = width - labelW - valueW
  const h = rows.length * (barH + gap)
  let s = `<svg viewBox="0 0 ${width} ${h}" width="${width}" height="${h}" role="img">`
  rows.forEach((r, i) => {
    const y = i * (barH + gap)
    const total = r.parts.reduce((a, p) => a + p.value, 0)
    s += t(labelW - 8, y + barH - 3, r.label, { anchor: 'end', size: 9.5, fill: INK })
    let x = labelW
    const segs = r.parts.filter((p) => p.value > 0)
    segs.forEach((p, k) => {
      const w = (p.value / m) * plotW
      const last = k === segs.length - 1
      const ww = Math.max(1, last ? w : w - 2)
      s += last ? hbarRect(x, y, ww, barH, p.color) : `<rect x="${x}" y="${y}" width="${ww}" height="${barH}" fill="${p.color}"/>`
      x += w
    })
    if (total === 0) s += `<rect x="${labelW}" y="${y}" width="${plotW}" height="${barH}" fill="none" stroke="${LINE}" stroke-dasharray="3 3" rx="2"/>`
    s += t(total === 0 ? labelW + 8 : x + 6, y + barH - 3, r.valueText ?? (total === 0 ? r.note ?? '0' : fmt(total)), { size: 9.5, weight: total === 0 ? 400 : 700, fill: total === 0 ? noteFill : INK, italic: total === 0 })
  })
  return s + '</svg>'
}

/** Before / after pairs: rows {label, a, b, aText?, bText?}. */
export function pairs(rows, { width = 690, labelW = 180, barH = 10, gap = 12, max, aColor = BEFORE, bColor = AFTER, valueW = 64 } = {}) {
  const m = max ?? Math.max(...rows.flatMap((r) => [r.a, r.b]), 1)
  const plotW = width - labelW - valueW
  const rowH = barH * 2 + 2 + gap
  const h = rows.length * rowH
  let s = `<svg viewBox="0 0 ${width} ${h}" width="${width}" height="${h}" role="img">`
  rows.forEach((r, i) => {
    const y = i * rowH
    s += t(labelW - 8, y + barH + 4, r.label, { anchor: 'end', size: 9.5, fill: INK })
    const wa = (r.a / m) * plotW
    const wb = (r.b / m) * plotW
    s += hbarRect(labelW, y, Math.max(r.a > 0 ? 2 : 0, wa), barH, aColor)
    s += t(labelW + Math.max(2, wa) + 5, y + barH - 1.5, r.aText ?? fmt(r.a), { size: 8.5, fill: INK2 })
    s += hbarRect(labelW, y + barH + 2, Math.max(r.b > 0 ? 2 : 0, wb), barH, bColor)
    s += t(labelW + Math.max(2, wb) + 5, y + 2 * barH + 0.5, r.bText ?? fmt(r.b), { size: 8.5, weight: 700, fill: INK })
  })
  return s + '</svg>'
}

/** Donut. segs {label, value, color}. */
export function donut(segs, { size = 180, inner = 0.62, center = '', centerSub = '' } = {}) {
  const total = segs.reduce((a, s) => a + s.value, 0) || 1
  const R = size / 2
  const r0 = R * inner
  let a = -Math.PI / 2
  let s = `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img">`
  for (const g of segs.filter((x) => x.value > 0)) {
    const da = (g.value / total) * Math.PI * 2
    const gapA = segs.filter((x) => x.value > 0).length > 1 ? 0.025 : 0
    const a1 = a + gapA / 2
    const a2 = a + da - gapA / 2
    const large = a2 - a1 > Math.PI ? 1 : 0
    const p = (ang, rr) => `${R + rr * Math.cos(ang)},${R + rr * Math.sin(ang)}`
    s += `<path d="M${p(a1, R)} A${R},${R} 0 ${large} 1 ${p(a2, R)} L${p(a2, r0)} A${r0},${r0} 0 ${large} 0 ${p(a1, r0)} z" fill="${g.color}"/>`
    a += da
  }
  if (center) s += t(R, R + 2, center, { anchor: 'middle', size: size * 0.13, weight: 800, fill: INK })
  if (centerSub) s += t(R, R + size * 0.1, centerSub, { anchor: 'middle', size: 8.5, fill: INK3 })
  return s + '</svg>'
}

/** Line chart. series {points:[[x,y]], color, dash?, width?, label?}; bands [{x0,x1,color,label}]. */
export function lines(series, { width = 690, height = 200, xMin = 0, xMax, yMin = 0, yMax, xLabel = '', yLabel = '', yTicks = [], xTicks = [], bands = [], marks = [] } = {}) {
  const L = 40, R = 14, T = 12, B = 30
  const pw = width - L - R
  const ph = height - T - B
  const X = (x) => L + ((x - xMin) / (xMax - xMin)) * pw
  const Y = (y) => T + ph - ((y - yMin) / (yMax - yMin)) * ph
  let s = `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">`
  for (const b of bands) {
    s += `<rect x="${X(b.x0)}" y="${T}" width="${X(b.x1) - X(b.x0)}" height="${ph}" fill="${b.color}" opacity="0.09"/>`
    if (b.label) s += t((X(b.x0) + X(b.x1)) / 2, T + 11, b.label, { anchor: 'middle', size: 8.5, weight: 700, fill: INK2 })
  }
  for (const v of yTicks) {
    s += `<line x1="${L}" x2="${L + pw}" y1="${Y(v)}" y2="${Y(v)}" stroke="${LINE}" stroke-width="1"/>`
    s += t(L - 6, Y(v) + 3, fmt(v), { anchor: 'end', size: 8.5, fill: INK3 })
  }
  s += `<line x1="${L}" x2="${L + pw}" y1="${T + ph}" y2="${T + ph}" stroke="${INK3}" stroke-width="1"/>`
  for (const v of xTicks) s += t(X(v), T + ph + 13, fmt(v), { anchor: 'middle', size: 8.5, fill: INK3 })
  if (xLabel) s += t(L + pw, height - 3, xLabel, { anchor: 'end', size: 8.5, fill: INK3 })
  if (yLabel) s += t(L, T - 2 < 8 ? 8 : T - 2, yLabel, { size: 8.5, fill: INK3 })
  for (const se of series) {
    const d = se.points.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ')
    s += `<path d="${d}" fill="none" stroke="${se.color}" stroke-width="${se.width ?? 2}" stroke-linejoin="round" stroke-linecap="round"${se.dash ? ` stroke-dasharray="${se.dash}"` : ''}/>`
  }
  for (const m of marks) {
    s += `<circle cx="${X(m.x)}" cy="${Y(m.y)}" r="4.5" fill="${m.color}" stroke="#fff" stroke-width="2"/>`
    if (m.label) s += t(X(m.x) + (m.dx ?? 0), Y(m.y) + (m.dy ?? -9), m.label, { anchor: m.anchor ?? 'middle', size: 8.5, weight: 700, fill: INK, halo: true })
  }
  return s + '</svg>'
}

/** Vertical grouped bars: groups {label, values:[{value,color,text?}]}. */
export function vgroups(groups, { width = 690, height = 170, max, barW = 18, inner = 3 } = {}) {
  const L = 8, B = 30, T = 16
  const m = max ?? Math.max(...groups.flatMap((g) => g.values.map((v) => v.value)), 1)
  const ph = height - T - B
  const slot = (width - L) / groups.length
  let s = `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">`
  s += `<line x1="0" x2="${width}" y1="${T + ph}" y2="${T + ph}" stroke="${INK3}"/>`
  groups.forEach((g, i) => {
    const n = g.values.length
    const gw = n * barW + (n - 1) * inner
    const x0 = L + i * slot + (slot - gw) / 2
    g.values.forEach((v, k) => {
      const h = (v.value / m) * ph
      const x = x0 + k * (barW + inner)
      s += vbarRect(x, T + ph, barW, Math.max(v.value > 0 ? 2 : 0, h), v.color)
      s += t(x + barW / 2, T + ph - h - 4, v.text ?? fmt(v.value), { anchor: 'middle', size: 8.5, weight: 700, fill: INK })
    })
    const words = g.label.split('\n')
    words.forEach((w, k) => (s += t(L + i * slot + slot / 2, T + ph + 13 + k * 10, w, { anchor: 'middle', size: 8.5, fill: INK2 })))
  })
  return s + '</svg>'
}

export function legend(items) {
  return `<div class="legend">${items.map((i) => `<span><i style="background:${i.color}"></i>${esc(i.label)}</span>`).join('')}</div>`
}
