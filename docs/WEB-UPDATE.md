# Kemas kini wajib web

Sebelum membina keluaran baharu, naikkan nombor bulat build dalam public/web-version.json. Untuk kemas kini wajib, tetapkan minimumBuild kepada build baharu. Untuk keluaran pilihan, kekalkan minimumBuild sebelumnya. Gunakan 1 atau lebih dan pastikan minimumBuild tidak melebihi build.

Bina aset dan JSON bersama-sama dengan VITE_BASE=/kinderdy-kids/ npm run build. Terbitkan satu deployment lengkap supaya butang kemas kini mendapat HTML dan aset yang betul. Versi awal yang sudah mempunyai semakan ini akan menyemak semasa dibuka, kembali ke aplikasi, kembali dalam talian dan setiap minit ketika aktif. Profil dan rekod yang sudah disimpan kekal dalam storan peranti.

Semakan ini meliputi web dalam pelayar dan TWA. Versi pemasangan Android mempunyai versionCode tersendiri dan menggunakan aliran kemas kini Google Play.
