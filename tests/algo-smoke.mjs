import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await (await b.newContext()).newPage(); p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ path: `/home/claude/e2e/fb/package/${r.request().url().split('/').pop()}`, contentType: 'application/javascript' }));
await p.goto('http://127.0.0.1:5173/index.html?emu=1'); await p.waitForFunction(() => window.__T);
for (const cfg of [{sport:'single',counts:{S:6}},{sport:'double',counts:{AUTO:8},per:['XD','XD','SD','XD','XD','SD','ANY','XD']},{sport:'double',counts:{AUTO:8},mode:'mix'},{sport:'double',counts:{AUTO:8},mode:'level'}]) {
 const r = await p.evaluate(cfg => { const T = window.__T, S = T.S; S.sport = cfg.sport; S.partner = 'rotate'; S.format = cfg.sport==='single'?'single':'rot'; S.per = false; S.mode = cfg.mode||'balance'; S.scale='tier';
  S.players = []; for (let i = 0; i < 5; i++) {const q=T.mk('F' + i, 'F', 3, 5, 1+i%3);q.vet=i%2==0;S.players.push(q)} for (let i = 0; i < 5; i++) {const q=T.mk('M' + i, 'M', 3, 5, 1+i%3);q.vet=i%2==1;S.players.push(q)}
  S.courts = 2; S.courtNames = ['1','2']; S.counts = Object.assign({ WD: 0, XD: 0, MD: 0, SD: 0, ANY: 0, AUTO: 0, PAIR: 0, SW: 0, SM: 0, S: 0 },cfg.counts); S.plan = []; S.games=Object.values(cfg.counts).reduce((a,b)=>a+b,0); T.buildPlan(); if(cfg.per){S.per=true;S.plan=cfg.per.map(t=>({type:t,mode:''}))}
  const g = T.generate(); const ty=g.rounds.flatMap(r=>r.games.map(q=>q.type)); const bad=g.rounds.flatMap(r=>r.games).filter(q=>{const gs=[...q.A,...q.B].map(id=>g.ps[id].g);return q.type==='XD'&&(g.ps[q.A[0]].g===g.ps[q.A[1]].g||g.ps[q.B[0]].g===g.ps[q.B[1]].g)||q.type==='WD'&&gs.some(x=>x!=='F')||q.type==='MD'&&gs.some(x=>x!=='M')}).length;
  const ids=g.rounds.map(r=>new Set([...r.games.flatMap(q=>[...q.A,...q.B]),...r.rest]).size);
  return {ty:ty.join(','),bad,fair:g.fair,ids:ids.join(',')} }, cfg);
 console.log(JSON.stringify(r));
}
await b.close();
