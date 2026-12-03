// node compare.js <baseA> <baseB> — cung du lieu gia, so ket qua hien thi / gui di giua 2 ban app
const { chromium } = require('playwright');
const day = 864e5, T0 = new Date(); T0.setHours(9, 0, 0, 0); const now = +T0;
let seq = 0; const p2 = n => String(n).padStart(2, '0');
const sid = (ago) => { const d = new Date(now - ago * day); seq++; return 'SP' + String(d.getFullYear()).slice(2) + p2(d.getMonth() + 1) + p2(d.getDate()) + p2(d.getHours()) + p2(d.getMinutes()) + p2(seq % 60) + (100 + seq); };
const descs = ['Mối hàn chưa mài nhẵn, còn xỉ hàn tại bản mã', 'Sơn lót thiếu độ dày <b>bong</b> tróc', "Lỗ bu lông lệch tâm 3mm 'so' với bản vẽ", 'Thiếu số heat', '', 'Cong vênh cánh dầm vượt dung sai cho phép theo tiêu chuẩn AWS D1.1'];
function items(n, seed) { const a = []; for (let i = 1; i <= n; i++) { const cl = (i * 7 + seed) % 3 === 0;
  a.push({ no: i, sid: sid((i * 3 + seed) % 15), section: i % 9 === 0 ? '' : String(14 + ((i + seed) % 4)), part: 'TED10' + (10 + i), description: descs[(i + seed) % descs.length], status: cl ? 'Closed' : 'Open', inspector: i % 2 ? 'QC 1' : 'QC 2', remarks: i % 4 === 0 ? 'X1 - Khu A' : '', severity: ['', 'Nhẹ', 'Nặng', 'Nghiêm trọng'][i % 4], assignee: i % 3 ? 'Tổ hàn A' : '', due: i % 5 === 0 ? '2026-11-20' : '', photoIds: ['b' + i, 'b' + i + 'x'].concat(cl ? ['a' + i] : []), afterIds: cl ? ['a' + i] : [] }); } return a; }
const DATA = { BISON: items(47, 1), VIOLA: items(9, 2), GREGORY: items(14, 3) };
const tree = {}; Object.keys(DATA).forEach(p => { tree[p] = {}; DATA[p].forEach(it => { if (it.section) (tree[p][it.section] = tree[p][it.section] || []).push(it.part); }); });
function reply(b) { const p = b.proj || 'BISON';
  switch (b.action) {
    case 'plPing': return { ok: true, server: 'V61', acts: ['plProjects', 'dashAll', 'punchFixImgProj', 'plDiag', 'plSelfTest', 'plCreateProject'], colMapOk: true };
    case 'plProjects': return { ok: true, projects: Object.keys(DATA).map(n => ({ name: n, tabFound: true })) };
    case 'listCatalog': return { ok: true, projects: Object.keys(DATA), tree, descs: ['Mối hàn chưa đạt', 'Sơn bong tróc', 'Sai kích thước'], descg: [] };
    case 'listSimple': return { ok: true, items: DATA[p] || [], pendingImgN: p === 'BISON' ? 2 : 0 };
    case 'dashAll': { const r = {}; Object.keys(DATA).forEach(k => r[k] = { items: DATA[k], at: now }); return { ok: true, results: r, pending: [], at: now }; }
    case 'listOpenPunch': return { ok: true, items: (DATA[p] || []).filter(x => x.status === 'Open').map(x => ({ punchId: x.sid, itemNo: 'No.' + x.no, simple: true, workshop: x.section, vendor: x.part, description: x.description, inspector: x.inspector, severity: x.severity, assignee: x.assignee, due: x.due, photoIds: x.photoIds })) };
    default: return { ok: true, sid: 'SPNEW', no: 99 }; } }
