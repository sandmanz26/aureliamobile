import fs from 'node:fs'
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const D = '/home/user/aureliamobile/.claude/worktrees/agent-a71e6ea8bca9ea4a2/public/versions/v10'
fs.mkdirSync(D, { recursive: true })
const after = ['onboarding', 'wait', 'help', 'create', 'chat', 'player', 'settings', 'session', 'progress', 'me']
const before = ['onboarding', 'create', 'chat', 'player', 'settings', 'session', 'progress', 'me']
const jobs = [...after.map((k) => [`${S}/v10-${k}.png`, `${D}/${k}.webp`]), ...before.map((k) => [`${S}/v9-before-${k}.png`, `${D}/before-${k}.webp`])]
const b = await chromium.launch()
const p = await b.newPage()
for (const [src, dst] of jobs) {
  const data = 'data:image/png;base64,' + fs.readFileSync(src).toString('base64')
  const out = await p.evaluate(async (data) => {
    const img = new Image()
    img.src = data
    await img.decode()
    const c = document.createElement('canvas')
    c.width = img.width
    c.height = img.height
    c.getContext('2d').drawImage(img, 0, 0)
    for (let q = 0.8; q >= 0.3; q -= 0.1) {
      const u = c.toDataURL('image/webp', q)
      if (u.length * 0.75 <= 140 * 1024) return u
    }
    return c.toDataURL('image/webp', 0.3)
  }, data)
  fs.writeFileSync(dst, Buffer.from(out.split(',')[1], 'base64'))
  console.log(dst.split('/').pop(), Math.round(fs.statSync(dst).size / 1024), 'KB')
}
await b.close()
