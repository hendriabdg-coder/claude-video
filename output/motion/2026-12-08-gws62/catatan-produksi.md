# Catatan produksi · lyric video "GWS62" (Ecko Show, bait Kerusuhan–Petinggi)

- **Input:** potongan lagu 49,9 dtk + lirik 12 baris (64 kata) dari Endrich.
- **Perubahan dari pola Rap Monster** (sesuai permintaan):
  - **Tiga gaya penulisan, tiga file** (revisi 2026-12-08: nama bahasa, ekstensi, ikon, dan perintah javac/python/cargo dihapus; yang tersisa hanya gaya sintaksnya): bait 1 bergaya Java `kerusuhan` (sirene merah-biru), bait 2 bergaya Python `tanah_air` (asap + api, layar memerah di "langit memerah"), bait 3 bergaya Rust `negeri` (merah darah, ditutup `panic!("Petinggi tertawa, rakyat yang menampung duka")`). Tiap panel terbang masuk saat baitnya mulai.
  - **Efek besar-kecil**: kata di kode kecil dan kata aktif membesar sesaat; 19 kata kunci (KERUSUHAN, BINATANG, DARURAT NORMA, DIJUAL BELI, DIBAKAR, MEMERAH, BERDARAH, AMARAH, PANCASILA, DIPERKOSA, TERTAWA, DUKA, dll.) meledak jadi teks raksasa (isi/outline bergantian) dengan keterangan kecil `// file : baris`.
  - **Terminal kecil** "menjalankan" tiap file di pergantian bait (`$ run ...` → error / Traceback / panicked).
- **Sinkronisasi:** vokal dipisah (UVR-MDX), Whisper di jendela 1,4 dtk/0,1 dtk + 3 dtk/0,5 dtk, awal baris dari median + 7 koreksi manual (dibaca dari transkrip jendela 3 dtk), kata disebar per suku kata di waktu bervokal dan di-snap ke onset. 0–0,95 dtk = ad-lib (tidak ditampilkan sebagai lirik). Akurasi ±0,2–0,3 dtk.
- **Durasi video:** 51,6 dtk (lagu 49,9 dtk + kartu penutup "GWS62 · Ecko Show" tanpa suara ±1,7 dtk).
- **Hak cipta:** Endrich menyatakan sudah punya izin. Lirik bertema politik/sosial sensitif ("diperkosa", kerusuhan antarsuku) ditampilkan apa adanya sesuai lirik asli.
- **File kerja:** `motion/proyek/2026-12-08-gws62/` (align.py, linestart.py, code.py, lirik.txt, transkrip). Komposisi Remotion `Gws62`.
- **Revisi glitch (2026-12-08):** frame kotak-kotak/kedip berasal dari render Chromium paralel (`--concurrency=4`) pada layer 3D besar + blur. Render ulang `--concurrency=1` → 0 frame rusak (dicek otomatis: tidak ada frame yang beda tajam dari frame sebelum & sesudahnya; lonjakan beda terbesar turun dari 23,6 ke 12,9 = munculnya kata raksasa). Sekalian dihaluskan: sirene (fade sinus, bukan on/off), redup panel & warna tema antar bait (transisi 0,7 dtk), blur antarbaris pindah bertahap, getaran kata raksasa lebih kecil, kedip bara diperlambat, kata raksasa masuk lebih lembut.
- **Catatan render:** komposisi berat seperti ini sebaiknya selalu dirender `--concurrency=1` (atau 2 lalu dicek dengan detektor glitch).
