// usage: node shot.js <baseUrl> <outDir> [w] [h]
const { chromium } = require('playwright');
const [base, out, W = 390, H = 844] = process.argv.slice(2);
const fs = require('fs'); fs.mkdirSync(out, { recursive: true });
const _src = fs.readFileSync((process.env.UA_AUDIT || '../bao-cao-qc-an-ha/kiem_tra/ui_audit.js'), 'utf8');
const AUDIT = new Function('return (' + _src.slice(_src.indexOf('const AUDIT=') + 12, _src.indexOf('const RX=')).trim().replace(/;$/, '') + ')')();
const EMO = () => { const rx = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{2712}\u{2715}-\u{27BF}\u{2300}-\u{23FF}]/u, o = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while (n = w.nextNode()) { const e = n.parentElement; if (!e || /SCRIPT|STYLE|OPTION/.test(e.tagName)) continue; const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; if (rx.test(n.textContent)) o.push(n.textContent.trim().slice(0, 30)); } return o; };
const LT44 = () => { const o = []; document.querySelectorAll('button,select,input:not([type=checkbox]):not([type=hidden]),textarea,[role=button]').forEach(e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); if (!r.width || !r.height || s.visibility === 'hidden') return; if (r.height < 40 || r.width < 40) o.push((e.id || e.className || e.tagName) + ':' + (e.innerText || '').trim().slice(0, 14) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); }); return o; };
const REP = [];
const day = 864e5, now = Date.now();
const sid = (ago) => { const d = new Date(now - ago * day), p = n => String(n).padStart(2, '0'); return 'SP' + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + p(d.getHours()) + p(d.getMinutes()) + p(Math.floor(Math.random() * 60)) + Math.floor(Math.random() * 900 + 100); };
const descs = ['Mối hàn chưa mài nhẵn, còn xỉ hàn tại bản mã', 'Sơn lót thiếu độ dày, bong tróc mép', 'Lỗ bu lông lệch tâm 3mm so với bản vẽ', 'Thiếu số heat trên cấu kiện', '', 'Cong vênh cánh dầm vượt dung sai cho phép theo tiêu chuẩn AWS D1.1, cần nắn lại'];
function items(n, seed) { const a = []; for (let i = 1; i <= n; i++) { const cl = (i * 7 + seed) % 3 === 0; const s = sid((i * 3 + seed) % 15);
  a.push({ no: i, sid: s, section: String(14 + ((i + seed) % 4)), part: 'TED10' + (10 + i), description: descs[(i + seed) % descs.length], status: cl ? 'Closed' : 'Open', inspector: i % 2 ? 'QC 1' : 'QC 2', remarks: i % 4 === 0 ? 'X1 - Khu A' : '', severity: ['', 'Nhẹ', 'Nặng', 'Nghiêm trọng'][i % 4], assignee: i % 3 ? 'Tổ hàn A' : '', due: i % 5 === 0 ? '2026-11-20' : '', photoIds: ['b' + i, 'b' + i + 'x'].concat(cl ? ['a' + i] : []), afterIds: cl ? ['a' + i] : [] }); } return a; }
