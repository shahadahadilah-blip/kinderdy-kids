# QC — KAD NOTA JAWI (t_aa328690)

Tarikh: 27 Nov 2026 · Profil: kizzybook · Status: **siap untuk semakan, BELUM terbit**

## Apa yang dibina

6 kad potret (390px) dalam topik **Asas Tulisan Jawi** (`jawi-asas`):

| Kad | Kandungan | Fail |
|---|---|---|
| 1 | 37 huruf + padanan Rumi + kategori sambungan (bersambung / berhenti selepasnya / tidak bersambung) + 6 huruf Melayu | `src/data/jawiNotes.ts` |
| 2 | Digraf: ng ڠ (mulut menganga), ny ڽ (nyamuk), sy ش, kh خ, gh غ, th ث, dh ذ | sama |
| 3 | E pepet: tiada huruf khas, awal guna alif, tengah tidak ditulis | sama |
| 4 | Suku kata terbuka (KV): mara, cili, buku, kopi, kereta, **paku ڤاکو** | sama |
| 5 | Suku kata tertutup (KVK): **pedas ڤدس**, rendah, tendang, pan, sambal | sama |
| 6 | Peta minda bergambar, boleh zoom (butang +/−/⟲, cubit, seret) | `src/components/JawiNote.tsx` |

Komponen: `src/components/JawiNote.tsx` · Gaya: `src/styles/jawi-notes.css`
Jenis blok baharu: `NoteBlock` → `jawiCard` (`src/types.ts`), dirender oleh `NoteScreen.tsx`.
Nota asal guru dikekalkan dalam setiap kad melalui panel **“Nota asal”** (boleh buka/tutup).

## Semakan kandungan

- **37 huruf** ikut carta pengajaran (termasuk ة dan ى), 6 huruf Melayu (چ ڤ ݢ ڠ ڽ ۏ).
- **Tidak bersambung selepasnya (DBP):** ا ة د ذ ر ز و ۏ — 8 huruf, dipaparkan sebagai chip.
- **Senarai nota asal** juga ada ى; carta DBP menunjukkan ى bersambung dua arah → ditanda `semak guru`.
- **Hamzah ء** tidak bersambung sebelum dan selepas — ditanda pada jubin huruf.
- **Pedas = ڤدس** dan **paku = ڤاکو** (kaf standard U+06A9 ک, bukan U+0643 ك) — disemak dan dimasukkan dalam kad + latihan.
- **Emak = امق**, emas = امس, enam = انم — ikut nota asal.
- **Sambal/sembab**: lembaran asal tidak jelas → contoh ditanda `semak guru` (bukan dibuang).
- **Cili = چيلي** (ca U+0686). Lembaran asal tulis جيلي (jim) — itu dibaca “jili”; kad dibetulkan, dan petikan asal dalam panel “Nota asal” dikekalkan dengan penanda semak guru.
- **ث (sa)**: contoh ثلاث / “salasa” ialah kata Arab, bukan kata Melayu → jubin huruf dan contoh ditanda `semak guru` (sama seperti baris digraf th).
- Ayat kod Unicode **U+06A9 / U+0643 dibuang daripada kad** (bidi rosak, tiada makna untuk murid); dapatan kaf kekal di dokumen ini sahaja.

## Latihan & TTS

- Soalan baharu dalam `jawi-asas`: bilangan huruf (37), digraf ng, paku, suku kata das (KVK), emak, padanan digraf.
- Bank `jawiQuestions.ts`: JW-013 paku, JW-014 pedas, JW-015 emak, JW-016 tendang — semua `pending_human`.
- `LETTER_NAMES` (`src/lib/audio.ts`) lengkap 37 huruf; ketuk jubin/huruf menyebut nama huruf (ms-MY).
- Laluan 70% tidak diubah: nota → latihan → 70% → ujian (disahkan pada skrin latihan).

## Ujian yang dijalankan

- `npx tsc -b` — lulus, tiada ralat.
- `npm run build` — lulus (vite 8.3.5, 46 modul).
- Tangkapan skrin 390px setiap kad + skrin latihan + skrin level (Chrome headless, profil demo).
- Zoom peta minda diuji: 100% → 180% berfungsi.

## Belum selesai / perlu keputusan

1. **Grafik ChatGPT** tidak diterima (tunnel belum dihantar) — visual dibina semula dengan SVG/CSS + emoji. Jika fail asal sampai, boleh ganti ilustrasi.
2. **Semakan guru Jawi**: senarai ى, contoh sambal/sembab, dan ejaan th/dh (kata pinjaman Arab).
3. **Belum diterbitkan** — tiada deploy Netlify/GitHub Pages, ikut arahan “jangan publish sebelum QC”.
4. Audio sebutan Jawi sebenar masih guna suara sistem ms-MY (belum rakaman manusia).

## Tangkapan skrin

`kad-1-huruf.png` · `kad-2-digraf.png` · `kad-3-e-pepet.png` · `kad-4-kv.png` · `kad-5-kvk.png` · `kad-6-peta-minda.png` · `skrin-latihan.png` dalam folder artifak tugasan ini.
