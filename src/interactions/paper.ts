import { EXAMPLE_LINE, feltWord, type Doc } from './make'

/**
 * J502: a page, drawn once in the browser and used twice: as the preview and as the PDF. No service and no library: the page is laid
 * out in points, painted on a canvas in the app's own typeface, and put in a PDF with the same words as an invisible layer, so it can
 * be searched, copied and read aloud.
 */
type Weight = 300 | 400 | 600
export type Op = { t: 'text'; x: number; y: number; size: number; weight: Weight; color: string; text: string } | { t: 'rect'; x: number; y: number; w: number; h: number; r: number; fill: string } | { t: 'sun'; x: number; y: number; r: number }
export interface Page { w: number; h: number; ops: Op[] }
export type Measure = (text: string, size: number, weight: Weight) => number

const INK = '#331B04'
const SOFT = '#6B5A49'
/** One gold, five depths: a darker day is not a worse colour. */
export const SHADE = ['#8A5A14', '#C98A1B', '#F2B705', '#FFD95C', '#FFEDB3']
const SIZE = { a4: { w: 595, h: 842, m: 56, title: 28, body: 12.5, lead: 19 }, card: { w: 298, h: 420, m: 26, title: 20, body: 14.5, lead: 21 } }

export function wrap(text: string, width: number, size: number, weight: Weight, measure: Measure): string[] {
  const out: string[] = []
  let line = ''
  for (const word of text.replace(/\s+/g, ' ').trim().split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (measure(next, size, weight) <= width) { line = next; continue }
    if (line) out.push(line)
    // One word wider than the page (a pasted link): cut it rather than run off the paper.
    let rest = word
    while (measure(rest, size, weight) > width && rest.length > 1) {
      let n = rest.length - 1
      while (n > 1 && measure(rest.slice(0, n), size, weight) > width) n--
      out.push(rest.slice(0, n))
      rest = rest.slice(n)
    }
    line = rest
  }
  if (line) out.push(line)
  return out
}

export function layout(doc: Doc, measure: Measure): Page[] {
  const S = SIZE[doc.size]
  const width = S.w - S.m * 2
  const pages: Page[] = []
  let ops: Op[] = []
  let y = 0
  const bottom = S.h - (doc.foot ? 74 : 34)
  const open = () => {
    ops = []
    pages.push({ w: S.w, h: S.h, ops })
    y = S.m
    if (doc.example) {
      ops.push({ t: 'rect', x: 0, y: 0, w: S.w, h: 22, r: 0, fill: '#FFE682' }, { t: 'text', x: S.m, y: 15, size: 10, weight: 600, color: INK, text: EXAMPLE_LINE })
      y += 10
    }
  }
  const room = (h: number) => void (y + h > bottom && open())
  const lines = (text: string, size: number, lead: number, weight: Weight, color: string, x = S.m, w = width) => {
    for (const l of wrap(text, w, size, weight, measure)) { room(lead); y += lead; ops.push({ t: 'text', x, y: y - lead * 0.28, size, weight, color, text: l }) }
  }
  open()
  ops.push({ t: 'sun', x: S.m + 9, y: y + 9, r: 9 })
  y += doc.size === 'card' ? 28 : 34
  lines(doc.title, S.title, S.title * 1.24, 300, INK)
  if (doc.sub) { y += 2; lines(doc.sub, S.body, S.lead, 400, SOFT) }
  y += 8
  for (const b of doc.blocks) {
    if ('h' in b) { room(60); y += 16; lines(b.h, S.body + 1.5, S.lead + 2, 600, INK); y += 2 }
    else if ('p' in b) lines(b.p, S.body, S.lead, 400, INK)
    else if ('quote' in b) { room(S.lead * 2); lines(`“${b.quote}”`, S.body, S.lead, 400, INK); lines(b.from, S.body - 2, S.lead - 3, 400, SOFT); y += 6 }
    else if ('steps' in b)
      b.steps.forEach((s, i) => { room(S.lead * 2); ops.push({ t: 'text', x: S.m, y: y + S.lead * 0.72, size: S.body, weight: 600, color: '#9A6A10', text: String(i + 1) }); lines(s, S.body, S.lead, 400, INK, S.m + 20, width - 20); y += doc.size === 'card' ? 10 : 4 })
    else {
      const cols = Math.min(7, b.feels.length)
      const cw = width / 7
      for (let i = 0; i < b.feels.length; i += cols) {
        room(58)
        b.feels.slice(i, i + cols).forEach((f, k) => {
          const x = S.m + k * cw
          ops.push({ t: 'rect', x, y: y + 6, w: cw - 6, h: 12, r: 6, fill: SHADE[f.mood - 1] ?? SHADE[2] }, { t: 'text', x, y: y + 33, size: 10.5, weight: 600, color: INK, text: feltWord(f.mood) }, { t: 'text', x, y: y + 46, size: 8.5, weight: 400, color: SOFT, text: f.day })
        })
        y += 58
      }
    }
  }
  if (doc.foot)
    pages.forEach((p, i) => {
      const foot = wrap(doc.foot, width, 9, 400, measure)
      foot.forEach((l, k) => p.ops.push({ t: 'text', x: S.m, y: S.h - 44 + k * 12, size: 9, weight: 400, color: SOFT, text: l }))
      if (pages.length > 1) p.ops.push({ t: 'text', x: S.w - S.m - 30, y: S.h - 44 + foot.length * 12, size: 9, weight: 400, color: SOFT, text: `${i + 1} of ${pages.length}` })
    })
  return pages
}

