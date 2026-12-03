import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await (await b.newContext()).newPage();
await p.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ path: `/home/claude/e2e/fb/package/${r.request().url().split('/').pop()}`, contentType: 'application/javascript' }));
await p.goto('http://127.0.0.1:5173/index.html?emu=1'); await p.waitForFunction(() => window.__T);
let worst = 0, off = 0;
for (let run = 0; run < 10; run++) {
  const r = await p.evaluate(() => { const T = window.__T, S = T.S; S.sport = 'double'; S.partner = 'rotate'; S.format = 'rot'; S.per = false; S.mode = 'balance';
    S.players = []; for (let i = 0; i < 6; i++) S.players.push(T.mk('F' + i, 'F', 2 + (i % 3) * .5, 5, 2)); for (let i = 0; i < 6; i++) S.players.push(T.mk('M' + i, 'M', 2 + (i % 3) * .5, 5, 2));
    S.courts = 3; S.courtNames = ['1', '2', '3']; S.counts = { WD: 0, XD: 0, MD: 0, SD: 0, ANY: 0, AUTO: 12, PAIR: 0, SW: 0, SM: 0, S: 0 }; S.plan = []; T.sumG(); T.buildPlan();
    const g = T.generate(), oc = {}, t = {}; g.rounds.forEach(x => x.games.forEach(q => { for (const a of q.A) for (const c of q.B) { const k = [a, c].sort().join(); oc[k] = (oc[k] || 0) + 1 }
      [...q.A, ...q.B].forEach(id => { t[id] = t[id] || { x: 0, s: 0 }; if (q.type === 'XD') t[id].x++; else if (q.type === 'WD' || q.type === 'MD') t[id].s++ }) }));
    return { mx: Math.max(...Object.values(oc)), off: Object.values(t).filter(o => o.x !== o.s).length, o: g.fair.oRep } });
  worst = Math.max(worst, r.mx); off += r.off; console.log(r);
}
console.log(worst <= 2 && !off ? '✓ 같은 상대 최대 2번, 모두 반반' : '✗ worst ' + worst + ' off ' + off);
await b.close();
