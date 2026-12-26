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
    const history = [];
    for (let i = 0; i < 6; i++) {
      const style = await page.locator('#mode').innerText();
      const failed = page.locator('tr.problem th');
      const correct = await failed.count() ? await failed.innerText() : '0';
      (seen[style] ??= []).push(correct);
      await page.locator('#resend').selectOption(i === 0 ? correct === '0' ? '1' : '0' : correct);
      history.push([await page.locator('#resend option:checked').innerText(), await page.locator('#resend option[value="' + correct + '"]').innerText()]);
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
      const reply = page.locator(match ? '#yes' : '#no');
      history.push([await reply.innerText(),await reply.innerText()]);
      await reply.click();
    }
    assert.equal(Object.keys(seen).length, 3);
    assert.ok(Object.values(seen).every(v => v.length === 2 && v.filter(x => x === '0').length === 1));
    assert.equal(opened, 2);
    await page.locator('#preferences button').last().click();
    assert.equal(await page.locator('.mistake').count(), 1);
    assert.equal(await page.locator('.receipt').count(), 3);
    const receipt = await page.locator('.receipt').allTextContents();
    assert.equal(await page.inputValue('#round'), '0');
    assert.equal(await page.locator('#round option').count(), 12);
    for (const [i, [given, expected]] of history.entries()) {
      await page.selectOption('#round',String(i));
      assert.ok((await page.innerText('#given')).endsWith(given));
      assert.ok(await page.isHidden('#expected'));
      await page.locator('#sheet summary').press('Enter');
      assert.equal(await page.innerText('#expected'),expected);
    }
    // All six invoices can be checked against the exact same orders in each layout.
    for (let i = 1; i < 12; i += 2) {
      await page.selectOption('#round', String(i));
      const invoice = await page.innerText('#sheet strong');
      await page.selectOption('#view', '2');
      assert.equal(await page.locator('#sheet tbody tr').count(), 1);
      const evidence = await page.locator('#sheet tbody tr').innerText();
      const id = await page.innerText('#sheet tbody th');
      assert.equal(invoice.match(/#(\d+)/)[1], id);
      await page.selectOption('#view', '1');
      assert.ok(!(await page.locator('#sheet tbody th').allTextContents()).includes(id));
      await page.selectOption('#view', '0');
      assert.equal(await page.locator('#sheet tbody tr').count(), 10);
      assert.equal(await page.locator('#sheet tbody tr').nth(Number(id)-1).innerText(), evidence);
      assert.equal(await page.innerText('#sheet strong'), invoice);
    }
    assert.deepEqual(await page.locator('.receipt').allTextContents(), receipt);
    await page.evaluate(() => document.documentElement.style.fontSize = '200%');
    await fits();
    await page.locator('#restart').click();
    assert.equal(await page.locator('.receipt').count(), 0);
    assert.equal(await page.locator('#revisit').count(), 0);
    assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
    assert.deepEqual(unexpected, []);
  });
}
