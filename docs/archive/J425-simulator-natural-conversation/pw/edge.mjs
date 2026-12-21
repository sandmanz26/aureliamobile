import { open, signIn, go, shot } from './lib.mjs'
const w = Number(process.argv[2] || 402), h = w < 1024 ? 874 : 900
const { browser, page } = await open({ w, h, ls: { 'aurelia.demo.flags': JSON.stringify({ annotations: true }) } })
await signIn(page)
await go(page, '/explore')
const fab = page.locator('.u-ask-fab-button')
const pen = page.locator('[aria-label="Review annotations"]')
console.log('pen', await pen.count(), JSON.stringify(await pen.boundingBox().catch(() => null)), 'fab', JSON.stringify(await fab.boundingBox()))
await shot(page, `v15fab-${w}-annotations-on`)
// floating player simulation
await page.evaluate(() => document.documentElement.setAttribute('data-floating-player', '')); await page.waitForTimeout(500)
console.log('with player fab', JSON.stringify(await fab.boundingBox()), 'card', JSON.stringify(await page.locator('[data-floating-card]').boundingBox().catch(() => null)))
await page.evaluate(() => document.documentElement.removeAttribute('data-floating-player')); await page.waitForTimeout(400)
// other field focus
await page.evaluate(() => { const i = document.createElement('input'); i.id = 'probe'; i.style.position = 'fixed'; i.style.top = '100px'; document.body.appendChild(i); i.focus() }); await page.waitForTimeout(400)
console.log('other field focused -> on', await page.locator('[data-ask-fab][data-on]').count())
await page.evaluate(() => { document.getElementById('probe').remove() }); await page.waitForTimeout(400)
console.log('field gone -> on', await page.locator('[data-ask-fab][data-on]').count())
// open, then a dialog appears
await fab.click(); await page.waitForTimeout(300)
await page.evaluate(() => { const d = document.createElement('div'); d.id = 'dlg'; d.setAttribute('role', 'dialog'); document.body.appendChild(d) }); await page.waitForTimeout(400)
console.log('dialog -> on', await page.locator('[data-ask-fab][data-on]').count(), 'open', await page.locator('[data-ask-fab][data-open]').count())
await page.evaluate(() => document.getElementById('dlg').remove()); await page.waitForTimeout(400)
// tab trap
await fab.click(); await page.waitForTimeout(300)
const seq = []
for (let i = 0; i < 4; i++) { await page.keyboard.press('Tab'); seq.push(await page.evaluate(() => document.activeElement?.getAttribute('aria-label') || document.activeElement?.tagName)) }
console.log('tab cycle', seq.join(' > '))
// fromChat data sources
await page.keyboard.press('Escape')
await page.evaluate(() => { history.pushState({ usr: { returnToChat: '/chat' }, key: 'x', idx: 5 }, '', '/wellness'); dispatchEvent(new PopStateEvent('popstate', { state: { usr: { returnToChat: '/chat' }, key: 'x', idx: 5 } })) }); await page.waitForTimeout(1200)
console.log('from chat -> fab', await page.locator('[data-ask-fab]').count(), await page.locator('h1').first().innerText())
await browser.close()