/* ------------------------------------------------------------------ paint */
const FACE = 'Mulish, system-ui, sans-serif'
const font = (size: number, weight: Weight) => `${weight} ${size}px ${FACE}`
function paint(g: CanvasRenderingContext2D, page: Page) {
  g.fillStyle = '#FFFFFF'
  g.fillRect(0, 0, page.w, page.h)
  for (const o of page.ops) {
    if (o.t === 'text') { g.font = font(o.size, o.weight); g.fillStyle = o.color; g.fillText(o.text, o.x, o.y) }
    else if (o.t === 'rect') { g.fillStyle = o.fill; g.beginPath(); g.roundRect(o.x, o.y, o.w, o.h, o.r); g.fill() }
    else {
      const s = g.createLinearGradient(o.x - o.r, o.y - o.r, o.x + o.r, o.y + o.r)
      s.addColorStop(0, '#FFE682'); s.addColorStop(0.55, '#F2B705'); s.addColorStop(1, '#FF881B')
      g.fillStyle = s; g.beginPath(); g.arc(o.x, o.y, o.r, 0, Math.PI * 2); g.fill()
    }
  }
}
export interface Drawn { page: Page; canvas: HTMLCanvasElement }
const DOTS = 2.6
export async function draw(doc: Doc): Promise<Drawn[]> {
  await Promise.all(([300, 400, 600] as const).map((w) => document.fonts?.load(font(16, w)))).catch(() => {})
  const ruler = document.createElement('canvas').getContext('2d')
  if (!ruler) throw new Error('This browser cannot draw a page')
  const pages = layout(doc, (t, size, weight) => { ruler.font = font(size, weight); return ruler.measureText(t).width })
  return pages.map((page) => {
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(page.w * DOTS)
    canvas.height = Math.round(page.h * DOTS)
    const g = canvas.getContext('2d')!
    g.scale(DOTS, DOTS)
    paint(g, page)
    return { page, canvas }
  })
}

