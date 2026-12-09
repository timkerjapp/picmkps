/* Lapisan API: aturan isian, pemanggilan backend, dan backend demo. */
(function () {
  const JENIS = { PROV: 'Koordinator Pengawas Provinsi', KAB: 'Koordinator Pengawas Kab/Kota' };
  const FIELDS = ['nama', 'nip', 'wa'];
  const sq = (v) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
  const normPhone = (v) => {
    let d = String(v == null ? '' : v).replace(/[\s\-().]/g, '');
    if (d.startsWith('+62')) d = '0' + d.slice(3); else if (d.startsWith('62')) d = '0' + d.slice(2);
    return d;
  };
  /** Peringatan format (tidak menghalangi penyimpanan). */
  function checkField(field, value) {
    const v = sq(value); if (!v) return '';
    if (field === 'nip') return /^(\d{18}|-)$/.test(v.replace(/\s/g, '')) ? '' : 'NIP biasanya 18 digit angka.';
    if (field === 'wa') return /^08\d{7,12}$/.test(normPhone(v)) ? '' : 'Nomor WhatsApp biasanya diawali 08. Contoh: 081234567890';
    return '';
  }
  function clean(r) {
    const o = { prov: sq(r.prov), kab: sq(r.kab), jenis: sq(r.jenis), nama: sq(r.nama), nip: sq(r.nip).replace(/\s/g, ''), wa: normPhone(r.wa) };
    if (o.jenis !== JENIS.KAB) o.kab = 'Provinsi';
    return o;
  }
  const isEmpty = (r) => !FIELDS.some((f) => r[f]);
  const keyOf = (r) => [r.prov, r.jenis === JENIS.KAB ? r.kab : 'Provinsi', r.jenis].join('|');

  const DEMO = !(window.APP_CONFIG && APP_CONFIG.API_URL);
  async function call(action, payload) {
    const body = Object.assign({ action }, payload || {});
    if (DEMO) return demo(body);
    let res;
    try {
      const r = await fetch(APP_CONFIG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
      res = await r.json();
    } catch (e) { throw new Error('Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.'); }
    if (!res.ok) throw new Error(res.error || 'Terjadi kesalahan.');
    return res;
  }

  // ---------- Backend DEMO (localStorage) ----------
  const LS = 'pengawas_demo_v1';
  const load = (k) => { try { return JSON.parse(localStorage.getItem(LS + k)) || []; } catch (e) { return []; } };
  const store = (k, v) => localStorage.setItem(LS + k, JSON.stringify(v));
  const log = (source, action, prov, jenis, summary) => { const l = load('log'); l.push({ time: new Date().toISOString(), source, action, prov, jenis, summary }); store('log', l); };
  async function demo(req) {
    await new Promise((r) => setTimeout(r, 200));
    const fail = (m) => { throw new Error(m); };
    const auth = () => { if (req.key !== 'admin123') fail('Password admin salah.'); };
    let all = load('data');
    switch (req.action) {
      case 'getProvince': return { ok: true, records: all.filter((r) => r.prov === req.prov) };
      case 'save': {
        if (req.consent !== true) fail('Persetujuan penggunaan data wajib dicentang.');
        const recs = (req.records || []).map((r) => clean(Object.assign({}, r, { prov: req.prov }))).filter((r) => !isEmpty(r));
        const now = new Date().toISOString();
        recs.forEach((r) => { r.updated = now; r.by = 'Form'; });
        store('data', all.filter((r) => r.prov !== req.prov).concat(recs));
        log('Pengguna', 'Simpan', req.prov, '-', recs.length + ' baris data');
        return { ok: true, records: recs, savedAt: now };
      }
      case 'adminLogin': auth(); return { ok: true };
      case 'adminData': auth(); return { ok: true, records: all };
      case 'adminSave': {
        auth(); const r = clean(req.record || {}); if (isEmpty(r)) fail('Isi minimal satu kolom.');
        const ok = req.original ? keyOf(req.original) : null;
        all = all.filter((x) => keyOf(x) !== keyOf(r) && keyOf(x) !== ok);
        r.updated = new Date().toISOString(); r.by = 'Admin'; all.push(r); store('data', all);
        log('Admin', req.original ? 'Ubah' : 'Tambah', r.prov, r.jenis, r.kab + ' — ' + r.nama);
        return { ok: true, record: r };
      }
      case 'adminDelete': {
        auth(); const k = keyOf(req); const d = all.find((x) => keyOf(x) === k) || fail('Data tidak ditemukan.');
        store('data', all.filter((x) => keyOf(x) !== k)); log('Admin', 'Hapus', req.prov, req.jenis, req.kab + ' — ' + d.nama);
        return { ok: true };
      }
      case 'adminLog': auth(); return { ok: true, log: load('log').slice(-300).reverse() };
    }
    fail('Aksi tidak dikenal.');
  }
  window.PIC = { JENIS, FIELDS, DEMO, call, checkField, clean, isEmpty, keyOf, normPhone };
})();
