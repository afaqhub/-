/* اختبار «أرنوب والأرقام»: الأرقام كلها في المراحل الأربع بسحب مؤشر حقيقي.
   التشغيل: node tests/arnoob.js   (SHOTS=مجلد لحفظ اللقطات) */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), OUT = process.env.SHOTS;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : fail++; if (!c) console.log('  ✘ ' + m); };
(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  await new Promise((r) => srv.on('listening', r));
  const browser = await chromium.launch(), base = `http://127.0.0.1:${srv.address().port}/index.html?ts=7`;
  const VPS = { phone: [390, 844], ipad: [1180, 820], phoneL: [844, 390], ipadP: [820, 1180] };
  const LISTS = { d: [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 5, 0]], big: [[10, 25, 38], [47, 69, 91]] };
  for (const vn of (process.env.VP ? process.env.VP.split(',') : Object.keys(VPS))) {
    const [w, hh] = VPS[vn];
    const ctx = await browser.newContext({ viewport: { width: w, height: hh }, hasTouch: true, serviceWorkers: 'block' });
    await ctx.addInitScript(() => { if (!localStorage.getItem('bustan.progress')) localStorage.setItem('bustan.progress', JSON.stringify({ schemaVersion: 3, welcomed: true, games: {}, settings: { soundOn: true }, demoSeen: { arnoob: true } })); });
    const page = await ctx.newPage(), errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push(m.text()); });
    const shot = (n) => OUT && page.screenshot({ path: path.join(OUT, `ab-${vn}-${n}.png`) });
    await page.goto(base); await page.waitForSelector('.tab-btn'); await page.waitForTimeout(700);
    const line = async (i, rev, jit, from = 0, to = 1) => { // نقاط المسار على الشاشة
      const pts = await page.evaluate((i) => { const W = Bustan.games.arnoob._writers()[i]; return W._pts.map((_, k) => W.screen(k)); }, i);
      let p = pts.slice(Math.floor(from * (pts.length - 1)), Math.ceil(to * (pts.length - 1)) + 1).filter((_, k, a) => k % 4 === 0 || k === a.length - 1); if (rev) p = p.reverse();
      await page.mouse.move(p[0].x, p[0].y); await page.mouse.down(); for (const q of p) await page.mouse.move(q.x + (Math.random() - .5) * jit, q.y + (Math.random() - .5) * jit); await page.mouse.up();
    };
    const S = (i) => page.evaluate((i) => { const x = Bustan.games.arnoob._writers()[i]; return { done: x.done, prog: x._tr.prog(), n: x._pts.length, d: x.digit, st: x.stats }; }, i);
    for (const mode of (process.env.MODE || 'trace,solo,count,big').split(',')) for (const [li, list] of LISTS[mode === 'big' ? 'big' : 'd'].entries()) {
      await page.evaluate(([m, l]) => { Bustan.__force = { arnoob: m, arnoobList: l }; Bustan.session.start('arnoob', { x: 100, y: 100 }); }, [mode, list]);
      await page.waitForSelector('.is-pick .card'); const go = page.locator('.guide-go');
      await page.waitForTimeout(250); if (await go.count()) await go.click(); if (!li) { await page.waitForTimeout(300); await shot('0pick'); }
      await page.click('.card.m-' + mode);
      if (!li) { // الرجوع إلى قائمة المراحل ثم الدخول ثانية
        await page.click('.ab-btn.menu'); await page.waitForFunction(() => !document.querySelector('.is-write')); await page.waitForSelector('.is-pick .card'); await page.waitForTimeout(500); ok(await page.locator('.bulb.lit').count() === 0, vn + ' ' + mode + ': زر المراحل يعيد إلى القائمة'); await page.click('.card.m-' + mode);
      }
      for (const [k, num] of list.entries()) {

        const tag = `${vn} ${mode} ${num}`;
        await page.waitForFunction((k) => document.querySelectorAll('.bulb.lit').length === k && document.querySelector('.is-write:not(.yay)') && Bustan.games.arnoob._writers()?.some((w) => !w.done), k);
        await page.waitForFunction((n) => document.querySelector('.ab-num')?.dataset.n === n && document.querySelectorAll('.ab-num svg').length === n.length, String(num), { timeout: 9000 }).catch(() => ok(false, tag + ': الرقم المطلوب ظاهر أعلى اللوحة'));
        await page.waitForTimeout(150); if (li + k < 3 || mode === 'trace') await shot(`${mode}-${num}-a`);
        const order = mode === 'big' ? (k % 2 ? [1, 0] : [0, 1]) : [0]; // العشرات أولاً مرة والآحاد مرة
        for (const i of order) {
          const s0 = await S(i);
          if (s0.d === 0) { await page.evaluate(() => 0); const c = await page.evaluate((i) => Bustan.games.arnoob._writers()[i].screen(0), i); await page.mouse.click(c.x, c.y); }
          else {
            await line(i, true, 0); let s = await S(i);
            ok(!s.done && s.prog < s.n * .35, `${tag}/${s.d}: الاتجاه المعاكس لا يُقبل (${s.prog}/${s.n})`);
            await page.waitForTimeout(90);
            const at = s.prog / (s.n - 1); await line(i, false, 6, at, .6); s = await S(i); // نصف الرقم ثم رفع الإصبع
            ok(!s.done && s.prog > s.n * .45, `${tag}/${s.d}: نصف الرقم (${s.prog}/${s.n})`); const half = s.prog;
            if (k === 0) await shot(`${mode}-${num}-b`);
            await page.waitForTimeout(60); s = await S(i); ok(s.prog === half, `${tag}: لا يضيع ما أُنجز`);
            await line(i, false, 6, half / (s.n - 1), 1);
          }
          ok((await S(i)).done, `${tag}: اكتمل الرقم ${(await S(i)).d}`);
        }
        if (k === 0) { await page.waitForTimeout(350); await shot(`${mode}-${num}-c`); }
      }
      await page.waitForSelector('.is-build', { timeout: 15000 }); await page.waitForTimeout(150);
      if (await page.locator('.ab-btn.new').isVisible()) { await page.click('.ab-btn.new'); ok(await page.evaluate(() => { const D = Bustan.arnoob.data(); return !D.houses[D.cur].length && D.houses.length > 1; }), 'بيت جديد'); }
      const before = await page.evaluate(() => ({ b: Bustan.arnoob.data().bank.length, h: Bustan.arnoob.data().houses[Bustan.arnoob.data().cur].length }));
      const lot = await page.locator('.ab-lot').boundingBox(), cs = lot.width / 7;
      for (let n = 0; n < 5; n++) { // قطع من الصينية إلى خانات متجاورة
        const c = await page.evaluate(() => { const t = document.querySelector('.ab-tray').getBoundingClientRect(); const e = [...document.querySelectorAll('.ab-chip')].map((x) => x.getBoundingClientRect()).find((r) => r.left >= t.left - 2 && r.right <= t.right + 2 && r.top >= t.top - 2 && r.bottom <= t.bottom + 2); return e && { x: e.x + e.width / 2, y: e.y + e.height / 2 }; }); if (!c) break;
        const free = await page.evaluate(() => { const D = Bustan.arnoob.data(), H = D.houses[D.cur]; for (let y = 5; y >= 0; y--) for (let x = 0; x < 7; x++) if (!H.some((p) => p.x === x && p.y === y)) return [x, y]; });
        const T = { x: lot.x + (free[0] + .5) * cs, y: lot.y + (free[1] + .5) * cs }, land = w > hh;
        await page.mouse.move(c.x, c.y); await page.mouse.down(); await page.mouse.move(c.x + (land && hh < 640 ? 14 * Math.sign(T.x - c.x) : 0), c.y + (land && hh < 640 ? 0 : -14)); await page.mouse.move(T.x, T.y, { steps: 6 }); await page.mouse.up();
      }
      const D1 = await page.evaluate(() => { const D = Bustan.arnoob.data(); return { b: D.bank.length, h: D.houses[D.cur].length, raw: localStorage.getItem('bustan.arnoob') }; });
      ok(before.b >= 9 && D1.h === before.h + 5 && D1.b === before.b - 5, `${vn} ${mode}: خمس قطع رُكّبت ${JSON.stringify([before, D1.b, D1.h])}`);
      ok(JSON.parse(D1.raw).bank.length === D1.b, 'البناء محفوظ');
      await page.click('.ab-btn.undo'); ok((await page.evaluate(() => { const D = Bustan.arnoob.data(); return D.houses[D.cur].length; })) === D1.h - 1, 'تراجع');
      await page.locator('.ab-tile').first().click(); await shot(`build-${mode}${li}`);
      await page.click('.ab-btn.ok'); await page.waitForSelector('.end-again', { timeout: 15000 }); await page.waitForTimeout(700); if (li === 0 && mode === 'trace') await shot('end');
      if (li === 0) { await page.click('.end-again'); await page.waitForSelector('.end-screen', { state: 'detached' }); await page.waitForSelector('.is-pick .card'); ok(true, ''); await page.waitForTimeout(600); await page.click('.home-btn'); } else await page.click('.end-home');
      await page.waitForSelector('.tab-btn'); await page.waitForTimeout(150);
    }

    // تحديث الصفحة: البناء باقٍ، وركن الوالدين يعرض الأرقام ويمسحها، والنسخ الاحتياطي يشملها
    const n0 = await page.evaluate(() => JSON.stringify(Bustan.arnoob.data())); await page.reload(); await page.waitForSelector('.tab-btn');
    ok(n0 === await page.evaluate(() => JSON.stringify(Bustan.arnoob.data())), 'التقدم باقٍ بعد إعادة الفتح');
    const bk = await page.evaluate(() => { const s = Bustan.storage.exportJSON(), a = JSON.stringify(Bustan.arnoob.data()); Bustan.arnoob.clear(); return Bustan.storage.importJSON(s) && a === JSON.stringify(Bustan.arnoob.data()) && !Bustan.storage.data().arnoob; }); ok(bk, 'النسخ الاحتياطي');
    await page.evaluate(() => (Bustan.parent.open || Bustan.parent)()); const sec = page.locator('[data-sec=arnoob]'); await sec.scrollIntoViewIfNeeded(); await page.waitForTimeout(400); await shot('parent');
    ok((await sec.locator('.p-row').count()) === 10, 'عشرة أرقام في ركن الوالدين');
    await page.click('[data-act=clear-arnoob]'); await page.click('[data-act=clear-arnoob]'); ok((await page.evaluate(() => localStorage.getItem('bustan.arnoob'))) === null, 'مسح التقدم');
    ok(!errs.length, vn + ' أخطاء: ' + errs[0]); console.log(vn, pass, fail); await ctx.close();
  }
  await browser.close(); srv.close(); console.log(`النتيجة: ${pass} نجح، ${fail} فشل`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
