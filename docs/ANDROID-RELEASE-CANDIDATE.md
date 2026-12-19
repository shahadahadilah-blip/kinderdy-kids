# Calon keluaran KINDERDY KIDS 1.2.0

Pembungkus TWA dibina semula daripada konfigurasi dalam dokumen serahan. Pakej Android ialah com.kinderdy.kids. Aplikasi membuka https://shahadahadilah-blip.github.io/kinderdy-kids/ dan menyasarkan API 36 dengan minimum API 24.

Bundle release sengaja tidak ditandatangani. Kod versi 3 dipilih berdasarkan kod versi 2 dalam runbook terdahulu. Semak kod versi tertinggi pada semua trek Play Console sebelum menandatangani. Jika 3 sudah digunakan, jalankan semula `gradle -p android :app:bundleRelease -PkinderdyVersionCode=N` dengan kod lebih tinggi. Tandatangani AAB menggunakan kunci muat naik berdaftar.

Fail github-pages.zip mengandungi binaan web sepadan. Terbitkan kandungannya ke tapak aplikasi sebelum menguji Android. GitHub Pages pada akar domain sudah menyediakan Digital Asset Links. Jangan gantikan penyata di akar domain ketika menerbitkan binaan web aplikasi.

Pembungkus menyemak kemas kini segera semasa dibuka. Jika Google Play mengesahkan kemas kini tersedia, aplikasi meminta pemasangan sebelum membuka web. Jika Play belum mengesahkan adanya kemas kini dan semakan gagal, aplikasi masih boleh dibuka. Web menggunakan dasar nombor binaan tersendiri.

Uji dua keluaran bertandatangan dengan ID pakej yang sama pada trek ujian Play untuk mengesahkan semakan, pembatalan dan pemasangan kemas kini. Keluaran pertama yang mengandungi semakan ini hanya boleh menguatkuasakannya selepas ia dipasang.
