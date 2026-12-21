const { chromium } = require('/opt/node-tools/node_modules/playwright')
const fs = require('fs')
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots/'
const OUT = '/home/user/aureliamobile/.claude/worktrees/agent-a04df2bff8cef6612/public/versions/v14/'
;(async () => {
  const b = await chromium.launch()
  const p = await b.newPage()
  for (const [src, key] of [['proto-intro', 'journey-intro'], ['proto-chapter1-choice', 'journey-choice'], ['proto-milestone-first-calm', 'journey-milestone'], ['proto-coach-card', 'journey-coach']]) {
    const data = 'data:image/png;base64,' + fs.readFileSync(S + src + '.png').toString('base64')
    const out = await p.evaluate(async (d) => {
      const img = new Image(); img.src = d; await img.decode()
      const c = document.createElement('canvas'); c.width = 402; c.height = 874
      const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, 402, 874)
      return c.toDataURL('image/webp', 0.8)
    }, data)
    const buf = Buffer.from(out.split(',')[1], 'base64')
    fs.writeFileSync(OUT + key + '.webp', buf)
    console.log(key, Math.round(buf.length / 1024), 'KB')
  }
  await b.close()
})()
