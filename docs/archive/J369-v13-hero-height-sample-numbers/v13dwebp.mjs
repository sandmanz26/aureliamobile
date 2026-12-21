import fs from 'node:fs'
const { chromium } = await import('/opt/node-tools/node_modules/playwright/index.mjs')
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const D = '/home/user/aureliamobile/.claude/worktrees/agent-aba696e05e1128391/public/versions/v13'
const jobs = [['v13d-home-signedin-short-402','home-hero'],['v13d-home-bottom-sample','home-numbers'],['v13d-progress-overview','progress-overview-calm']]
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }); const p = await b.newPage()
for (const [src, dst] of jobs) {
  const data = 'data:image/png;base64,' + fs.readFileSync(`${S}/${src}.png`).toString('base64')
  const out = await p.evaluate(async (data) => {
    const img = new Image(); img.src = data; await img.decode()
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height
    c.getContext('2d').drawImage(img, 0, 0)
    for (let q = 0.8; q >= 0.3; q -= 0.1) { const u = c.toDataURL('image/webp', q); if (u.length * 0.75 <= 140 * 1024) return u }
    return c.toDataURL('image/webp', 0.3)
  }, data)
  fs.writeFileSync(`${D}/${dst}.webp`, Buffer.from(out.split(',')[1], 'base64'))
  console.log(dst, Math.round(fs.statSync(`${D}/${dst}.webp`).size / 1024), 'KB')
}
await b.close()