const DATA = { BISON: items(23, 1), VIOLA: items(9, 2), GREGORY: items(14, 3) };
const tree = {}; Object.keys(DATA).forEach(p => { tree[p] = {}; DATA[p].forEach(it => { (tree[p][it.section] = tree[p][it.section] || []).push(it.part); }); });
function reply(b) {
  const p = b.proj || 'BISON';
  switch (b.action) {
    case 'plPing': return { ok: true, server: 'V61', acts: ['plProjects', 'dashAll', 'punchFixImgProj', 'plDiag', 'plSelfTest', 'plCreateProject'], colMapOk: true };
    case 'plProjects': return { ok: true, projects: Object.keys(DATA).map(n => ({ name: n, tabFound: true })) };
    case 'listCatalog': return { ok: true, projects: Object.keys(DATA), tree, descs: ['Mối hàn chưa đạt', 'Sơn bong tróc', 'Sai kích thước'], descg: [] };
    case 'listSimple': return { ok: true, items: DATA[p] || [], pendingImgN: p === 'BISON' ? 2 : 0 };
    case 'dashAll': { const r = {}; Object.keys(DATA).forEach(k => r[k] = { items: DATA[k], at: now }); return { ok: true, results: r, pending: [], at: now }; }
    case 'listOpenPunch': return { ok: true, items: (DATA[p] || []).filter(x => x.status === 'Open').map(x => ({ punchId: x.sid, itemNo: 'No.' + x.no, simple: true, workshop: x.section, vendor: x.part, description: x.description, inspector: x.inspector, severity: x.severity, assignee: x.assignee, due: x.due, photoIds: x.photoIds })) };
    default: return { ok: true };
  }
}
const svg = (c) => `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="150"><rect width="200" height="150" fill="${c}"/><path d="M0 110 L60 60 L110 100 L150 70 L200 120 V150 H0Z" fill="#0006"/></svg>`;
(async () => {
  const br = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const ctx = await br.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, permissions: ['camera'] });
  const page = await ctx.newPage(); const errs = [];
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) errs.push(m.text()); });
  page.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  await page.route('**/*', (r) => { const u = r.request().url();
    if (u.includes('script.google.com')) { let b = {}; try { b = JSON.parse(r.request().postData() || '{}'); } catch (e) { } return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(reply(b)) }); }
    if (u.includes('drive.google.com/thumbnail')) return r.fulfill({ status: 200, contentType: 'image/svg+xml', body: svg(/id=a/.test(u) ? '#3f8f5a' : '#8f6a3f') });
    if (u.startsWith(base)) return r.continue();
    return r.abort(); });
  await page.addInitScript(() => { try { if (!localStorage.getItem('pl_iUser')) { localStorage.setItem('pl_iUser', 'QC 1'); localStorage.setItem('pl_proj', 'BISON'); } } catch (e) { } });
  await page.goto(base + 'index.html'); await page.waitForTimeout(2500);
  const shot = async (n, full) => { await page.waitForTimeout(500); await page.screenshot({ path: out + '/' + n + '.png', fullPage: !!full }); const a = await page.evaluate(AUDIT), e = await page.evaluate(EMO), l = await page.evaluate(LT44); const ov = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1); REP.push({ n, c: a.n, contrast: a.contrast, noLabel: a.noLabel, noName: a.noName, emoji: e, lt: l, hscroll: ov }); };
  await shot('01_home');
  await page.evaluate(() => { const d = document.getElementById('setMore'); if (d) d.open = true; }); await shot('02_home_settings', true);
  await page.evaluate(() => { const d = document.getElementById('setMore'); if (d) d.open = false; });
  await page.evaluate(() => openReport()); await page.waitForTimeout(1500); await shot('03_report');
  await page.evaluate(() => document.getElementById('rpMoreBtn').click()); await shot('04_report_more');
  await page.evaluate(() => { const x = document.querySelector('#rpMore [data-shclose]'); if (x) x.click(); hideReport(); });
  await page.evaluate(() => openDash()); await page.waitForTimeout(1500); await shot('05_dash'); 
  await page.evaluate(() => { document.querySelector('#dashBody').scrollTop = 700; }); await shot('06_dash2');
  await page.evaluate(() => hideDash());
  await page.evaluate(() => openCloseList()); await page.waitForTimeout(1500); await shot('07_close');
  await page.evaluate(() => hideCloseList());
  await page.evaluate(() => startNoPhoto()); await page.waitForTimeout(800); await shot('08_form');
  await page.evaluate(() => { const f = document.querySelector('#form'); f.scrollTop = 600; }); await shot('09_form2');
  await page.evaluate(() => { try { discardDraft && (window.confirm = () => true, discardDraft()); } catch (e) { } });
  await page.evaluate(() => { try { openQueue(); } catch (e) { } }); await shot('10_queue');
  await page.evaluate(() => hideQueue());
  await page.evaluate(() => { openReport(); }); await page.waitForTimeout(1200);
  await page.evaluate(() => { const b = document.querySelector('.cardMore'); if (b) b.click(); }); await shot('11_card_more');
  await page.evaluate(() => { document.querySelectorAll('.ovl').forEach(o => { if (o.id !== 'rpMore') o.remove(); }); const b = document.querySelector('[data-close]'); if (b) b.click(); }); await page.waitForTimeout(600); await shot('12_close_pick');

  await page.evaluate(() => { document.querySelectorAll('.ovl').forEach(o => { if (o.id !== 'rpMore') o.remove(); }); hideReport(); });
  page.on('dialog', d => d.accept());
  await page.evaluate(() => startNoPhoto()); await page.waitForTimeout(400);
  await page.evaluate(() => { document.getElementById('fSec').value = '16'; document.getElementById('fPart').value = 'TED1099'; document.getElementById('fSDesc').value = 'Mối hàn chưa mài nhẵn'; submitForm(); }); await page.waitForTimeout(2500);
  await page.evaluate(() => { backToCam(); }); await page.waitForTimeout(400); await page.evaluate(() => openQueue()); await shot('13_queue_items');
  await page.evaluate(() => hideQueue()); await page.evaluate(() => startSimple()); await page.waitForTimeout(2500); await shot('14_cam');
  await page.evaluate(() => snap()); await page.waitForTimeout(1200); await page.evaluate(() => openForm()); await shot('15_form_photo');
  fs.writeFileSync(out + '/audit.json', JSON.stringify(REP, null, 1));
  REP.forEach(r => console.log(r.n, JSON.stringify(r.c), 'emoji', r.emoji.length, 'lt40', r.lt.length, r.hscroll ? 'HSCROLL' : ''));
  console.log('console errors:', errs.length, errs.slice(0, 8));
  await br.close();
})();
