const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => {
  const S = process.argv[2];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.addInitScript(() => localStorage.setItem('aurelia.site.unlocked', 'tmpshot'));
  for (const [path, name] of [['/admin/source-impact', 'list'], ['/admin/source-impact/apple-health', 'apple-health'], ['/admin/source-impact/todoist', 'todoist']]) {
    await p.goto('http://localhost:5191' + path); await p.waitForTimeout(3500);
    await p.screenshot({ path: `${S}/source-impact-${name}.png`, fullPage: true });
  }
  await b.close();
})();
