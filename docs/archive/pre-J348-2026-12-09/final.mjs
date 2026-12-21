import { writeFileSync } from 'node:fs'
import { open, signIn, SHOTS, hscroll } from './lib.mjs'
const still = '*,*::before,*::after{animation:none!important;transition:none!important}'
const PUB = '/home/user/aureliamobile/.claude/worktrees/agent-aed758c507cf13207/public/admin/versions/v9'
async function webp(page, path) {
  const png = (await page.screenshot()).toString('base64')
  const data = await page.evaluate(async (b64) => {
    const img = new Image()
    img.src = 'data:image/png;base64,' + b64
    await img.decode()
    const c = document.createElement('canvas')
    c.width = img.width
    c.height = img.height
    c.getContext('2d').drawImage(img, 0, 0)
    return c.toDataURL('image/webp', 0.8).split(',')[1]
  }, png)
  writeFileSync(path, Buffer.from(data, 'base64'))
}
const { browser, page } = await open(9, 402)
await signIn(page)
await page.waitForTimeout(1500)
await page.addStyleTag({ content: still })
console.log('home hscroll', await hscroll(page))
await page.screenshot({ path: `${SHOTS}/v9b-home-402.png`, fullPage: true })
await webp(page, `${PUB}/after-home.webp`)
await page.evaluate(() => { history.pushState({}, '', '/wellness'); dispatchEvent(new PopStateEvent('popstate')) })
await page.waitForTimeout(2500)
await page.addStyleTag({ content: still })
console.log('progress hscroll', await hscroll(page))
await page.screenshot({ path: `${SHOTS}/v9b-progress-402.png`, fullPage: true })
await page.evaluate(() => window.scrollTo(0, 420))
await page.waitForTimeout(300)
await webp(page, `${PUB}/after-progress.webp`)
await browser.close()
const d = await open(9, 1280)
await signIn(d.page)
await d.page.evaluate(() => { history.pushState({}, '', '/wellness'); dispatchEvent(new PopStateEvent('popstate')) })
await d.page.waitForTimeout(2500)
await d.page.addStyleTag({ content: still })
console.log('desktop progress hscroll', await hscroll(d.page))
await d.page.screenshot({ path: `${SHOTS}/v9b-progress-1280.png`, fullPage: true })
await d.browser.close()
