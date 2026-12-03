import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const mk = async (uid, name) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ path: `/home/claude/e2e/fb/package/${r.request().url().split('/').pop()}`, contentType: 'application/javascript' }));
  const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', name, e.message));
  p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', name, m.text().slice(0, 200)) });
  await p.goto('http://127.0.0.1:5173/index.html?emu=1'); await p.waitForFunction(() => window.__emuLogin); await p.evaluate(([u, n]) => window.__emuLogin(u, n), [uid, name]); await p.waitForTimeout(1500);
  return p;
};
const ok = (c, m) => console.log((c ? '✓ ' : '✗ ') + m);
const t = Date.now();
const host = await mk('h' + t, '다슬');
await host.click('#newBtn'); await host.waitForTimeout(300); await host.click('#goBtn'); await host.click('[data-cd="1"]'); await host.click('#goBtn');
await host.evaluate(() => { document.querySelector('#bulk').value = '가 여 3\n나 남 3\n다 여 3\n라 남 3\n마 여 3\n바 남 3\n사 여 3\n아 남 3\n자 여 3\n차 남 3'; document.querySelector('#bulkAdd').click() });
await host.click('#goBtn'); await host.waitForTimeout(300); await host.click('#goBtn'); await host.waitForFunction(() => window.__T.R && window.__T.R.did, null, { timeout: 20000 });
await host.waitForTimeout(1500);
const code = await host.evaluate(() => window.__T.R.links.player.code);
const pl = await mk('p' + t, '효기');
await pl.goto('http://127.0.0.1:5173/index.html?emu=1&join=' + code); await pl.waitForSelector('#jGo:has-text("참여하기")', { timeout: 20000 }); await pl.click('#jGo');
await pl.waitForSelector('.mepick [data-me]', { timeout: 10000 }); await pl.locator('#mClose').click(); await pl.waitForTimeout(1000);

// 채팅
await host.click('#chatFab'); await host.waitForTimeout(400);
ok(await host.locator('#chatSeg [data-room="staff"]').isVisible(), '주최자는 운영진방이 보임');
await host.click('#chatSeg [data-room="staff"]'); await host.fill('#chatIn', '운영진끼리 얘기'); await host.click('#chatSend'); await host.waitForTimeout(800);
await host.click('#chatSeg [data-room="all"]'); await host.fill('#chatIn', '다들 안녕'); await host.click('#chatSend'); await host.waitForTimeout(800);
await host.click('#chatX');
await pl.waitForTimeout(800);
ok(await pl.evaluate(() => !document.querySelector('#chatFab .dot').hidden), '참가자에게 안 읽음 점');
await pl.click('#chatFab'); await pl.waitForTimeout(500);
ok(!(await pl.locator('#chatSeg [data-room="staff"]').isVisible()), '참가자는 운영진방이 안 보임');
const plText = await pl.locator('#chatList').innerText();
ok(plText.includes('다들 안녕') && !plText.includes('운영진끼리'), '참가자방 메시지만 보임');
ok(plText.includes('주최자'), '보낸 사람 옆에 역할 라벨');
await pl.fill('#chatIn', '네 안녕하세요'); await pl.click('#chatSend'); await pl.waitForTimeout(800);
await pl.screenshot({ path: '/tmp/chat-pl.png' });
await pl.click('#chatX');

// 직접 고치기
await host.click('#bRedo'); await host.click('#rE'); await host.waitForTimeout(600);
ok(await host.evaluate(() => document.body.classList.contains('editing') && !document.querySelector('#chat').hidden), '고치기: 위 대진표 아래 운영진방');
const before = await pl.evaluate(() => JSON.stringify(window.__T.R.rounds[0].games.map(g => [g.A, g.B])));
const who = await host.locator('#rounds .ct').first().locator('.p').first().getAttribute('data-pid');
await host.locator('#rounds .ct').first().locator('.p').first().click(); await host.waitForSelector('[data-sw]');
await host.screenshot({ path: '/tmp/edit-pick.png' });
await host.locator('[data-sw]').first().click(); await host.waitForTimeout(2500);
const after = await pl.evaluate(() => JSON.stringify(window.__T.R.rounds[0].games.map(g => [g.A, g.B])));
ok(before !== after, '고친 내용이 참가자 화면에 바로 반영');
ok(await pl.evaluate(() => !!document.querySelector('#rounds .ct.flash')), '참가자 화면에서 바뀐 칸 표시');
const hostAfter = await host.evaluate(() => JSON.stringify(window.__T.R.rounds[0].games.map(g => [g.A, g.B])));
ok(hostAfter === after, '주최자·참가자 화면이 같음');
// 게임 수 그대로인지
const plays = await host.evaluate(() => Object.values(window.__T.R.plays));
ok(plays.reduce((a, b) => a + b, 0) === await host.evaluate(() => window.__T.R.rounds.reduce((a, r) => a + r.games.reduce((x, g) => x + g.A.length + g.B.length, 0), 0)), '게임 수 다시 셈');
await host.screenshot({ path: '/tmp/edit-split.png' });
await host.click('#editDone'); await host.waitForTimeout(300);
ok(await host.evaluate(() => !document.body.classList.contains('editing')), '끝내기');
await b.close();
