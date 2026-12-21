import { resolve } from 'node:path'
const root = process.argv[2]
const { createServer } = await import(resolve(root, 'node_modules/vite/dist/node/index.js'))
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const LOCK = (await server.ssrLoadModule('/src/demo/siteLock.ts')).SITE_PASSWORD
await server.close()
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const p = await b.newPage({ viewport: { width: 402, height: 874 } })
await p.addInitScript((l) => { localStorage.setItem('aurelia.site.unlocked', l); localStorage.setItem('aurelia.ui.version', '15'); localStorage.setItem('aurelia.onboarding', JSON.stringify({ done: true })) }, LOCK)
await p.goto('http://localhost:5191/login'); await p.waitForTimeout(6000)
await p.getByRole('button', { name: 'Continue with Google' }).click(); await p.waitForTimeout(3000)
console.log('after', p.url())
await p.evaluate(() => { history.pushState({ usr: null, key: 'sim1', idx: 1 }, '', '/chat'); dispatchEvent(new PopStateEvent('popstate', { state: history.state })) })
await p.waitForTimeout(5000)
console.log('now', p.url(), await p.locator('header').count())
await p.screenshot({ path: 'sim-ui/probe-chat.png' })
await b.close()
