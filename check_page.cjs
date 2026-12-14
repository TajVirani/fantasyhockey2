// Load the site from a local server and print what a reader sees first, plus any page errors.
// Usage: (cd docs && python3 -m http.server 8791 &) ; node check_page.cjs [port]
// Port 8765 is often taken by another local project, so the default is 8791.
const {chromium} = require('/home/pcpmi/Projects/Traxalytics/node_modules/playwright');

(async () => {
  const port = process.argv[2] || '8791';
  const browser = await chromium.launch();
  const errors = [];
  for (const [width, height, name] of [[1400, 900, 'desktop'], [390, 844, 'phone']]) {
    const page = await browser.newPage({viewport: {width, height}});
    page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`));
    page.on('pageerror', (e) => errors.push(`${name}: ${e}`));
    await page.goto(`http://localhost:${port}/`);
    await page.waitForTimeout(2000);
    if (name === 'desktop') {
      console.log((await page.locator('header').first().innerText()).replace(/\s+/g, ' '));
      console.log('top spenders:', (await page.locator('[data-draw="top-list"]').innerText()).replace(/\n/g, ' | '));
      console.log('last exit:', (await page.locator('.wb-exit').last().innerText()).replace(/\n/g, ' / '));
      for (const tab of ['money-left', 'turnover', 'spending']) await page.click(`#tab-${tab}`);
    }
    console.log(name, 'page width', await page.evaluate(() => document.documentElement.scrollWidth), 'of', width);
  }
  console.log('errors:', errors.length ? errors : 'none');
  await browser.close();
})();
