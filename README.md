# Dashboard Ekosistem Huller Area Jember

Next.js + Recharts. Data awal (85 huller, sheet "Rekap (3)") otomatis diimpor saat pertama dibuka.
Penyimpanan bersama memakai **Upstash Redis dari Vercel Storage** (tanpa Supabase, tanpa SQL).

## Langkah 1 — Upload ke GitHub
Ekstrak zip, upload semua isinya ke repository (jangan upload `node_modules`).
Terminal: `git init && git add . && git commit -m "init" && git remote add origin <URL> && git push -u origin main`

## Langkah 2 — Deploy ke Vercel
vercel.com → Add New → Project → pilih repository → Deploy.

## Langkah 3 — Aktifkan penyimpanan (agar data tersimpan di semua perangkat)
1. Di Vercel, buka project → tab **Storage** → **Create Database** → pilih **Upstash (Redis)** → paket Free → Create → **Connect to Project** (centang semua environment).
2. Variabel `KV_REST_API_URL` dan `KV_REST_API_TOKEN` terisi otomatis.
3. Buka **Deployments** → titik tiga di deployment terbaru → **Redeploy**.
4. Buka web: banner kuning "Mode lokal" hilang, berarti data tersimpan di server dan sama di laptop maupun HP.

Catatan: impor data awal hanya terjadi sekali, saat database masih kosong.

## Logika KPI (versi revisi)
- Wallet Share Terkini = Wallet Share Awal + Uplift Balance.
- Potensi Uplift Tersisa = Wallet Size − Wallet Share Terkini.
- % Achievement = Wallet Share Terkini ÷ Wallet Size × 100%.
- Perhitungan Area dan Cabang menggunakan total nominal, bukan rata-rata persentase per Huller.
- Pada form, PIC mengisi Wallet Share Awal dan Uplift Balance sebagai tambahan. Jangan memasukkan angka Wallet Share Terkini ke kolom Wallet Share Awal, karena akan menyebabkan uplift terhitung dua kali.
- Validasi menolak jika Wallet Share Awal + Uplift Balance melebihi Wallet Size.
- Dashboard tidak memakai kategori penilaian baik/kurang. Fokus utama adalah angka % Achievement.
- Master cabang berisi 43 kode dan nama cabang dari Sheet1 Excel; cabang tanpa Huller tetap muncul di Branch Performance dan form input.
- Histori: setiap simpan/hapus dicatat di Redis (`huller:log`); data lama tidak ditimpa. Tampilan perbandingan mingguan belum dibuat.

## Data yang perlu divalidasi
Kode 14305 "Probolinggo" (lokasi Lumajang), 14307 "Banyuwangi" (lokasi Jember), 14371 "Probolinggo Tongas" (lokasi Jember), dan kode 14308 punya satu huller berlokasi Bondowoso. Nama 14 cabang lain belum ada di data.

## Keamanan
Versi prototype terbuka untuk siapa pun yang punya link. Sebelum data CIF asli dipakai luas, tambahkan login dan batasi akses (Vercel Password Protection / SSO).


## Interpretasi KPI
% Achievement menunjukkan porsi Wallet Size yang sudah dikelola Bank Mandiri setelah memperhitungkan tambahan Uplift Balance. Ini merupakan indikator penetrasi/penguasaan wallet. Untuk mengukur sustainability dana organik, simpan snapshot Wallet Share Terkini per minggu/bulan dan bandingkan antarperiode; satu angka achievement saja belum membuktikan dana bertahan.
