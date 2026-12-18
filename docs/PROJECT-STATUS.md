# Status projek

Baseline diperiksa pada [a7165fe](https://github.com/shahadahadilah-blip/kinderdy-kids/commit/a7165fe). Semak origin/main semula setiap sesi. Gunakan Issue dan PR untuk kerja aktif.

| Perkara | Bukti dan batasan |
|---|---|
| Web | React 19, TS, Vite. Pages menggunakan akar gh-pages ketika disemak. Semak semula sebelum release. |
| Android | com.kinderdy.kids. [Laporan](LAPORAN-v1.1.0.md) merekodkan AAB 1.1.0 (2). Status Play Console belum disahkan. Nombor prototaip README dan versi npm berasingan. |
| TWA | Fingerprint ditambah dalam Git. Pengesahan domain pada peranti belum diuji dalam sesi handover. |
| Data | src/lib/store.ts membaca kinderdy.kids.v2 dan menyokong kizzy.book.v2 serta kizzy.book.v1. Kekalkan migrasi dan pengasingan profil. |
| Kandungan | BM, Matematik dan Jawi untuk umur 4–12. Kekalkan label Beta Jawi sementara menunggu semakan manusia. |
| QA | Offline, cache, ujian peranti dan kesediaan release belum disahkan semula. |

Jika laporan lama bercanggah, semak kod pada SHA tugas untuk tingkah laku aplikasi dan Play Console untuk status penerbitan.
