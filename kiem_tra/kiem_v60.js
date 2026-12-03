// node kiem_tra/kiem_v60.js <base>/ — pl-v60: bo man Dong hang loat · gui tu RAM khi may khong luu duoc · bo anh goc sau khi may chu nhan (may chu gia)
const { chromium } = require('playwright');
const base = process.argv[2];
(async () => { const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); const page = await ctx.newPage();
  const errs = [], posts = []; let sheet = []; page.on('pageerror', e => errs.push(e.message)); page.on('dialog', d => d.accept());
  await page.route('**/*', r => { const u = r.request().url();
    if (u.includes('script.google.com')) { let b = {}; try { b = JSON.parse(r.request().postData() || '{}'); } catch (e) { } let o = { ok: true };
      if (b.action === 'plPing') o = { ok: true, server: 'V61', acts: ['plProjects'] };
      else if (b.action === 'plProjects') o = { ok: true, projects: [{ name: 'BISON', tabFound: true }] };
      else if (b.action === 'listCatalog') o = { ok: true, projects: ['BISON'], tree: { BISON: { 16: ['TED1'] } }, descs: [], descg: [] };
      else if (b.action === 'listSimple') o = { ok: true, items: sheet };
      else if (b.action === 'punchSimple') { posts.push(b); o = { ok: true, id: 'SPSRV' + posts.length, no: posts.length }; }
      return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) }); }
    if (u.startsWith(base)) return r.continue(); return r.abort(); });
  await page.addInitScript(() => { try { if (!localStorage.getItem('pl_iUser')) { localStorage.setItem('pl_iUser', 'QC 1'); localStorage.setItem('pl_proj', 'BISON'); } } catch (e) { } });
  await page.goto(base + 'index.html'); await page.waitForTimeout(3000);
  let fail = 0; const T = (n, ok, x) => { if (!ok) fail++; console.log((ok ? 'DAT  ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
  const hasImg = b => JSON.stringify(b).indexOf('ANHGOC') >= 0;
  const rec = id => page.evaluate(async id => { const r = await idbGet('entries', id); return r ? { up: r.up, seen: r.seen, b64: (r.photos || []).filter(p => p.b64).length, tb: (r.photos || []).filter(p => p.tb).length } : null; }, id);
  // 1) man Dong hang loat da bo, chuc nang them anh con nguyen
  T('đã bỏ màn Đóng hàng loạt, ô thêm ảnh vẫn còn', await page.evaluate(() => typeof openBulk === 'undefined' && typeof bulkClose === 'undefined' && !document.getElementById('bulk') && !!document.getElementById('addPhotoFile') && typeof resetProjectState === 'function'));
  await page.evaluate(() => { resetProjectState(); }); T('đổi dự án (resetProjectState) không lỗi', errs.length === 0, errs.join('|'));
  // 2) gui binh thuong: con anh goc cho toi khi THAY tren Sheet
  const id1 = await page.evaluate(() => { MODE = 'simple'; NOPHOTO = false; DRAFT_PROJ = 'BISON'; draft = [{ b64: 'ANHGOC1', tb: 'NHO1' }]; queueEntry({ type: 'simple', fields: { section: '16', part: 'TED1', description: 'kiểm v60' } }); return entries[0].id; });
  await page.evaluate(() => pump(true)); await page.waitForTimeout(2500);
  let r1 = await rec(id1); T('gửi xong: máy chủ nhận ảnh gốc; máy còn giữ ảnh gốc (chưa thấy trên Sheet)', posts.length === 1 && hasImg(posts[0]) && r1 && r1.up === 1 && r1.b64 === 1, JSON.stringify(r1));
  sheet = [{ no: 1, sid: 'SPSRV1', section: '16', part: 'TED1', description: 'kiểm v60', status: 'Open', photoIds: ['x'] }];
  await page.evaluate(() => loadStats()); await page.waitForTimeout(2000);
  r1 = await rec(id1); T('đã thấy trên Sheet → bỏ ảnh gốc, giữ ảnh thu nhỏ', r1 && r1.seen === true && r1.b64 === 0 && r1.tb === 1, JSON.stringify(r1));
  // 3) may khong luu duoc → van gui tu RAM
  const id2 = await page.evaluate(() => { const _put = idbPut; window.__put = _put; idbPut = (st, rec) => st === 'entries' ? Promise.resolve(false) : _put(st, rec);
    MODE = 'simple'; DRAFT_PROJ = 'BISON'; draft = [{ b64: 'ANHGOC2', tb: 'NHO2' }]; queueEntry({ type: 'simple', fields: { section: '16', part: 'TED2', description: 'máy đầy' } }); return entries[0].id; });
  await page.waitForTimeout(300); await page.evaluate(() => pump(true)); await page.waitForTimeout(2500);
  T('máy không lưu được: mục vẫn được gửi kèm ảnh, báo đã lên Sheet', posts.length === 2 && hasImg(posts[1]) && JSON.stringify(posts[1]).indexOf('ANHGOC2') > 0 && await page.evaluate(id => { const m = entries.find(x => x.id === id); return !!m && m.up === 1 && !m._mem; }, id2));
  await page.evaluate(() => { idbPut = window.__put; });
  // 4) khoi dong lai: muc cu da gui bi lam nhe; muc CHUA gui / "xong tren may" giu nguyen anh goc
  await page.evaluate(async () => { const old = Date.now() - 3 * 864e5, ph = () => [{ b64: 'ANHGOC', tb: 'NHO' }];
    await idbPut('entries', { id: 'cu_dagui', t: old, type: 'close', fields: { _proj: 'BISON', punchId: 'p1' }, photos: ph(), up: 1, resp: { at: old } });
    await idbPut('entries', { id: 'cu_chuagui', t: old, type: 'simple', fields: { _proj: 'BISON' }, photos: ph(), up: 0, needsAction: true });
    await idbPut('entries', { id: 'cu_xongtrenmay', t: old, type: 'close', fields: { _proj: 'BISON', punchId: 'p2' }, photos: ph(), up: 1, localDone: true });
    await idbPut('entries', { id: 'moi_dagui', t: Date.now(), type: 'close', fields: { _proj: 'BISON', punchId: 'p3' }, photos: ph(), up: 1, resp: { at: Date.now() } }); });
  await page.reload(); await page.waitForTimeout(3000);
  const a = await rec('cu_dagui'), b = await rec('cu_chuagui'), c = await rec('cu_xongtrenmay'), d = await rec('moi_dagui');
  T('mục đã gửi quá 2 ngày → bỏ ảnh gốc, giữ ảnh thu nhỏ', a && a.b64 === 0 && a.tb === 1, JSON.stringify(a));
  T('mục CHƯA gửi → giữ nguyên ảnh gốc', b && b.b64 === 1, JSON.stringify(b));
  T('mục "xong trên máy" (ảnh chưa hề gửi) → giữ nguyên ảnh gốc', c && c.b64 === 1, JSON.stringify(c));
  T('mục vừa gửi (chưa quá 2 ngày, chưa đối chiếu) → giữ nguyên ảnh gốc', d && d.b64 === 1, JSON.stringify(d));
  T('hàng chờ vẫn hiện ảnh thu nhỏ của mục đã làm nhẹ', await page.evaluate(() => { openQueue(); return entries.some(m => m.id === 'cu_dagui' && m.photos.length === 1 && m.photos[0].tb === 'NHO'); }));
  T('0 lỗi JS', errs.length === 0, errs.join(' | ')); console.log(fail ? 'CO ' + fail + ' FAIL' : 'DAT HET'); await br.close(); process.exit(fail ? 1 : 0); })();