const strip = (h) => h.replace(/<span class="uxi"[^>]*>.*?<\/svg><\/span>/g, '').replace(/\salt="Ảnh"/g, '').replace(/\s(tabindex|role|aria-label|aria-expanded)="[^"]*"/g, '');
async function run(base) {
  const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); const errs = [], sent = [];
  page.on('pageerror', e => errs.push(e.message)); page.on('dialog', d => d.accept());
  await page.route('**/*', (r) => { const u = r.request().url();
    if (u.includes('script.google.com')) { let b = {}; try { b = JSON.parse(r.request().postData() || '{}'); } catch (e) { }
      /* pl-v59: punchFixImg la lenh app TU goi de lay anh dan tay (co chu y, kiem rieng o kiem_v59.js) → khong tinh vao phep so */
      if (!/^(plPing|plProjects|listCatalog|listSimple|dashAll|listOpenPunch|punchFixImg)$/.test(b.action)) { const c = Object.assign({}, b); delete c.deviceId; delete c.reqId; delete c.id; delete c.t; delete c.sid; delete c.clientTs; sent.push(c); }
      return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(reply(b)) }); }
    if (u.startsWith(base)) return r.continue(); return r.abort(); });
  await page.addInitScript(() => { try { if (!localStorage.getItem('pl_iUser')) { localStorage.setItem('pl_iUser', 'QC 1'); localStorage.setItem('pl_proj', 'BISON'); } } catch (e) { } window.print = () => { }; navigator.share = undefined; });
  await page.goto(base + 'index.html'); await page.waitForTimeout(3000);
  const R = {};
  R.kpiHome = await page.evaluate(() => ['stOpen', 'stClose', 'stAll'].map(i => document.getElementById(i).textContent).join('/'));
  await page.evaluate(() => openReport()); await page.waitForTimeout(1500);
  R.rpTitle = await page.evaluate(() => document.getElementById('rpTitle').textContent.replace(/[^\p{L}\p{N}\s()\/—·.]/gu, '').trim());
  R.rpCards = await page.evaluate(() => [...document.querySelectorAll('#reportBody .pitem')].map(e => e.innerText.replace(/\s+/g, ' ').replace(/[^\p{L}\p{N}\s.·—\/:>()-]/gu, '').replace(/\s+/g, ' ').trim()));
  R.rpImgs = await page.evaluate(() => document.querySelectorAll('#reportBody img').length);
  await page.evaluate(() => printReport()); await page.waitForTimeout(500);
  R.print = strip(await page.evaluate(() => { const b = document.getElementById('printBox'); return b ? b.innerHTML : 'NO PRINTBOX'; }));
  // loc dang mo + section
  await page.evaluate(() => { document.getElementById('rpSt').value = 'open'; rpPage = 1; renderReport(); });
  R.rpOpenTitle = await page.evaluate(() => document.getElementById('rpTitle').textContent.replace(/[^\p{L}\p{N}\s()\/—·.]/gu, '').trim());
  await page.evaluate(() => { document.getElementById('rpSt').value = ''; hideReport(); openDash(); }); await page.waitForTimeout(1500);
  R.dash = await page.evaluate(() => document.getElementById('dashBody').innerText.replace(/[^\p{L}\p{N}\s.·—\/:%>()≤-]/gu, '').replace(/\s+/g, ' ').replace(/Cập nhật \d\d:\d\d/, 'Cập nhật').trim());
  R.sum = await page.evaluate(() => dashSummary('BISON', DASH.BISON.items));
  await page.evaluate(() => hideDash());
  await page.evaluate(() => openCloseList()); await page.waitForTimeout(1200);
  /* pl-v58: nhan 'DANG MO' tren man Loi dang mo da an co chu y (ca danh sach deu dang mo) → bo khoi phep so */
  R.close = await page.evaluate(() => [...document.querySelectorAll('#closeBody .pitem')].map(e => e.innerText.replace(/ĐANG MỞ/g, '').replace(/[^\p{L}\p{N}\s.·—\/:>()-]/gu, '').replace(/\s+/g, ' ').trim()));
  await page.evaluate(() => hideCloseList());
  // ghi 1 muc khong anh, co dien phan "Xu ly"
  await page.evaluate(() => startNoPhoto()); await page.waitForTimeout(600);
  await page.evaluate(() => { const set = (i, v) => { const e = document.getElementById(i); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    set('fSec', '16'); set('fPart', 'TED1099'); set('fSDesc', 'Kiểm thử v58'); set('fSev', 'Nặng'); set('fDue', '2026-12-31'); set('fAsg', 'Tổ hàn A'); set('fRem', 'ghi chú'); });
  await page.evaluate(() => submitForm()); await page.waitForTimeout(3500);
  R.sent = sent;
  R.errs = errs; await br.close(); return R; }
(async () => { const [a, b] = process.argv.slice(2); const A = await run(a), B = await run(b); let bad = 0;
  for (const k of Object.keys(A)) { const x = JSON.stringify(A[k]), y = JSON.stringify(B[k]); const ok = x === y; if (!ok) bad++;
    console.log((ok ? 'KHOP ' : 'LECH ') + k + ' (' + x.length + ' ký tự)'); if (!ok) { let i = 0; while (i < x.length && x[i] === y[i]) i++; console.log('   A: ' + x.slice(Math.max(0, i - 60), i + 120) + '\n   B: ' + y.slice(Math.max(0, i - 60), i + 120)); } }
  console.log('A sent:', A.sent.length, 'kpi', A.kpiHome, '| rp', A.rpTitle, '| cards', A.rpCards.length, 'imgs', A.rpImgs, '| print', A.print.length, '| errs', A.errs.length, B.errs.length);
  console.log(bad ? 'CO LECH: ' + bad : 'LECH 0'); process.exit(bad ? 1 : 0); })();
