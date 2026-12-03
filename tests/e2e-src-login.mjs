import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ path: `/home/claude/e2e/fb/package/${r.request().url().split('/').pop()}`, contentType: 'application/javascript' }));
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
const uid = 'u' + Date.now(), e = encodeURIComponent;
// 1) 대진 하나 만들기 (오늘 날짜, src 없이)
await p.goto('http://127.0.0.1:5173/index.html?emu=1'); await p.waitForFunction(() => window.__emuLogin); await p.evaluate(u => window.__emuLogin(u, '다슬'), uid); await p.waitForTimeout(2000);
await p.click('#newBtn'); await p.waitForTimeout(300); await p.click('#goBtn'); await p.click('#goBtn');
await p.evaluate(() => { document.querySelector('#bulk').value = 'a 여 3\nb 남 3\nc 여 3\nd 남 3'; document.querySelector('#bulkAdd').click() });
await p.click('#goBtn'); await p.waitForTimeout(300); await p.click('#goBtn'); await p.waitForFunction(() => window.__T.R && window.__T.R.did, null, { timeout: 15000 });
const did = await p.evaluate(() => window.__T.R.did), date = await p.evaluate(() => window.__T.R.meta.date);
console.log('made', did, date); await p.waitForTimeout(2000); console.log('CL', await p.evaluate(() => document.querySelectorAll('[data-cl]').length), await p.evaluate(()=>localStorage.getItem('tbk1list')));
// 2) 로그아웃 상태로 캘린더 링크 열기 → 로그인
await p.evaluate(() => import('https://www.gstatic.com/firebasejs/11.3.1/firebase-auth.js').then(A => A.signOut(A.getAuth())));
await p.waitForTimeout(1000);
await p.goto(`http://127.0.0.1:5173/index.html?emu=1&new=1&title=${e('매헌')}&date=${date}&start=20:00&end=22:00&src=${e('tc:Zz' + Date.now())}`);
await p.waitForTimeout(2500);
console.log('login modal', await p.evaluate(() => !!document.querySelector('#mOk')));
await p.evaluate(u => window.__emuLogin(u, '다슬'), uid); await p.waitForTimeout(3500);
const n = await p.locator('[data-sp]').count(); console.log(n ? '✓ 고르기 창 ' + n : '✗ 고르기 창 없음, hash ' + await p.evaluate(() => location.hash));
console.log(await p.locator('.sheetb').innerText());
await b.close();
