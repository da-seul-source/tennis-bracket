import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ path: `/home/claude/e2e/fb/package/${r.request().url().split('/').pop()}`, contentType: 'application/javascript' }));
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
const e = encodeURIComponent, src = 'tc:Ab' + Date.now();
const url = `http://127.0.0.1:5173/index.html?emu=1&new=1&title=${e('목요 정모')}&date=2026-12-10&start=19:00&end=21:00&courts=1&p=${e('가~F|나~M|다~F|라~M')}&src=${e(src)}`;
await p.goto('http://127.0.0.1:5173/index.html?emu=1'); await p.waitForFunction(() => window.__emuLogin); await p.evaluate(() => window.__emuLogin('srcu'+Date.now(), '다슬')); await p.waitForTimeout(2000);
await p.goto(url); await p.waitForTimeout(3000);
console.log('1st hash', await p.evaluate(() => location.hash), await p.evaluate(() => window.__T.S.src));
for (let i = 0; i < 4; i++) { await p.click('#goBtn'); await p.waitForTimeout(400) }
await p.waitForTimeout(3000);
const did = await p.evaluate(() => window.__T.R && window.__T.R.did); console.log('made', did, await p.evaluate(() => location.hash));
await p.goto('http://127.0.0.1:5173/index.html?emu=1#home'); await p.waitForTimeout(2500);
await p.goto(url); await p.waitForTimeout(3500);
const did2 = await p.evaluate(() => window.__T.R && window.__T.R.did);
console.log('2nd hash', await p.evaluate(() => location.hash), did2 === did ? '✓ 같은 대진 열림' : '✗ ' + did2);
// 다른 src, 같은 날짜 → '이 일정의 대진인가요?' 목록
const url2 = url.replace(encodeURIComponent(src), encodeURIComponent(src + 'x'));
await p.goto('http://127.0.0.1:5173/index.html?emu=1#home'); await p.waitForTimeout(2000);
await p.goto(url2); await p.waitForTimeout(3500);
const n = await p.locator('[data-sp]').count(); console.log(n ? '✓ 같은 날 대진 고르기 ' + n + '개' : '✗ 고르기 창 없음');
await p.screenshot({ path: '/tmp/srcpick.png' });
await p.locator('[data-sp]').first().click(); await p.waitForTimeout(2500);
console.log('picked', await p.evaluate(() => location.hash), (await p.evaluate(() => window.__T.R.did)) === did ? '✓' : '✗');
// 멤버 문서에 저장됐는지
console.log('local', await p.evaluate(() => localStorage.getItem('tbkSrc')));
await p.goto('http://127.0.0.1:5173/index.html?emu=1#home'); await p.waitForTimeout(2000);
await p.goto(url2); await p.waitForTimeout(3500);
console.log('3rd', await p.evaluate(() => location.hash), (await p.evaluate(() => window.__T.R && window.__T.R.did)) === did ? '✓ 바로 열림' : '✗');
await b.close();
