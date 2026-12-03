import { chromium } from 'playwright';
const addPeople=async pg=>{await pg.waitForTimeout(300);await pg.evaluate(()=>{document.querySelector('#bulk').value='다슬 여 3.0\n효기 남 3.5\n명규 남 2.5\n히딘 여 2.0\n지훈 남 4.0\n수아 여 2.5\n민후 남 3.0\n예린 여 3.5';document.querySelector('#bulkAdd').click()})};
const APP = 'http://127.0.0.1:5173/index.html';
const errs = [];
process.on('unhandledRejection',()=>{});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'],
  proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } });
async function user(name) {
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 420, height: 900 } });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://127.0.0.1:5173' });
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => { const f = r.request().url().split('/').pop(); r.fulfill({ path: `/home/claude/e2e/fb/package/${f}`, contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' } }); });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errs.push(`[${name}] ${m.text()}`) });
  page.on('pageerror', e => errs.push(`[${name}] PAGEERROR ${e.message}`));
  return page;
}
const step = (s) => console.log('✓', s);
const clip = (p) => p.evaluate(() => navigator.clipboard.readText());
const toastText = (p) => p.locator('#toastT').textContent();
async function loginOnly(p, uid, nm) { await p.waitForFunction(() => window.__emuLogin, null, { timeout: 30000 }); await p.evaluate(([u, n]) => window.__emuLogin(u, n), [uid, nm]); }
async function login(p, uid, nm, url = APP + '?emu=1') {
  await p.goto(url); await p.waitForFunction(() => window.__emuLogin, null, { timeout: 30000 });
  await p.evaluate(([u, n]) => window.__emuLogin(u, n), [uid, nm]);
}
async function settle(p) { await p.waitForTimeout(2500); if (await p.locator('#md.on').count()) await p.locator('#mdBox #mClose').first().click(); await p.waitForTimeout(300); }
async function closeModal(p) { const b = p.locator('#mClose'); if (await b.count()) await b.first().click(); }

let host;
try {
// 주최자: 로그인 → 새 대진 만들기
host = await user('host');
await host.goto(APP + '?emu=1'); await host.waitForSelector('#loginBtn', { timeout: 30000 });
await host.click('#newBtn'); await host.waitForSelector('#mdBox h3:has-text("로그인이 필요해요")');
step('로그인 전: 새 대진 만들기를 누르면 로그인 안내'); await closeModal(host);
await loginOnly(host, 'host', '다슬');
await host.waitForSelector('#joinBtn', { timeout: 20000 }); step('주최자 로그인, 내 대진 화면');
await host.click('#newBtn'); await addPeople(host);
for (let i = 0; i < 12 && !(await host.locator('#memBtn').count()); i++) { if (await host.locator('#goBtn').isVisible()) await host.click('#goBtn',{timeout:2000}).catch(()=>{}); await host.waitForTimeout(1500); }
await host.waitForSelector('#memBtn', { timeout: 20000 }); step('대진을 만들고 공유 대진으로 저장 (멤버·초대 버튼 보임)');
console.log('   역할 표시:', (await host.locator('#topTitle').textContent()).trim());

// 초대 링크 복사
await host.click('#memBtn'); await host.waitForSelector('[data-inv="player"]');
await host.click('[data-inv="player"]'); const pText = await clip(host);
const pLink = pText.match(/https?:\S+/)[0]; step('참가자 초대 글 복사: ' + pLink.replace(/join=.*/, 'join=…'));
await host.click('[data-inv="viewer"]'); const vLink = (await clip(host)).match(/https?:\S+/)[0];
await host.click('[data-inv="co"]'); const cLink = (await clip(host)).match(/https?:\S+/)[0]; step('운영자 초대 글 복사 (운영진 화면에만 있음)');
await host.click('[data-pub="1"]'); await host.waitForSelector('[data-inv="public"]');
await host.click('[data-inv="public"]'); const gLink = (await clip(host)).match(/https?:\S+/)[0]; step('공개 보기 켜고 링크 복사');
await closeModal(host);

// 운영자 링크로 참여
{ const co = await user('co2'); await login(co, 'co2', '운영님', cLink + '&emu=1');
  await co.waitForSelector('#jGo:has-text("참여하기")', { timeout: 20000 }); await co.click('#jGo'); await co.waitForSelector('#memBtn', { timeout: 20000 });
  await co.waitForFunction(() => document.querySelector('#topTitle')?.innerText.includes('운영자'), null, { timeout: 15000 });
  step('운영자 링크로 들어오면 운영자: ' + (await co.locator('#topTitle').innerText()).trim()); await co.context().close(); }
// 참가자: 초대 링크 → 로그인 → 참여
const pl = await user('pl');
await login(pl, 'pl', '효기', pLink + '&emu=1');
await pl.waitForSelector('#jGo:has-text("참여하기")', { timeout: 20000 });
console.log('   참여 화면:', (await pl.locator('#jInfo').innerText()).replace(/\s+/g, ' '));
await pl.click('#jGo'); await pl.waitForSelector('#memBtn', { timeout: 20000 });
await pl.waitForSelector('.mepick [data-me]', { timeout: 10000 }); await pl.screenshot({ path: '/tmp/mepick.png' });
await pl.locator('.mepick [data-me]').first().click(); await pl.waitForTimeout(1200); console.log('   나 고르기:', await toastText(pl)); await pl.waitForTimeout(800); console.log('   내 다음 경기로 이동:', await pl.evaluate(() => { const e = document.querySelector('.ct.flash'); return e ? e.dataset.g + '게임, mine=' + e.classList.contains('mine') : '없음' })); step('처음 참여하면 명단에서 나 고르기가 뜸');
console.log('   역할 표시:', (await pl.locator('#topTitle').textContent()).trim()); step('참가자로 참여');

// 참가자 점수 입력 → 주최자 화면에 실시간 반영
await pl.locator('#rounds .ct').first().click(); await pl.waitForSelector('#sca');
await pl.fill('#sca', '6'); await pl.fill('#scb', '3'); await pl.click('#mOk');
await pl.waitForTimeout(1500); console.log('   토스트:', await toastText(pl));
await host.waitForFunction(() => document.querySelector('#rounds .ct')?.innerText.includes('6'), null, { timeout: 15000 });
step('참가자가 넣은 6:3 이 주최자 화면에 실시간으로 보임');

// 동시 수정: 주최자가 창을 연 상태에서 참가자가 먼저 고침
await host.locator('#rounds .ct').first().click(); await host.waitForSelector('#sca');
await pl.locator('#rounds .ct').first().click(); await pl.waitForSelector('#sca'); await pl.fill('#sca', '7'); await pl.click('#mOk'); await pl.waitForTimeout(1500);
await host.fill('#sca', '1'); await host.click('#mOk');
await host.waitForSelector('#mdBox h3:has-text("다른 사람이 먼저 수정했어요")', { timeout: 10000 });
console.log('   ', (await host.locator('#mdBox p').first().innerText()));
step('동시 수정 → 나중 저장한 주최자에게 "다른 사람이 먼저 수정했어요"'); await closeModal(host);

// 관전자
const vw = await user('vw');
await login(vw, 'vw', '명규', vLink + '&emu=1');
await vw.waitForSelector('#jGo:has-text("참여하기")', { timeout: 20000 }); await vw.click('#jGo');
await vw.waitForSelector('#memBtn', { timeout: 20000 });
await vw.locator('#rounds .ct').first().click(); await vw.waitForTimeout(500);
console.log('   관전자 점수 누르면:', await toastText(vw)); step('관전자로 참여, 점수 입력 불가');
await vw.click('#invBtn'); await vw.waitForSelector('[data-sh="player"]');
await vw.click('[data-sh="player"]'); const vClip = await clip(vw);
console.log('   관전자가 보낸 초대 글:', vClip.split('\n')[0]); if (!vClip.includes('?join=')) throw new Error('관전자 초대 링크 없음');
step('관전자도 "초대하기" 버튼 한 번으로 초대 글 복사');

// 공개 보기 게스트 (로그인 없음)
const gs = await user('guest');
await gs.goto(gLink + '&emu=1'); await gs.waitForSelector('#topTitle .rchip', { timeout: 30000 });
console.log('   게스트 표시:', (await gs.locator('#topTitle').innerText()).trim());
console.log('   게스트가 보는 1게임:', (await gs.locator('#rounds .ct').first().innerText()).replace(/\s+/g, ' '));
await gs.locator('#rounds .ct').first().click(); await gs.waitForTimeout(500);
console.log('   게스트 점수 누르면:', await toastText(gs)); step('공개 보기: 로그인 없이 일정·점수 보기만');

// 공개 보기 끄기 → 게스트 즉시 차단
await host.click('#memBtn'); await host.waitForSelector('[data-pub="0"]'); await host.click('[data-pub="0"]');
await gs.waitForFunction(() => getComputedStyle(document.querySelector('#result')).display==='none', null, { timeout: 15000 });
console.log('   게스트 토스트:', await toastText(gs)); step('공개 보기 끄면 게스트 화면이 바로 닫힘');

// 공동 운영자 지정
await host.waitForTimeout(2500); if (!(await host.locator('#md.on').count())) await host.click('#memBtn'); const plSel = host.locator('.mrow', { hasText: '효기' }).locator('select'); await plSel.waitFor();
await plSel.selectOption('co'); await settle(host);
await pl.waitForFunction(() => document.querySelector('#topTitle')?.innerText.includes('운영자'), null, { timeout: 15000 });
step('주최자가 참가자를 운영자로 → 참가자 화면에 바로 반영');

// 다시 섞기 → 점수 초기화, 모두에게 반영
await host.click('#bRedo'); await host.click('#rA'); await host.waitForTimeout(800);
if (await host.locator('#mOk').count()) await host.click('#mOk');
await host.waitForTimeout(4000);
await vw.waitForFunction(() => !document.querySelector('#rounds .ct')?.innerText.match(/\d+ : \d+/), null, { timeout: 15000 });
step('주최자가 다시 섞기 → 관전자 화면에서도 점수 초기화');

// 대진 삭제 → 멤버 화면에서 사라짐
await settle(host); await host.click('#memBtn'); await host.waitForSelector('#delBtn'); await host.click('#delBtn');
await host.click('#mOk'); await host.waitForTimeout(1500);
await vw.waitForFunction(() => getComputedStyle(document.querySelector('#result')).display==='none', null, { timeout: 15000 });
console.log('   관전자 토스트:', await toastText(vw)); step('주최자가 삭제 → 관전자 화면에서 사라짐');

} catch (e) { console.log('FAIL', e.message.split('\n').slice(0,3).join(' | ')); try { console.log('host toast:', await toastText(host)); await host.screenshot({ path: '/tmp/fail.png' }); } catch {} }
console.log('\n콘솔 오류:', errs.length ? '\n' + errs.join('\n') : '없음');
await browser.close();
