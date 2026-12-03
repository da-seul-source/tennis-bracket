import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const svg = readFileSync('/home/claude/tennis-bracket/app/icon.svg', 'utf8');
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage();
for (const [n, f] of [[180, 'apple-touch-icon.png'], [192, 'icon-192.png'], [512, 'icon-512.png'], [32, 'favicon-32.png']]) {
  await p.setViewportSize({ width: n, height: n });
  await p.setContent(`<html><body style="margin:0">${svg.replace('<svg ', `<svg width="${n}" height="${n}" `)}</body></html>`);
  await p.screenshot({ path: '/home/claude/tennis-bracket/app/' + f, omitBackground: false });
}
// 미리보기: 아이폰 홈 화면처럼 둥근 모서리로
await p.setViewportSize({ width: 360, height: 220 });
await p.setContent(`<html><body style="margin:0;background:linear-gradient(#9bb3d6,#c9b8d8);display:flex;gap:28px;align-items:center;justify-content:center;height:220px;font-family:sans-serif">
${[120, 60].map(s => `<div style="text-align:center;color:#fff;font-size:13px"><img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" style="width:${s}px;height:${s}px;border-radius:${s * .225}px;display:block;margin:0 auto 6px;box-shadow:0 4px 12px #0003">대진메이커</div>`).join('')}</body></html>`);
await p.screenshot({ path: '/tmp/icon-preview.png' });
await b.close();
