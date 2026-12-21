const { chromium } = require('playwright');
(async () => {
  const dir = __dirname;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1123, height: 794 } });
  await p.goto('file://' + dir + '/report.html');
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.querySelectorAll('section.page .foot span:last-child').forEach((s, i) => { s.textContent = String(i + 1) }));
  await p.pdf({ path: dir + '/aurelia-simulation-iterations-1-8-interim.pdf', width: '297mm', height: '210mm', printBackground: true });
  const pages = await p.$$('section.page');
  for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: `${dir}/p${i + 1}.png` });
  console.log('pages', pages.length, 'font', await p.evaluate(() => document.fonts.check('16px Mulish')));
  await b.close();
})();
