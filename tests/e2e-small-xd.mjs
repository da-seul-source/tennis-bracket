import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ path: `/home/claude/e2e/fb/package/${r.request().url().split('/').pop()}`, contentType: 'application/javascript' }));
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://127.0.0.1:5173/index.html?emu=1'); await p.waitForFunction(() => window.__T);
// [여, 남, 코트, 게임 수]
const cases = [[6, 6, 3, 12], [6, 6, 3, 9], [4, 4, 2, 8], [2, 2, 1, 4], [2, 2, 1, 6], [3, 3, 1, 6], [4, 2, 1, 6], [2, 4, 1, 6], [3, 2, 1, 5], [4, 4, 2, 8]];
let bad = 0;
for (const [f, m, c, g] of cases) {
  for (let run = 0; run < 10; run++) {
    const out = await p.evaluate(([f, m, c, g]) => {
      const T = window.__T, S = T.S;
      S.sport = 'double'; S.partner = 'rotate'; S.format = 'rot'; S.per = false; S.mode = 'balance'; S.scale = 'ntrp';
      S.players = []; for (let i = 0; i < f; i++) S.players.push(T.mk('F' + i, 'F', 2 + (i % 3) * .5, 5, 2)); for (let i = 0; i < m; i++) S.players.push(T.mk('M' + i, 'M', 2 + (i % 3) * .5, 5, 2));
      S.courts = c; S.courtNames = Array.from({ length: c }, (_, i) => String(i + 1)); S.counts = { WD: 0, XD: 0, MD: 0, SD: 0, ANY: 0, AUTO: g, PAIR: 0, SW: 0, SM: 0, S: 0 }; S.plan = []; T.sumG(); T.buildPlan();
      const r = T.generate(); const t = {}; r.rounds.forEach(x => x.games.forEach(q => [...q.A, ...q.B].forEach(id => { t[id] = t[id] || { x: 0, s: 0 }; if (q.type === 'XD') t[id].x++; else if (q.type === 'WD' || q.type === 'MD') t[id].s++ })));
      const off = Object.values(t).filter(o => Math.abs(o.x - o.s) > (o.x + o.s) % 2).length;
      return r.rounds.map(x => x.games.map(q => q.type).join('/')).join(' ') + ' |반반 아닌 사람 ' + off + '|' + r.fair.oRep;
    }, [f, m, c, g]);
    const any = (out.match(/ANY/g) || []).length;
    // 자유를 피할 수 있는 경우: 매 라운드 코트 인원이 혼복이나 동성으로 채워질 수 있음
    if (run === 0 || any) console.log(`여${f}남${m} ${c}코트 ${g}게임: ${out}${any ? '  ← 자유 ' + any : ''}`);
    const off = +out.split('|')[1].replace(/\D/g, '');
    if (off && f === m && f >= 4 && g % (c * 2) === 0 && run < 99) { console.log('   ✗ 반반 아님', out); bad++ }
    if (any && (f === m || (f % 2 === 0 && m % 2 === 0 && c === 1))) bad++;
  }
}
console.log(bad ? `✗ 피할 수 있는 자유 ${bad}번` : '✓ 피할 수 있는 자유 없음');
await b.close();
