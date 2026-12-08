# Catatan produksi · lyric video "Rap Monster" (Rhosy Snap)

- **Input:** potongan lagu 48 dtk (`audio/song.mp3`) + lirik dari Endrich (26 baris, 213 kata). Lirik ditampilkan persis seperti yang dikirim (keputusan Endrich).
- **Teknik:** "lirik sebagai kode", meniru teknik referensi @sazporto.ai: editor JS 3D miring, kata diketik sinkron vokal dengan blok highlight + kursor, baris aktif berpita, depth of field per baris, autocomplete palsu di punchline, cincin cahaya, kamera pindah sudut tiap baris, outro mundur memperlihatkan seluruh file.
  - Tema partikel: bara api + abu (dari lirik "bikin tabakar manyala"), palet oranye-amber.
  - Kamera menghentak di tiap beat (librosa, ±83 BPM) dan bergetar di kata kasar (f-ck, b-ngsat).
- **Sinkronisasi (rap cepat ±4,4 kata/dtk):**
  1. vokal dipisah dari musik (UVR-MDX) → `vocal16k.wav`;
  2. Whisper-small dijalankan di jendela 1,4 dtk tiap 0,1 dtk + jendela 3 dtk tiap 0,5 dtk;
  3. awal tiap baris = median posisi awalan baris yang ditemukan di jendela-jendela itu (`linestart.py`), plus 4 koreksi manual dari jendela yang diawali kata pertama baris;
  4. kata di dalam baris disebar per suku kata hanya di waktu ada vokal, lalu di-snap ke onset vokal (`align.py`);
  5. lirik → baris kode (`code.py`).
  - Akurasi: awal baris diperkirakan ±0,2-0,3 dtk; bagian 26-31 dtk (sangat cepat, Whisper gagal) murni interpolasi, jadi bisa sedikit meleset. Kalau ada baris yang terasa telat/cepat, sebutkan detiknya, nanti aku geser.
- **Audio final:** lagu asli tanpa perubahan (hanya ditempel ke video).
- **Hak cipta:** Endrich menyatakan sudah punya izin dari pemilik lagu. Bukti izin sebaiknya disimpan.
- **File kerja:** `motion/proyek/2026-12-08-rap-monster/` (align.py, linestart.py, code.py, lirik.txt, transkrip jendela). Komposisi Remotion `RapMonster` (`talking-head/remotion/src/reels/RapMonster.tsx`).
