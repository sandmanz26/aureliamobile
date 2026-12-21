import { open, signIn, go, shot } from './lib.mjs'
const W = Number(process.argv[2] ?? 402)
const tag = W === 402 ? '' : '-' + W
const { browser, page } = await open(15, W, { 'aurelia.insights.sid': '' })
await signIn(page)
await go(page, '/home?journey=new'); await shot(page, 'v15-01-create-kickstart' + tag)
await page.locator('[data-v15-coach-action]').first().click(); await page.waitForTimeout(1000)
await shot(page, 'v15-02-kick-goal' + tag)
await page.locator('[data-v15-kick-goal="sleep"]').click(); await page.waitForTimeout(500)
await shot(page, 'v15-03-kick-time' + tag)
await page.locator('[data-v15-kick-minutes="10"]').click(); await page.waitForTimeout(500)
await shot(page, 'v15-04-kick-plan' + tag)
await page.locator('[data-v15-begin]').click(); await page.waitForTimeout(1800)
console.log('after begin', page.url())
await shot(page, 'v15-05-chapter1-player' + tag)
for (const s of ['first', 'tonight', 'streak', 'missed', 'stall', 'easier', 'halfway']) {
  await go(page, `/home?journey=${s}`); await page.waitForTimeout(600)
  await shot(page, `v15-create-${s}` + tag)
  const close = page.locator('[data-v15-moment] button', { hasText: 'Keep going' })
  if (await close.count()) { await close.click(); await page.waitForTimeout(400); await shot(page, `v15-create-${s}-after` + tag) }
  await go(page, `/wellness?journey=${s}`); await page.waitForTimeout(700)
  await shot(page, `v15-progress-${s}` + tag)
}
await go(page, '/home?journey=missed'); await go(page, '/chat?from=coach'); await page.waitForTimeout(800); await shot(page, 'v15-chat-opener-missed' + tag)
await go(page, '/home?journey=tonight'); await go(page, '/chat'); await page.waitForTimeout(800); await shot(page, 'v15-chat-opener-tonight' + tag)
const local = await page.evaluate(() => (JSON.parse(localStorage.getItem('aurelia.insights.clicks') || '[]')).filter(e => e.type === 'event').map(e => e.ev))
console.log(local.length, local.slice(0, 40).join('\n'))
await browser.close()
