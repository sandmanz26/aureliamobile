const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const dir = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/v15-asks/';
  const b64 = fs.readFileSync(dir + 'after-v15-player-375.png').toString('base64');
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 750, height: 1624 } });
  await p.setContent(`<body style="margin:0"><div style="position:relative;width:750px"><img src="data:image/png;base64,${b64}" style="display:block;width:750px"><div style="position:absolute;left:22px;top:1135px;width:708px;height:120px;border:6px solid #e62828;border-radius:24px;box-sizing:border-box"></div><div style="position:absolute;right:30px;top:1092px;background:#e62828;color:#fff;font:600 26px sans-serif;padding:6px 14px;border-radius:12px">Scrubber</div></div></body>`);
  await p.screenshot({ path: dir + 'scrubber-crop.png', clip: { x: 0, y: 880, width: 750, height: 540 } });
  await br.close();
})();
