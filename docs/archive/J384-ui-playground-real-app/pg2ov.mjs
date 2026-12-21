import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const S='/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const b = await chromium.launch()
const p = await b.newPage({ viewport:{width:1280,height:1000} })
p.on('pageerror', e => console.log('ERR', e.message))
await p.addInitScript(() => {
  if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s','1'); localStorage.setItem('aup.draft3', JSON.stringify({ui:14, ov:{}, route:'/wellness'})) }
  window.__published = []
  const sample = async () => ''
  sample.json = async (prompt) => { window.__prompt = prompt; return { overrides: { sections: { progress: { order: ['progress.v14.story','progress.v14.ask','progress.v14.next','progress.v14.rows'] } }, copy: { 'progress.v14.sentence': 'Your sleep is settling.', 'bogus.key': 'x' } }, explanation: 'Moved the ask above tonight and shortened the sentence.', devRequest: 'A weekly summary card on Progress.' } }
  const artifact = { publish: async (x) => { window.__published.push(x); return { version: 'v2' } } }
  window.claude = { use: async (n) => n === 'sample' ? sample : n === 'artifact' ? artifact : null }
})
await p.goto('http://localhost:4892/index.html'); await p.waitForTimeout(3500)
const f = () => p.frame({ name: 'main' })
// 1) accent, hide a section, edit a headline
await p.getByRole('tab', { name: 'Look' }).click(); await p.selectOption('#lk-accent', 'rose'); await p.waitForTimeout(800)
await p.getByRole('tab', { name: 'This screen' }).click()
await p.getByRole('button', { name: /Hide V14 · rows/i }).click(); await p.waitForTimeout(500)
await p.fill('#cp-progress-v14-sentence', 'A calmer month.'); await p.press('#cp-progress-v14-sentence', 'Tab'); await p.waitForTimeout(800)
const st = await f().evaluate(() => ({ h2: document.querySelector('[data-pg="progress.v14.sentence"]').textContent, rows: getComputedStyle(document.querySelector('[data-pg-section="progress.v14.rows"]')).display, playBg: getComputedStyle(document.querySelector('[data-v14-next] span[aria-hidden] span')).backgroundImage }))
console.log('after controls', JSON.stringify(st))
await p.locator('#mainPhone').screenshot({ path: `${S}/pg2-override-v14-progress.png` })
// 2) Ask Claude (mocked answer), validated and applied
await p.getByRole('tab', { name: 'Ask Claude' }).click(); await p.fill('#askIn', 'Put the ask bar above tonight and make the sentence shorter'); await p.click('#askBtn'); await p.waitForTimeout(1200)
const order = await f().evaluate(() => ['story','next','ask','rows'].map(k => k + ':' + (document.querySelector(`[data-pg-section="progress.v14.${k}"]`).style.order || '-')))
console.log('after ask', order.join(' '), 'prompt has keys', (await p.evaluate(() => window.__prompt.includes('progress.v14.sentence'))))
console.log('chat', await p.locator('#chatLog').innerText())
await p.locator('#mainPhone').screenshot({ path: `${S}/pg2-ask-v14-progress.png` })
await p.screenshot({ path: `${S}/pg2-shell-ask.png` })
// undo the Ask change in one tap
await p.getByRole('button', { name: 'Undo this change' }).click(); await p.waitForTimeout(800)
console.log('after undo', await f().evaluate(() => document.querySelector('[data-pg="progress.v14.sentence"]').textContent))
// 3) save a version, then compare it with v14 as staging
await p.getByRole('tab', { name: 'Versions' }).click(); await p.fill('#vName', 'Rose Progress'); await p.click('#saveBtn'); await p.waitForTimeout(500)
const pub = await p.evaluate(() => window.__published)
console.log('published', JSON.stringify(pub).slice(0, 300))
console.log('status', await p.locator('#saveStatus').innerText())
await p.selectOption('#cmpA', 'p14'); const opts = await p.locator('#cmpB option').allTextContents(); console.log('cmp options', opts.join(' | '))
await p.selectOption('#cmpB', { label: 'Rose Progress' }); await p.click('#cmpGo'); await p.waitForTimeout(4000)
await p.locator('#cmpOut').scrollIntoViewIfNeeded(); await p.locator('#cmpOut').screenshot({ path: `${S}/pg2-compare-v14-progress.png` })
await p.setViewportSize({ width: 402, height: 874 }); await p.goto('http://localhost:4892/index.html'); await p.waitForTimeout(3000)
await p.screenshot({ path: `${S}/pg2-shell-402.png` }); console.log('hscroll402', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth))
await b.close()
