import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await (await b.newContext()).newPage();
await p.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ path: `/home/claude/e2e/fb/package/${r.request().url().split('/').pop()}`, contentType: 'application/javascript' }));
await p.goto('http://127.0.0.1:5173/index.html?emu=1'); await p.waitForFunction(() => window.__T);
const [a, c] = await p.evaluate(() => [window.__T.avBody({ name: 'c0', ci: 0 }), window.__T.avBody({ name: 'c8', ci: 8 })]);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" fill="#dfe6ff"/>
<path d="M0 440H512" stroke="#fff" stroke-width="10" opacity=".9"/><path d="M256 440V512" stroke="#fff" stroke-width="10" opacity=".9"/>
<g transform="translate(-6 96) scale(5.7)">${a}</g>
<g transform="translate(158 96) scale(5.7)">${c}</g>
<g transform="translate(414 100)"><circle r="40" fill="#d8e85a"/><path d="M-36 -24c18 10 22 38 0 50" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M36 -24c-18 10-22 38 0 50" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/></g>
</svg>`;
writeFileSync('/home/claude/tennis-bracket/app/icon.svg', svg);
await b.close();
