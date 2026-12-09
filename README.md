# Pendataan Koordinator Pengawas SMK

Aplikasi web untuk mendata **Koordinator Pengawas SMK tingkat provinsi** dan **Koordinator Pengawas SMK di setiap kabupaten/kota** (38 provinsi, 514 kab/kota).
Tampilan (frontend) di GitHub Pages, backend Google Apps Script, data di Google Spreadsheet.

| File | Fungsi |
|---|---|
| `index.html` | Halaman pengisian (tanpa login): pilih provinsi → isi Koordinator Provinsi → isi Koordinator tiap kab/kota |
| `admin.html` | Halaman admin (password): cek, ubah, tambah, hapus data; daftar yang belum terisi; riwayat; unduh Excel |
| `statistik.html` | Dasbor statistik pengisian (password admin) |
| `assets/config.js` | **Tempat menempel URL backend** |
| `assets/wilayah.js` | Daftar provinsi & kab/kota (Kepmendagri No. 300.2.2-2138 Tahun 2025) |
| `backend/Code.gs` | Kode backend Apps Script |

Jika `API_URL` di `config.js` kosong, aplikasi berjalan dalam **mode demo** (data hanya tersimpan di peramban, password admin `admin123`).

## 1. Pasang backend
1. Buat Google Spreadsheet baru, misalnya "Database Koordinator Pengawas SMK".
2. **Ekstensi → Apps Script**. Hapus isi `Code.gs`, tempel seluruh isi `backend/Code.gs`, simpan.
3. Ganti `PASSWORD_ADMIN = 'ganti-password-ini'` dengan password admin Anda.
4. Pilih fungsi **setup** → **Jalankan** → izinkan akses. Ini membuat sheet `DATA` dan `RIWAYAT`.
5. **Terapkan → Deployment baru → Aplikasi web**: Jalankan sebagai **Saya**, akses **Siapa saja**.
6. Salin URL aplikasi web (berakhiran `/exec`).

> Jika `Code.gs` diubah kemudian: **Terapkan → Kelola deployment → Edit → Versi baru → Terapkan** (URL tetap).

## 2. Hubungkan frontend
Isi `API_URL` di `assets/config.js` dengan URL tadi.

## 3. Unggah ke GitHub Pages
1. Buat repositori baru, misalnya `pendataan-pengawas-smk`.
2. **Add file → Upload files**: unggah semua file dan folder **kecuali `backend`**.
3. **Settings → Pages** → Deploy from a branch → `main` / `(root)` → Save.
4. Alamatnya:
   - Pengisian: `https://<akun>.github.io/pendataan-pengawas-smk/`
   - Admin: `.../admin.html`
   - Statistik: `.../statistik.html`

## Catatan
- Semua isian bersifat opsional; baris yang seluruhnya kosong tidak disimpan. Format nomor WhatsApp (08…) hanya diberi peringatan, tidak menghalangi penyimpanan.
- Tanpa login: siapa pun yang memegang tautan dapat melihat dan merevisi data provinsi mana pun. Setiap penyimpanan tercatat lengkap di sheet `RIWAYAT`.
- Saat menyimpan, data provinsi tersebut **diganti seluruhnya** dengan isian terbaru di layar.
- Ganti password admin: ubah `PASSWORD_ADMIN`, lalu jalankan `gantiPasswordAdmin`.
