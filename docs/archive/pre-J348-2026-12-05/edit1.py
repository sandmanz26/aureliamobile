p = '/home/user/aureliamobile/.claude/worktrees/agent-aaab6a572fd4a5b70/src/admin/pages/brain/AkpExplorerPage.tsx'
s = open(p).read()
s = s.replace("""            <span className="font-semibold text-adm-muted">· Colour = media, below</span>\n""", "")
open(p, 'w').write(s)
p = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/pw.mjs'
s = open(p).read()
a0 = s.index("      const svg = await page.$('[data-graph-svg]')")
a1 = s.index("      console.log(tag, 'linked:'")
s = s[:a0] + """      const svg = await page.$('[data-graph-svg]')
      const box = await svg.boundingBox()
      const nodes = await page.$$('[data-graph-svg] [data-node-id]')
      const vis = []
      for (const n of nodes) { const bb = await n.boundingBox(); if (bb && bb.y > box.y + 10 && bb.y < box.y + box.height - 120 && bb.x > box.x + 10 && bb.x < box.x + box.width - 200) vis.push(bb) }
      const a = vis[vis.length - 1]
      const b = vis[vis.length - 2]
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
      await page.mouse.down()
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 })
      await page.mouse.up()
      await page.waitForTimeout(300)
      for (let i = 0; i < 3; i++) {
        await page.mouse.move(box.x + 20, box.y + 20)
        await page.mouse.down()
        await page.mouse.move(box.x + 120, box.y + 80, { steps: 4 })
        await page.mouse.up()
      }
""" + s[a1:]
open(p, 'w').write(s)
