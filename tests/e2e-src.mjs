import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ path: `/home/claude/e2e/fb/package/${r.request().url().split('/').pop()}`, contentType: 'application/javascript' }));
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
const e = encodeURIComponent, src = 'tc:Ab' + Date.now();
const url = `http://127.0.0.1:5173/index.html?emu=1&new=1&title=${e('목요 정모')}&date=2026-12-10&start=19:00&end=21:00&courts=1&p=${e('가~F|나~M|다~F|라~M')}&src=${e(src)}`;
await p.goto('http://127.0.0.1:5173/index.html?emu=1'); await p.waitForFunction(() => window.__emuLogin); await p.evaluate(() => window.__emuLogin('srcu', '다슬')); await p.waitForTimeout(2000);
await p.goto(url); await p.waitForTimeout(3000);
console.log('1st hash', await p.evaluate(() => location.hash), await p.evaluate(() => window.__T.S.src));
for (let i = 0; i < 4; i++) { await p.click('#goBtn'); await p.waitForTimeout(400) }
await p.waitForTimeout(3000);
const did = await p.evaluate(() => window.__T.R && window.__T.R.did); console.log('made', did, await p.evaluate(() => location.hash));
await p.goto('http://127.0.0.1:5173/index.html?emu=1#home'); await p.waitForTimeout(2500);
await p.goto(url); await p.waitForTimeout(3500);
const did2 = await p.evaluate(() => window.__T.R && window.__T.R.did);
console.log('2nd hash', await p.evaluate(() => location.hash), did2 === did ? '✓ 같은 대진 열림' : '✗ ' + did2);
await b.close();
