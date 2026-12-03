// 복식 '자동' 게임 (같은 성별끼리 혼복·동성 횟수 차이 ≤1 포함): 라운드마다 코트에 나오는 사람의 남녀로 혼복·여복·남복·자유를 앱이 정하는지 확인
// 실행: (cd app && python3 -m http.server 5173) 을 켜 두고 `node tests/e2e-court-mix.mjs`  (CHROME 환경변수로 크롬 경로 변경)
import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await (await b.newContext()).newPage();
await p.route('https://www.gstatic.com/firebasejs/**', r => r.abort());
await p.goto('http://127.0.0.1:5173/index.html?emu=1'); await p.waitForTimeout(800);
const N = { XD: '혼', WD: '여', MD: '남', ANY: '자유' };
const CASES = [ // [코트, 여, 남, 시간(끝), 확인]
  [2, 4, 4, '21:00', r => r.xd > 0 && r.same > 0 && r.free === 0],
  [2, 2, 6, '21:00', r => r.wd === 0 && r.free === 0],
  [2, 3, 5, '21:00', r => r.free <= r.rounds.length],
  [3, 6, 6, '21:00', r => r.xd > 0 && r.same > 0 && r.free === 0],
  [3, 4, 8, '21:00', r => r.free === 0],
  [3, 5, 7, '21:00', r => r.free <= r.rounds.length],
  [2, 5, 5, '22:00', r => r.free <= 2],
];
let fail = 0;
for (const [courts, F, M, end, check] of CASES) {
  const agg = { runs: 0, bad: 0, ex: null };
  for (let k = 0; k < 10; k++) {
    const r = await p.evaluate(([courts, F, M, end]) => {
      const T = window.__T, S = T.S;
      S.sport = 'double'; S.partner = 'rotate'; S.score = 'none'; S.format = 'rot'; S.mode = 'balance'; S.scale = 'ntrp'; S.per = false;
      S.courts = courts; S.courtNames = Array.from({ length: courts }, (_, i) => String(i + 1));
      S.start = '19:00'; S.end = end; S.warm = 15; S.clean = 5;
      const lv = [3.5, 3.0, 2.5, 3.0, 2.0, 3.5, 4.0, 2.5, 3.0, 3.5, 2.5, 3.0];
      S.players = [...Array(F)].map((_, i) => T.mk('여' + i, 'F', lv[i], 5, 2)).concat([...Array(M)].map((_, i) => T.mk('남' + i, 'M', lv[(i + 5) % 12], 5, 2)));
      const t0 = 120 - 20; S.counts = { WD: 0, XD: 0, MD: 0, SD: 0, ANY: 0, AUTO: courts * Math.floor(((+end.slice(0, 2) - 19) * 60 - 20) / 30), PAIR: 0, SW: 0, SM: 0, S: 0 }; T.sumG(); T.buildPlan();
      const R = T.generate(), plays = Object.values(R.plays), ty = R.rounds.flatMap(rd => rd.games.map(g => g.type));
      const sm = ids => ids.reduce((t, id) => t + R.ps[id].ntrp, 0), diffs = R.rounds.flatMap(rd => rd.games.map(g => Math.abs(sm(g.A) - sm(g.B))));
      const cnt = {}; R.rounds.forEach(rd => rd.games.forEach(g => [...g.A, ...g.B].forEach(id => { const o = cnt[id] = cnt[id] || { x: 0, s: 0 }; if (g.type === 'XD') o.x++; else if (g.type === 'WD' || g.type === 'MD') o.s++ })));
      const imb = Math.max(0, ...['F', 'M'].flatMap(g => ['x', 's'].map(k => { const v = Object.entries(cnt).filter(([id]) => R.ps[id].g === g).map(([, o]) => o[k]); return v.length ? Math.max(...v) - Math.min(...v) : 0 })));
      return { imb, rounds: R.rounds.map(rd => rd.games.map(g => g.type)), spread: Math.max(...plays) - Math.min(...plays), xd: ty.filter(t => t === 'XD').length, wd: ty.filter(t => t === 'WD').length, md: ty.filter(t => t === 'MD').length, same: ty.filter(t => t === 'WD' || t === 'MD').length, free: ty.filter(t => t === 'ANY').length, maxDiff: Math.max(...diffs), auto: ty.filter(t => t === 'AUTO').length };
    }, [courts, F, M, end]);
    agg.runs++; const ok = r.spread <= 1 && r.auto === 0 && r.imb <= 1 && check(r); if (!ok) { agg.bad++; agg.ex = r } if (!agg.show) agg.show = r;
  }
  const ok = agg.bad <= 1; if (!ok) fail++;
  const r = agg.ex || agg.show;
  console.log(ok ? '✓' : '✗', `${courts}코트 여${F}남${M}`, '|', r.rounds.map(x => '[' + x.map(t => N[t] || t).join(',') + ']').join(' '), `| 혼${r.xd} 여${r.wd} 남${r.md} 자유${r.free} | 게임 수 차이 ${r.spread} | 같은 성별끼리 혼복·동성 횟수 차이 최대 ${r.imb} | 양 편 NTRP 차 최대 ${r.maxDiff}`, agg.bad ? `(10번 중 ${agg.bad}번 기준 미달)` : '');
}
await b.close(); process.exit(fail ? 1 : 0);
