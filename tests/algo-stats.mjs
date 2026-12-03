import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await (await b.newContext()).newPage();
await p.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ path: `/home/claude/e2e/fb/package/${r.request().url().split('/').pop()}`, contentType: 'application/javascript' }));
await p.goto('http://127.0.0.1:5173/index.html?emu=1'); await p.waitForFunction(() => window.__T);
const N = +(process.argv[2] || 30);
const SC = [['여6남6 3코트 12게임', 6, 6, 3, 12, 'balance'], ['여6남6 3코트 12게임 랜덤', 6, 6, 3, 12, 'random'], ['여4남4 2코트 8게임', 4, 4, 2, 8, 'balance'], ['여5남5 2코트 10게임', 5, 5, 2, 10, 'balance'], ['여4남8 3코트 12게임', 4, 8, 3, 12, 'balance'], ['여3남7 2코트 10게임', 3, 7, 2, 10, 'balance'], ['여8남8 4코트 16게임', 8, 8, 4, 16, 'balance'], ['여2남2 1코트 4게임', 2, 2, 1, 4, 'balance']];
for (const [name, nf, nm, ct, gm, mode] of SC.filter(x=>!process.argv[3]||x[0].includes(process.argv[3]))) {
  const r = await p.evaluate(({ nf, nm, ct, gm, mode, N }) => { const T = window.__T, S = T.S; S.sport = 'double'; S.partner = 'rotate'; S.format = 'rot'; S.per = false; S.mode = mode; S.scale = 'tier'; S.start = '19:00'; S.end = '22:00';
    S.players = []; for (let i = 0; i < nf; i++) S.players.push(T.mk('F' + i, 'F', 3, 5, 1 + (i % 3))); for (let i = 0; i < nm; i++) S.players.push(T.mk('M' + i, 'M', 3, 5, 1 + ((i + 1) % 3)));
    S.courts = ct; S.courtNames = Array.from({ length: ct }, (_, i) => String(i + 1)); S.counts = { WD: 0, XD: 0, MD: 0, SD: 0, ANY: 0, AUTO: gm, PAIR: 0, SW: 0, SM: 0, S: 0 }; S.plan = []; S.games = gm; T.buildPlan();
    const acc = { pRepPairs: 0, pRepAny: 0, oRepPairs: 0, oMax: 0, o3: 0, free: 0, spread: 0, half: 0, bal: 0, ms: 0 };
    for (let k = 0; k < N; k++) { const t0 = performance.now(); const g = T.generate(); acc.ms += performance.now() - t0;
      const pc = {}, oc = {}, pl = {}, ty = {}; let bal = 0; const nv = id => { const q = g.ps[id]; return ((q.tier || 2) - 1) * 5 };
      g.rounds.forEach(x => x.games.forEach(q => { const kk = (a, c) => [a, c].sort().join(); pc[kk(q.A[0], q.A[1])] = (pc[kk(q.A[0], q.A[1])] || 0) + 1; pc[kk(q.B[0], q.B[1])] = (pc[kk(q.B[0], q.B[1])] || 0) + 1;
        for (const a of q.A) for (const c of q.B) oc[kk(a, c)] = (oc[kk(a, c)] || 0) + 1; if (q.type === 'ANY') acc.free++;
        bal += Math.abs(nv(q.A[0]) + nv(q.A[1]) - nv(q.B[0]) - nv(q.B[1]));
        [...q.A, ...q.B].forEach(id => { pl[id] = (pl[id] || 0) + 1; ty[id] = ty[id] || { x: 0, s: 0 }; if (q.type === 'XD') ty[id].x++; else if (q.type !== 'ANY') ty[id].s++ }) }));
      const pr = Object.values(pc).filter(v => v > 1).length; acc.pRepPairs += pr; acc.pRepAny += pr ? 1 : 0; acc.oRepPairs += Object.values(oc).filter(v => v > 1).length; acc.oMax = Math.max(acc.oMax, ...Object.values(oc)); acc.o3 += Object.values(oc).filter(v => v > 2).length;
      const v = Object.values(pl); acc.spread = Math.max(acc.spread, Math.max(...v) - Math.min(...v)); acc.half += Object.values(ty).filter(o => Math.abs(o.x - o.s) > (o.x + o.s) % 2).length; acc.bal += bal / g.rounds.reduce((a, x) => a + x.games.length, 0) }
    for (const k of ['pRepPairs', 'oRepPairs', 'free', 'half', 'bal', 'ms']) acc[k] = +(acc[k] / N).toFixed(2); acc.pRepAny = acc.pRepAny + '/' + N; return acc }, { nf, nm, ct, gm, mode, N });
  console.log(name.padEnd(22), JSON.stringify(r));
}
await b.close();
