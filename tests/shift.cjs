// Run from the repository root with Node and Playwright Chromium.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

for (const lang of ['ja', 'en']) {
  test(lang + ' • use only visible evidence, then check a wrong answer and a reset', async t => {
    const browser = await chromium.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: {width: 320, height: 700}, offline: true });
    const unexpected = [];
    page.on('request', r => { if (!r.url().startsWith('file:')) unexpected.push(r.url()); });
    page.on('pageerror', e => unexpected.push(e.message));
    page.setDefaultTimeout(3000);
    await page.goto(pathToFileURL('experiments/second-shift.html').href + '#' + lang);
    const fits = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await fits();
    await page.locator('#preferences button').nth(0).press('Enter');
    await page.locator('#start').click();
    const seen = {};
    let opened = 0;
    for (let i = 0; i < 6; i++) {
      const style = await page.locator('#mode').innerText();
      const failed = page.locator('tr.problem th');
      const correct = await failed.count() ? await failed.innerText() : '0';
      (seen[style] ??= []).push(correct);
      await page.locator('#resend').selectOption(i === 0 ? correct === '0' ? '1' : '0' : correct);
      await page.locator('#submit').click();
      const which = await page.locator('#which').innerText();
      const name = await page.locator('#name').innerText();
      const row = page.locator('tbody tr').filter({has: page.getByRole('rowheader', { name: which, exact: true })});
      if (!await row.count()) {
        await page.locator('#restore').press('Enter');
        opened++;
      }
      const match = (await row.locator('td').first().innerText()) === name;
      await fits();
      await page.locator(match ? '#yes' : '#no').click();
    }
    assert.equal(Object.keys(seen).length, 3);
    assert.ok(Object.values(seen).every(v => v.length === 2 && v.filter(x => x === '0').length === 1));
    assert.equal(opened, 2);
    await page.locator('#preferences button').last().click();
    assert.equal(await page.locator('.mistake').count(), 1);
    assert.equal(await page.locator('.receipt').count(), 3);
    await page.evaluate(() => document.documentElement.style.fontSize = '200%');
    await fits();
    await page.locator('#restart').click();
    assert.equal(await page.locator('.receipt').count(), 0);
    assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
    assert.deepEqual(unexpected, []);
  });
}
