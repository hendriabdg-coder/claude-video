# Catatan produksi · 2026-12-05-peringatan-pqc

- **Input:** VO manual Endrich (`Peringatan.mp3`, 65,2 dtk) + gambar 8 logo kiriman Endrich.
- **Transkrip:** Whisper-small (sherpa-onnx) per segmen jeda, dikoreksi manual ("jubol" → jebol, "imbawan" → imbauan, "paskakwantum" → pasca-kuantum). Kalimat akhir terpotong di ASR; diasumsikan "…menurut kamu?".
- **Durasi final:** 66,8 dtk (VO 65,2 + ekor 1,4). Di atas patokan 25-35 dtk (maks 45) karena VO dari Endrich; kalau mau versi pendek, potong blok "Data disadap…5-10 tahun" atau target Inggris/Cloudflare.
- **Visual:** Remotion `talking-head/remotion/src/reels/PeringatanPqc.tsx` (komposisi `PeringatanPqc`), timing dari `align.py`. Gaya dasar EMBER (merah-amber), dicampur TERMINAL (stempel), SIGNAL (alur sadap-simpan-bongkar), PULSE (bar target). Efek 3D: angka 8, grid logo, perisai PQC berputar, gembok 3D, kartu flip.
- **Chibi:** masuk di detik ±56,4 (target migrasi) sampai CTA; pose kaget di "2027", mikir di "kapan?", tunjuk di "Sektor".
- **Label:** tabel "PETAKAN DULU" diberi "contoh ilustrasi · SIMULASI".
- **Audio:** aset SFX/musik lama tidak ada di container baru, jadi:
  - SFX sintetis buatan sendiri (`sfx_synth.py`), tanpa lisensi pihak ketiga;
  - musik baru Eleven Music v2.5, 70 dtk instrumental (±900 kredit ElevenLabs). Dicek Whisper: tanpa vokal.
- **Logo pihak ketiga:** dipakai atas permintaan Endrich, konteks berita. Dicatat di credits.md.
- **Hal yang perlu dicek Endrich:**
  - kutipan Prince "Do not ignore this" diterjemahkan bebas jadi "jangan diremehkan, ini serius" (sesuai VO);
  - "5-10 tahun" adalah opini/analisis, bukan angka dari sumber;
  - pernyataan bersama dirilis malam 2 Des / 3 Des (beda antarmedia); layar ikut VO "2 Des".
- **Saran:** pin seri "Keamanan Siber" di profil; part 2 bisa "Cara cek situs/aplikasi kamu sudah pakai enkripsi pasca-kuantum (Chrome/Cloudflare)".
- **Reviewer:** tidak dipanggil (alur VO-manual seperti reel sebelumnya).
