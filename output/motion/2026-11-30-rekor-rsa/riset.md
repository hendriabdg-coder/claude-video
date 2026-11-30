# Riset · Reel "Rekor RSA pecah 2× dalam 16 hari, dua-duanya pakai AI" (2026-11-30)

VO dari Endrich (61,4 dtk). Klaim dicek ke sumber.

| Klaim di VO | Status | Sumber |
|---|---|---|
| 2020: RSA 829 bit dipecahkan pakai CPU, setara ±2.700 tahun kerja satu inti | ✅ RSA-250 (829 bit), Feb 2020, ±2.700 core-year (Intel Xeon Gold 6130), algoritma GNFS/CADO-NFS | Wikipedia "RSA Factoring Challenge", https://en.wikipedia.org/wiki/RSA_Factoring_Challenge ; Wikipedia "Integer factorization records", https://en.wikipedia.org/wiki/Integer_factorization_records |
| Rekor tak tersentuh sampai Sep 2026 (±6 tahun) | ✅ | sama |
| Awal Sep: engineer Cognition pakai Devin, 862 bit | ✅ RSA-260 (862 bit), Eric Lu (Cognition), 3 Sep 2026, Devin membangun versi GPU dari CADO-NFS | jls42, https://jls42.org/en/news/ia-actualites-9-sep-2026/ ; byteiota, https://byteiota.com/ai-agents-rsa-factoring-records-16-days/ |
| 16 hari kemudian peneliti Anthropic pakai Claude memindahkan software pemecah ke GPU, ±2.000 GPU nganggur, 896 bit | ✅ RSA-896, Steve Weis (Anthropic), 19 Sep 2026; Claude mem-porting CADO-NFS ke GPU & mengorkestrasi; hingga 2.048 GPU saat idle, ±10 hari (±30 GPU-year) | Steve Weis, "RSA-896", https://saweis.net/posts/rsa-896.html ; PostQuantum, https://postquantum.com/security-pqc/rsa-896-factored-claude-gpus/ |
| AI nggak nemu rumus ajaib, bikin alat lama lebih cepat | ✅ algoritma tetap GNFS; Weis: tidak meningkatkan runtime GNFS secara berarti | Weis; Cryptobriefing, https://cryptobriefing.com/rsa-896-factored-ai-assistance-public-record/ |
| RSA-1024 dianggap rentan bagi pihak dengan banyak GPU | ✅ sebagai **pernyataan Weis** ("rentan bagi banyak aktor dengan armada GPU skala data center"); belum ada pemecahan RSA-1024 | Weis |
| RSA-2048 masih aman; rumor jebol belum ada bukti | ✅ Weis: tidak berdampak ke RSA-2048; rumor akhir Nov 2026 dibantah kriptografer MIT Vinod Vaikuntanathan | PostQuantum, https://postquantum.com/post-quantum/no-broken-rsa-2048-4096/ ; The Vig Post, https://vigpost.com/ai-rsa-encryption-break-rumor-what-is-confirmed/ |
| Ganti kunci 1024-bit | Saran (sejalan dengan rekomendasi umum ≥2048-bit) | — |

## Belum pasti
- Wikipedia menyebut RSA-270 (895 bit) oleh Eric Lu, 12 Nov 2026, tanpa sumber lain; tidak ditampilkan. 896 bit tetap rekor publik terbesar.
