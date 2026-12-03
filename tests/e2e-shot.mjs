import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ path: `/home/claude/e2e/fb/package/${r.request().url().split('/').pop()}`, contentType: 'application/javascript' }));
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://127.0.0.1:5173/index.html?emu=1'); await p.waitForFunction(() => window.__emuLogin); await p.evaluate(() => window.__emuLogin('sh' + Date.now(), '다슬')); await p.waitForTimeout(1500);
await p.click('#newBtn'); await p.waitForTimeout(300);
await p.evaluate(()=>{const S=window.__T.S;S.loc='매헌시민의숲 테니스장';S.start='19:00';S.end='21:30';S.warm=15});
await p.click('#goBtn'); await p.click('#goBtn');
await p.evaluate(() => { document.querySelector('#bulk').value = '권희수 여 2\n마현주 여 2\n송지원 여 3\n이지영 여 1\n정다슬 여 2\n주민경 여 3\n김민후 남 2\n김지수 남 1\n김희우 남 3\n박정기 남 2\n배준형 남 3\n임재룡 남 2'; document.querySelector('#bulkAdd').click() });
await p.click('#goBtn'); await p.waitForTimeout(300); await p.click('#goBtn');
await p.waitForFunction(() => window.__T.R && window.__T.R.did, null, { timeout: 20000 }); await p.waitForTimeout(1500);
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(300);
await p.screenshot({ path: process.argv[2] || '/tmp/b1.png' });
if(process.argv[3]){await p.click('#sum summary');await p.waitForTimeout(300);await p.screenshot({ path: process.argv[3] })}
await b.close();
