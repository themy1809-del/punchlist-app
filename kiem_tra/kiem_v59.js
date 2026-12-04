// node kiem_tra/kiem_v59.js <base>/ — pl-v59: app TU lay anh dan tay (may chu gia)
const { chromium } = require('playwright');
const base = process.argv[2];
async function run(acts, partialRounds, failMode) {
  const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); const page = await ctx.newPage();
  const errs = [], fix = []; let pend = 2, left = partialRounds; page.on('pageerror', e => errs.push(e.message)); page.on('dialog', d => d.accept());
  const items = [1, 2, 3].map(i => ({ no: i, sid: 'SP26120109000' + i, section: '16', part: 'TED' + i, description: 'Lỗi ' + i, status: 'Open', photoIds: i === 3 ? ['b3'] : [], pendingImg: i < 3 && pend > 0 }));
  await page.route('**/*', r => { const u = r.request().url();
    if (u.includes('script.google.com')) { let b = {}; try { b = JSON.parse(r.request().postData() || '{}'); } catch (e) { } let o = { ok: true };
      if (b.action === 'plPing') o = { ok: true, server: 'V61', acts };
      else if (b.action === 'plProjects') o = { ok: true, projects: [{ name: 'BISON', tabFound: true }] };
      else if (b.action === 'listCatalog') o = { ok: true, projects: ['BISON'], tree: { BISON: { 16: ['TED1'] } }, descs: [], descg: [] };
      else if (b.action === 'listSimple') o = { ok: true, items, pendingImgN: pend };
      else if (b.action === 'punchFixImg') { fix.push({ proj: b.proj, useProj: b.useProj, sheet: b.sheet }); if (failMode) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, rows: 0, saved: 0, skipped: 5, failed: ['Dòng 12: không đọc được ảnh trong ô <b>'], partial: false }) }); if (left > 0) { left--; o = { ok: true, rows: 1, saved: 1, skipped: 0, failed: [], partial: true }; pend = 1; } else { o = { ok: true, rows: pend, saved: pend, skipped: 0, failed: [], partial: false }; pend = 0; } }
      return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) }); }
    if (u.startsWith(base)) return r.continue(); return r.abort(); });
  await page.addInitScript(() => { try { if (!localStorage.getItem('pl_iUser')) { localStorage.setItem('pl_iUser', 'QC 1'); localStorage.setItem('pl_proj', 'BISON'); } } catch (e) { } });
  await page.goto(base + 'index.html'); await page.waitForTimeout(5000);
  const homeCalls = fix.length;
  await page.evaluate(() => openReport()); await page.waitForTimeout(2500);
  const note = await page.evaluate(() => !!document.querySelector('#reportBody .rpimg'));
  const noteTxt = await page.evaluate(() => { const e = document.querySelector('#reportBody .rpimg'); return e ? e.innerText : ''; });
  let dlg = ''; page.on('dialog', d => { dlg = d.message(); }); await page.evaluate(() => { const b = document.querySelector('#reportBody .rpimg button'); if (b) b.click(); }); await page.waitForTimeout(300);
  await page.evaluate(() => loadReport()); await page.waitForTimeout(1500);
  await br.close(); return { fix, homeCalls, note, noteTxt, dlg, errs, pend };
}
(async () => { let fail = 0; const T = (n, ok, x) => { if (!ok) fail++; console.log((ok ? 'DAT  ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
  let r = await run(['plProjects', 'dashAll', 'punchFixImgProj'], 0);
  T('máy chủ mới: tự gọi lấy ảnh ngay từ trang chủ, đúng dự án', r.homeCalls === 1 && r.fix[0].proj === 'BISON' && r.fix[0].useProj === 1 && !r.fix[0].sheet, JSON.stringify(r.fix));
  T('lấy xong: dòng nhắc "ảnh dán chưa đồng bộ" biến mất', !r.note && r.pend === 0);
  T('không gọi lặp (tải lại báo cáo trong 10 phút)', r.fix.length === 1, 'số lần gọi ' + r.fix.length);
  T('0 lỗi JS', r.errs.length === 0, r.errs.join('|'));
  r = await run(['plProjects', 'dashAll', 'punchFixImgProj'], 5);
  T('còn dở (partial): tối đa 3 đợt / lần', r.fix.length === 3, 'số lần gọi ' + r.fix.length);
  r = await run(['plProjects', 'dashAll'], 0);
  T('máy chủ cũ (không hỗ trợ): KHÔNG tự gọi, vẫn hiện dòng nhắc', r.fix.length === 0 && r.note);
  r = await run(['plProjects', 'dashAll', 'punchFixImgProj'], 0, true);
  T('máy chủ không lấy được ảnh: dòng nhắc nói rõ lý do máy chủ trả về', /CHƯA lấy được: Dòng 12: không đọc được ảnh trong ô <b>/.test(r.noteTxt), r.noteTxt);
  T('nút Chi tiết: liệt kê dòng không lấy được + bản máy chủ', /Không lấy được \(1\)/.test(r.dlg) && /Dòng 12/.test(r.dlg) && /V61/.test(r.dlg), r.dlg.replace(/\n/g, ' / '));
  T('lý do được hiện dạng chữ (không chèn HTML), 0 lỗi JS', r.errs.length === 0, r.errs.join('|'));
  console.log(fail ? 'CO ' + fail + ' FAIL' : 'DAT HET'); process.exit(fail ? 1 : 0); })();
