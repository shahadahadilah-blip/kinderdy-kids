# Serah tugas KINDERDY KIDS

## Arahan untuk disalin

> Bekerja dalam shahadahadilah-blip/kinderdy-kids sahaja. Baca AGENTS.md dan docs/HANDOVER.md. Ambil Issue #<nombor> selepas menyemak pemilik dan PR aktif. Guna worktree tersendiri daripada origin/main terkini. Siapkan skop Issue, uji dan buka draf PR ke main. Beri pautan PR, bukti ujian, risiko dan langkah seterusnya. Jangan merge atau deploy.

## Mula kerja

- Penyelaras pilih [Issue](https://github.com/shahadahadilah-blip/kinderdy-kids/issues) daripada [pelan](ROADMAP.md). Tetapkan seorang pelaksana dan senaraikan fail. Jika berkongsi akaun GitHub, catat nama sesi Codex pada Issue.
- Semak [PR aktif](https://github.com/shahadahadilah-blip/kinderdy-kids/pulls). Jika skop bertindih, susun kerja secara berturutan. Contoh untuk Issue 42 baharu selepas menyemak origin dan memastikan direktori sasaran kosong atau belum wujud:

```sh
git fetch origin main
git worktree add -b task/42-jawi ../kinderdy-42 origin/main
cd ../kinderdy-42
git status -sb
git rev-parse HEAD
```

- Jika menyambung PR, ambil alih hanya selepas sesi lama berhenti. Gunakan branch PR dan sahkan SHA terakhir. Jangan cipta PR pendua.
- Catat status pada Issue mengikut urutan **Sedia → Sedang dibuat → Semakan → Selesai**. Jika tersekat, nyatakan sebab dan keputusan diperlukan. Pautkan PR dengan `Refs #42`. Tutup Issue selepas kriteria dipenuhi dan perubahan diterima.
- Jika bertukar sesi, tinggalkan nota pada Issue atau PR dengan branch, SHA terakhir di GitHub, kerja siap, kerja belum dipush, keputusan ujian, halangan dan tindakan pertama untuk penyambung. Jangan anggap fail tempatan boleh dilihat oleh sesi lain.

## Semakan

Untuk kod, gunakan Node 24 seperti CI. Dalam worktree bersih dengan pemasangan dependency diluluskan, jalankan `npm ci`, kemudian `npm run dev` untuk semakan tempatan dan `npm run build` untuk TypeScript serta Vite. Gunakan rangkaian dipercayai kerana Vite mendengar pada semua antara muka. Semak `git status --short` selepas build kerana dist dan tsconfig.tsbuildinfo dijejak. Stage fail skop sahaja.

Jalankan pengimbas AST pada fail TS/TSX yang berubah, contohnya `node ~/.agents/skills/sbe-code-guard/scripts/check-no-any.cjs src/App.tsx` jika fail itu diubah. Jalankan lint dan ujian yang tersedia. Baseline tiada skrip npm lint atau test. Rekod jurang dan uji aliran terjejas dengan data sintetik, termasuk kes gagal dan sempadan. Untuk dokumentasi, sahkan pautan, templat dan `git diff --cached --check`.

Semak diff sendiri. Penyelaras semak PR dan kemas kini [status](PROJECT-STATUS.md) serta [log](CHANGELOG.md) apabila baseline berubah. Untuk pembatalan sebelum merge, tutup PR tanpa merge. Selepas merge, cadangkan PR revert dengan semakan kesan data. Jangan reset sejarah bersama.

## Rujukan

[Seni bina](ARCHITECTURE.md) · [Reka bentuk](DESIGN-SYSTEM.md) · [Jawi](JAWI.md) · [Semakan release](RELEASE-CHECKLIST.md)
