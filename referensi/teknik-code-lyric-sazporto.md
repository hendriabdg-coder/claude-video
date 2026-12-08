# Bedah teknik: "lirik sebagai kode" (@sazporto.ai, Tulus · Teh Hijau), dianalisis 2026-12-08

Video referensi 9:16, 44 dtk, 30 fps, satu shot kontinu (tanpa cut), lalu outro logo IG ±4 dtk.

## Konsep
Lirik lagu ditulis sebagai kode JavaScript di editor gelap: `async function tehHijau() {`, `const ada = "yang hilang dariku belakangan";`, `sedang.tak("mudah bertemu rasa senang");`, `mungkin.aku.sedang = "tak bisa";`, `membuka.diri({ untuk: "apapun", siapapun: true });`. Kata kerja dan kata hubung jadi nama fungsi/objek, isi lirik jadi string.

## Teknik visual
1. **Editor 3D miring:** panel kode diputar (rotateY ±25-35°, rotateX sedikit) dengan perspektif kuat; kamera melayang pelan (drift + zoom), tidak pernah diam.
2. **Ketik per kata sinkron vokal:** kata yang sedang dinyanyikan diberi blok highlight hijau terang + kursor berkedip; kata sebelumnya kembali ke warna sintaks biasa.
3. **Baris aktif:** pita hijau horizontal penuh selebar layar dengan nomor baris; baris lain redup.
4. **Autocomplete palsu:** dropdown IntelliSense (ikon `{}`, `f`, `x`) muncul saat kata baru mulai diketik, isinya kata lirik berikutnya dicampur kata coding asli (sort, map, match, mount). Ini yang bikin "oh lucu" dan menahan mata.
5. **Depth of field:** hanya baris aktif tajam; baris atas/bawah di-blur makin jauh makin buram (tilt-shift).
6. **Partikel tema lagu:** daun teh hijau + daun kering jatuh/melayang di depan dan belakang layar (foreground blur besar, background kecil), plus debu bercahaya. Elemen tematik ini yang menyatukan kode dengan judul lagu.
7. **Penekanan kata kunci:** cincin/riak lingkaran bercahaya di kata emosional ("cinta", "tak bisa"); zoom-in kamera ke kata itu.
8. **Ritme kamera:** tiap baris baru kamera pindah sudut (kiri ↔ kanan miring), rack focus, sesekali pull-out memperlihatkan banyak baris.
9. **Penutup:** pull-out penuh memperlihatkan seluruh file (15 baris, status bar `main`), lalu fade ke logo IG + handle.
10. **Palet:** monokrom hijau zaitun (#0b0f0b latar, teks #a8c48a, highlight #c8f08f), font monospace tebal (mirip JetBrains Mono / Fira Code). Watermark IG + handle kecil, posisinya berpindah-pindah.

## Kenapa efektif
- Hook visual 0 dtk: layar kode langsung bergerak + teks diketik.
- Dua lapis makna (lagu + coding) cocok dengan audiens tech, mudah dibagikan.
- Tidak ada cut, tapi selalu ada gerak (ketikan, kamera, daun) jadi tidak ada layar diam.

## Cara membuatnya di pipeline kita (Remotion)
- Komposisi: `Editor3D` (div dengan `perspective` 1200, `transform rotateY/rotateX` di-interpolasi per baris), daftar baris kode + token warna sintaks.
- Timing per kata: transkrip vokal (Whisper) atau VO Endrich → `align.py` seperti biasa → array T.
- Highlight: `<span>` kata aktif berlatar hijau, kursor `▍` berkedip; dropdown autocomplete = komponen kecil yang muncul 0,3 dtk setelah kata mulai.
- DOF: blur CSS per baris = `|i - aktif| * 1.5px`; partikel daun = sprite PNG/SVG dengan posisi pseudo-acak + rotasi 3D, dua lapis (depan blur 6px, belakang kecil).
- Kamera: wrapper `translate/scale/rotate` dengan `spring` tiap ganti baris.

## Catatan hak cipta
Audio referensi adalah lagu komersial (Tulus, "Teh Hijau"). Untuk Endrich Tech: pakai teknik visualnya saja dengan VO clone Endrich atau musik Eleven Music, bukan lagu berhak cipta (CLAUDE.md bagian 7 & 11).

## Ide penerapan Endrich Tech
- "Berita AI sebagai kode": `const berita = "8 raksasa tech kompak";` `cloudflare.target("2029" -> "2027");` dibacakan VO, kata diketik sinkron.
- "Prompt sebagai kode": tutorial prompt ChatGPT/Claude, tiap bagian prompt diketik dengan autocomplete tips.
- Seri "Kamus AI dalam kode": istilah (LLM, token, RAG) didefinisikan sebagai fungsi.
