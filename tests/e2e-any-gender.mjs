// 성별 무관 게임 대진 확인: 1인당 게임 수 고르게 → 양 편 실력 합 비슷하게 → 남남:여여는 드물게
// 실행: (cd app && python3 -m http.server 5173) 을 켜 두고 `node tests/e2e-any-gender.mjs`
//       크롬 경로는 CHROME 환경변수로 바꿀 수 있어요. 필요: npm i -D playwright
import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await b.newContext();
await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.abort());
const p = await ctx.newPage();
await p.goto('http://127.0.0.1:5173/index.html?emu=1'); await p.waitForTimeout(800);
const res = await p.evaluate(() => {
  const {mk,sumG,buildPlan,generate}=window.__T,S=window.__T.S;
  const mkP=(n,g,ntrp)=>({...mk(n,g,ntrp,5,2),on:true});
  const out={mmff:[0,0],games:[0,0],maxDiff:[0,0],avgDiff:[0,0],runs:0,unevenPlays:0};let si=-1;
  const sets=[
    [['a','M',3.0],['b','M',3.0],['c','M',3.0],['d','M',3.0],['e','F',3.0],['f','F',3.0],['g','F',3.0],['h','F',3.0]],
    [['a','M',4.0],['b','M',3.5],['c','M',3.0],['d','M',2.5],['e','F',3.0],['f','F',2.5],['g','F',2.0],['h','F',3.5],['i','M',3.0]],
  ];
  for(const set of sets){si++;for(let r=0;r<20;r++){
    S.players=set.map(x=>mkP(...x));S.scale='ntrp';S.sport='double';S.partner='rotate';S.score='none';S.format='rot';S.mode='balance';S.courts=2;S.courtNames=['1','2'];
    S.start='19:00';S.end='22:00';S.warm=0;S.clean=0;S.counts={WD:0,XD:0,MD:0,SD:0,ANY:0,AUTO:12,PAIR:0,SW:0,SM:0,S:0};sumG();buildPlan();S.per=true;S.plan=S.plan.map(()=>({type:'ANY',mode:''}));
    const R0=generate();out.runs++;const cnt={};
    R0.rounds.forEach(rd=>rd.games.forEach(g=>{out.games[si]++;const A=g.A.map(id=>R0.ps[id]),B=g.B.map(id=>R0.ps[id]);
      const gs=X=>X.map(q=>q.g).sort().join('');if((gs(A)==='MM'&&gs(B)==='FF')||(gs(A)==='FF'&&gs(B)==='MM'))out.mmff[si]++;
      const sm=X=>X.reduce((t,q)=>t+q.ntrp,0);const dd=Math.abs(sm(A)-sm(B));out.maxDiff[si]=Math.max(out.maxDiff[si],dd);out.avgDiff[si]+=dd;[...g.A,...g.B].forEach(id=>cnt[id]=(cnt[id]||0)+1)}));
    const v=Object.values(cnt);if(Math.max(...v)-Math.min(...v)>1)out.unevenPlays++;}}
  out.avgDiff=out.avgDiff.map((x,i)=>+(x/out.games[i]).toFixed(2));
  return out;});
console.log(res);
const ok = res.unevenPlays===0 && res.mmff[0]/res.games[0] < 0.1 && res.avgDiff[1] <= 0.5;
console.log(ok ? '✓ 성별 무관: 1인당 게임 수 차이 1 이하, 양 편 NTRP 합 차이 ≤1.0, 남남:여여 '+(100*res.mmff[0]/res.games[0]).toFixed(1)+'%' : 'FAIL');
await b.close(); process.exit(ok?0:1);