/* ------------------------------------------------------------------ the PDF */
const WIN: Record<string, number> = { '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '–': 0x96, '—': 0x97, '…': 0x85, '€': 0x80, '•': 0x95 }
/** The hidden words, in the PDF's own Latin alphabet. Other scripts stay visible on the page but cannot be searched. */
const winAnsi = (t: string) => [...t].map((c) => {
  const n = WIN[c] ?? c.codePointAt(0)!
  return n > 255 ? '' : c === '(' || c === ')' || c === '\\' ? `\\${c}` : n > 126 ? `\\${n.toString(8).padStart(3, '0')}` : c
}).join('')

export function pdf(title: string, pages: { page: Page; jpeg: Uint8Array; w: number; h: number }[]): Uint8Array {
  const enc = new TextEncoder()
  const parts: Uint8Array[] = []
  const at: number[] = []
  let size = 0
  const put = (b: string | Uint8Array) => { const u = typeof b === 'string' ? enc.encode(b) : b; parts.push(u); size += u.length }
  const obj = (n: number, body: () => void) => { at[n] = size; put(`${n} 0 obj\n`); body(); put('\nendobj\n') }
  put('%PDF-1.4\n%\u00e2\u00e3\n')
  const id = (i: number, k: number) => 5 + i * 3 + k
  obj(1, () => put('<< /Type /Catalog /Pages 2 0 R /Lang (en) >>'))
  obj(2, () => put(`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${id(i, 0)} 0 R`).join(' ')}] >>`))
  obj(3, () => put('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'))
  obj(4, () => put(`<< /Title (${winAnsi(title)}) /Producer (Aurelia) >>`))
  pages.forEach(({ page, jpeg, w, h }, i) => {
    obj(id(i, 0), () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${page.w} ${page.h}] /Contents ${id(i, 1)} 0 R /Resources << /Font << /F 3 0 R >> /XObject << /P ${id(i, 2)} 0 R >> >> >>`))
    const words = page.ops.filter((o) => o.t === 'text').map((o) => `/F ${o.size} Tf 1 0 0 1 ${o.x.toFixed(1)} ${(page.h - o.y).toFixed(1)} Tm (${winAnsi(o.text)}) Tj`).join('\n')
    const stream = `q ${page.w} 0 0 ${page.h} 0 0 cm /P Do Q\nBT 3 Tr\n${words}\nET`
    obj(id(i, 1), () => put(`<< /Length ${enc.encode(stream).length} >>\nstream\n${stream}\nendstream`))
    obj(id(i, 2), () => { put(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`); put(jpeg); put('\nendstream') })
  })
  const start = size
  put(`xref\n0 ${at.length}\n0000000000 65535 f \n${at.slice(1).map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${at.length} /Root 1 0 R /Info 4 0 R >>\nstartxref\n${start}\n%%EOF\n`)
  const out = new Uint8Array(size)
  let o = 0
  for (const p of parts) { out.set(p, o); o += p.length }
  return out
}

const jpegOf = (c: HTMLCanvasElement) => new Promise<Uint8Array>((ok, no) => c.toBlob((b) => (b ? void b.arrayBuffer().then((a) => ok(new Uint8Array(a)), no) : no(new Error('No picture'))), 'image/jpeg', 0.9))
export async function pdfFile(doc: Doc, drawn: Drawn[]): Promise<File> {
  const pages = await Promise.all(drawn.map(async ({ page, canvas }) => ({ page, jpeg: await jpegOf(canvas), w: canvas.width, h: canvas.height })))
  return new File([pdf(doc.title, pages) as BlobPart], `${doc.file}.pdf`, { type: 'application/pdf' })
}

/* ------------------------------------------------------------------ out of the browser, only from a tap */
export function save(f: File) {
  const url = URL.createObjectURL(f)
  const a = document.createElement('a')
  a.href = url
  a.download = f.name
  document.body.append(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
}
export function canShare(f?: File): boolean {
  try { return typeof navigator.share === 'function' && (!f || !!navigator.canShare?.({ files: [f] })) } catch { return false }
}
/** True when the phone's sheet was used; false when they closed it. */
export async function share(data: ShareData): Promise<boolean> {
  try { await navigator.share(data); return true } catch { return false }
}
