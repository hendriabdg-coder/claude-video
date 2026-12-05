# Catatan produksi · 2026-12-05-nist-pqc

- **Input:** VO manual Endrich `NIST.mp3` (65,8 dtk) + 2 gambar logo bersih (dipotong otomatis per logo).
- **Transkrip:** Whisper-small (sherpa-onnx) per segmen, dikoreksi manual ("Dulapkan" → Delapan, "Pupfler" → Cloudflare, "jambol" → jebol, "ML Strip KEM" → ML-KEM).
  - ⚠ Frasa ancaman: ASR membaca **"panen sekarang, bukan nanti"** di beberapa percobaan. Di layar ditulis **"PANEN SEKARANG, BONGKAR NANTI"** (padanan *harvest now, decrypt later*). Mohon dengar ulang detik ±40-41,5; kalau VO memang "bukan nanti", sebaiknya VO bagian itu diregenerate.
- **Durasi final:** 67,5 dtk (VO + ekor 1,4). Di atas patokan 25-35 dtk karena VO dari Endrich.
- **Visual:** Remotion `talking-head/remotion/src/reels/NistPqc.tsx` (komposisi `NistPqc`), timing dari `align.py`.
  - Gaya dasar SIGNAL (biru-cyan), dicampur PAPER (dokumen pernyataan bersama), TERMINAL/EMBER (kartu unggahan Prince + sensor, layar merah), PULSE (kalender 2029 → 2027).
  - Efek 3D: angka 8 berputar, grid logo terbang masuk, dokumen rotateX, kartu NSA flip, kalender flip, perisai PQC berputar.
- **Chibi:** masuk di "Tinggal soal siapa…" (±59,3 dtk) sampai CTA; pose mikir di "Menurutmu", tunjuk di "Tulis".
- **Label:** kartu sektor "siapa yang pasang duluan" = ilustrasi · SIMULASI. Kutipan Prince ditandai "terjemahan bebas".
- **Audio:** SFX sintetis buatan sendiri; musik dipakai ulang dari reel peringatan-pqc (tanpa kredit baru). Loudness -14,6 LUFS, TP -1,4 dBFS.
- **Catatan:** reel ini topiknya sama dengan 2026-12-05-peringatan-pqc. Sebaiknya pilih salah satu untuk diposting, atau posting yang ini dulu (berita) lalu peringatan-pqc sebagai part 2 (dampak ke Indonesia).
