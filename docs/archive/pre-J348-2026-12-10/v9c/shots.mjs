import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const out = process.argv[2]
const base = 'http://localhost:5601'
const b = await chromium.launch()
for (const [w, h] of [[402, 874], [1280, 900]]) {
  for (const ver of ['8', '9']) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } })
    await ctx.addInitScript((v) => {
      localStorage.setItem('aurelia.site.unlocked', 'v9c-throwaway')
      localStorage.setItem('aurelia.ui.version', v)
      localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal: 'sleep', feelings: [], length: 10, voice: 'female', sounds: ['nature'], doneAt: Date.now() }))
    }, ver)
    const p = await ctx.newPage()
    const errs = []
    p.on('pageerror', (e) => errs.push(String(e)))
    if (ver === '8') {
      await p.goto(base + '/home'); await p.waitForTimeout(2500)
      await p.locator('select').first().selectOption('9'); await p.waitForTimeout(1500)
      await p.screenshot({ path: `${out}/v9c-dialog-${w}-1.png` })
      await p.getByRole('button', { name: 'Next screen' }).click(); await p.waitForTimeout(900)
      await p.screenshot({ path: `${out}/v9c-dialog-${w}-2.png` })
      await p.getByRole('button', { name: 'Next screen' }).click(); await p.waitForTimeout(900)
      await p.screenshot({ path: `${out}/v9c-dialog-${w}-3-progress.png` })
      const m = await p.evaluate(() => ({ ox: document.documentElement.scrollWidth > innerWidth, grouped: document.querySelectorAll('[role=dialog] h3').length, sw: !!document.querySelector('[role=dialog] button')}))
      console.log('dialog', w, JSON.stringify(m), errs)
    } else {
      await p.goto(base + '/login')
      await p.getByText('Continue with Google').click()
      await p.waitForTimeout(1200)
      await p.evaluate(() => { history.pushState({}, '', '/wellness'); dispatchEvent(new PopStateEvent('popstate')) })
      await p.waitForTimeout(3000)
      await p.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' })
      if (w === 402) await p.screenshot({ path: `${out}/v9-progress-capture.png` })
      const shifts = p.getByRole('heading', { name: 'Your shifts' })
      await shifts.evaluate((el) => el.scrollIntoView({ block: 'start' })); await p.evaluate(() => window.scrollBy(0, -110)); await p.waitForTimeout(400)
      await p.screenshot({ path: `${out}/v9c-shifts-${w}.png` })
      const bars = p.locator('ol[aria-label=Chapters] button')
      await bars.first().scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, 120)); await p.waitForTimeout(400)
      await p.screenshot({ path: `${out}/v9c-chart-${w}.png` })
      const n = await bars.count()
      const m = await p.evaluate(() => ({ ox: document.documentElement.scrollWidth > innerWidth, sw: document.documentElement.scrollWidth }))
      console.log('progress', w, n, JSON.stringify(m), errs)
      // Tap the "now" bar, then a forecast bar
      const nowBar = p.locator('ol[aria-label=Chapters] button[aria-label*="now"]')
      await nowBar.click(); await p.waitForTimeout(500)
      await p.screenshot({ path: `${out}/v9c-detail-now-${w}.png` })
      const focus = await p.evaluate(() => document.activeElement?.getAttribute('aria-label'))
      await p.keyboard.press('Escape'); await p.waitForTimeout(300)
      const back = await p.evaluate(() => document.activeElement?.getAttribute('aria-label'))
      await bars.nth(n - 2).click(); await p.waitForTimeout(500)
      await p.screenshot({ path: `${out}/v9c-detail-forecast-${w}.png` })
      console.log('focus', focus, '| after esc', back)
      // tap a second tile
      await p.keyboard.press('Escape'); await p.waitForTimeout(300)
      await p.locator('ul.grid button[aria-pressed]').nth(1).click(); await p.waitForTimeout(400)
      await p.screenshot({ path: `${out}/v9c-shift2-${w}.png`, fullPage: false })
    }
    await ctx.close()
  }
}
await b.close()
