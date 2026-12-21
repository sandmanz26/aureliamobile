import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const S = process.argv[2]
const b = await chromium.launch()
for (const w of [1280, 402]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } })
  const errs=[]; p.on('pageerror', e=>errs.push(e.message))
  await p.goto('http://localhost:5173/__demo'); await p.evaluate(async()=>{ const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock() })
  const out = { w }
  for (const q of ['', '?family=brand#akp-all']) {
    await p.goto('http://localhost:5173/admin/akps'+q); await p.waitForSelector('[data-graph-view]',{state:'attached',timeout:20000})
    out['cur'+(q?'Brand':'Akps')] = await p.$$eval('a[aria-current="page"]', as=>as.map(a=>a.textContent.trim()))
    // burst pan (the crash repro)
    await p.evaluate(() => { const svg = document.querySelector('[data-graph-view]').closest('svg'); const r = svg.getBoundingClientRect()
      const ev = (t,x,y)=>svg.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:1,clientX:r.x+x,clientY:r.y+y,isPrimary:true}))
      for (let i=0;i<10;i++){ ev('pointerdown',10,10); ev('pointermove',30,20); ev('pointerup',30,20) } })
  }
  const dim = p.locator('select:has(option[value="chapter-1"])').first(), _x = 0; const foc = p.locator('label:has(select:has(option[value="chapter-1"])) ~ label select, label:has(select:has(option[value="chapter-1"])) + label select').first()
  out.defaultDim = await dim.inputValue(); out.defaultFocus = await foc.inputValue()
  out.dims = await dim.locator('option').allTextContents()
  await dim.selectOption('relational'); out.afterRel = await foc.inputValue(); out.relCount = await foc.locator('option').count()
  await foc.selectOption({ index: 3 }); out.pick = await foc.inputValue()
  await dim.selectOption('chapter-1'); out.chapter = await foc.inputValue()
  await dim.selectOption('emotional'); out.emo = await foc.inputValue()
  out.overflow = await p.evaluate(()=>document.documentElement.scrollWidth - innerWidth)
  out.boom = await p.getByText('Something went wrong').count(); out.errs = errs
  await foc.scrollIntoViewIfNeeded(); await p.screenshot({ path: `${S}/akps-${w}.png` })
  console.log(JSON.stringify(out))
}
await b.close()
