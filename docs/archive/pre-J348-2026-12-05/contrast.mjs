import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const b = await chromium.launch()
for (const scheme of ['light', 'dark']) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: scheme })
  const p = await ctx.newPage()
  await p.goto('http://localhost:5281/__demo')
  await p.waitForTimeout(1200)
  await p.evaluate(async () => { const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock() })
  await p.goto('http://localhost:5281/admin/akp-insights')
  await p.waitForSelector('[data-insight-outcome]')
  await p.waitForTimeout(800)
  const bad = await p.evaluate(() => {
    const parse = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = s; const d = c.fillStyle; return d.startsWith('#') ? [parseInt(d.slice(1,3),16), parseInt(d.slice(3,5),16), parseInt(d.slice(5,7),16), 1] : [0,0,0,0] } const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v[3] ?? 1] }
    const toRgb = (s) => { const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.fillStyle = s; x.fillRect(0,0,1,1); const d = x.getImageData(0,0,1,1).data; return [d[0], d[1], d[2], d[3] / 255] }
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
    const out = []
    const root = document.querySelector('[data-insight-outcome]').parentElement
    for (const el of root.querySelectorAll('*')) {
      if (el.closest('svg')) continue
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
      if (!own) continue
      const cs = getComputedStyle(el)
      if (el.closest('button:disabled')) continue
      const fg = toRgb(cs.color)
      let bg = [255, 255, 255]; const layers = []
      for (let a = el; a; a = a.parentElement) { const c = toRgb(getComputedStyle(a).backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] === 1) break }
      bg = layers.length && layers[layers.length - 1][3] === 1 ? layers.pop().slice(0, 3) : [255, 255, 255]
      for (const c of layers.reverse()) bg = bg.map((v, i) => v * (1 - c[3]) + c[i] * c[3])
      const f = fg.slice(0, 3).map((v, i) => v * fg[3] + bg[i] * (1 - fg[3]))
      const [l1, l2] = [lum(f), lum(bg)].sort((x, y) => y - x)
      const ratio = (l1 + 0.05) / (l2 + 0.05)
      const size = parseFloat(cs.fontSize); const bold = Number(cs.fontWeight) >= 700
      const need = size >= 24 || (size >= 18.66 && bold) ? 3 : 4.5
      if (ratio < need) out.push(`${ratio.toFixed(2)} ${el.textContent.trim().slice(0, 40)}`)
    }
    return out
  })
  console.log(scheme, bad.length, bad.slice(0, 20))
  await ctx.close()
}
await b.close()
