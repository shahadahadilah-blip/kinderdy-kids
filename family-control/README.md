# KINDERDY Family Control

Prototaip Android berasingan dengan ID pakej `com.kinderdy.familycontrol`. Projek pembelajaran React/TWA menggunakan ID asal `com.kinderdy.kids`.

## Binaan tempatan

Gunakan JDK 21, Gradle 8.13 dan Android SDK Platform 36 dengan Build Tools 35.0.0. Dari akar repositori, jalankan `gradle -p family-control :app:testDebugUnitTest :app:assembleRelease`. APK keluaran tanpa tandatangan terletak dalam `family-control/app/build/outputs/apk/release/`. APK ujian hendaklah menggunakan kunci ujian dan dipasang pada peranti yang dikhaskan untuk ujian.

## Semakan peranti

1. Buka companion. Baca penerangan dan beri Akses penggunaan melalui Tetapan Android.
2. Pilih satu aplikasi ujian yang mempunyai ikon pelancar dan pilih bajet. Mulakan sesi ketika peranti dibuka kuncinya.
3. Buka aplikasi ujian. Bertukar ke aplikasi lain, matikan skrin dan buka kunci sekali lagi. Kembali ke companion untuk melihat jumlah digunakan dan baki. Guna Segar semula jika peristiwa Android belum tersedia.
4. Semak paparan baki 5 minit, 1 minit dan 00:00. Ini maklum balas sewaktu companion dibuka.
5. Semak bahawa restart atau force stop companion tidak memulakan bajet baharu. Selepas peranti dibut semula atau perubahan jam dikesan, sesi hendaklah berhenti di baki terakhir. Tarik balik Akses penggunaan dan semak keadaan yang sama.
6. Tamatkan sesi ujian untuk memadam rekodnya. Semak bahawa aplikasi pembelajaran dan fungsi telefon sentiasa tersedia.

## Batas dan data

Anggaran penggunaan dikira daripada peristiwa UsageStatsManager apabila companion dibuka atau disegar semula. Peranti mungkin melambatkan, menggugurkan atau menyusun peristiwa secara berbeza. Paparan berbilang tetingkap dan PiP belum disahkan. Selepas skrin dikunci, kiraan menunggu isyarat resume baharu untuk mengelak caj masa yang meragukan. Sesi terputus jika perbezaan jam dan pemasa monotonic melebihi toleransi lima saat, nombor but berubah atau tempoh melebihi 24 jam.

Companion menyimpan hanya aplikasi pilihan, metadata sesi dan jumlah penggunaan setempat. Akses penggunaan membolehkan sistem memulangkan peristiwa aplikasi lain. Peristiwa tersebut hanya diproses dalam memori untuk mengesan bila aplikasi pilihan berhenti berada di foreground. Tiada kebenaran internet, Accessibility Service, overlay, Device Owner atau penghantaran rekod. Tetapan sesi ialah untuk ujian orang dewasa dan belum dilindungi PIN companion. Baki ini berasingan daripada wallet profil web.

Kiraan dan paparan tempatan tidak mengaktifkan amaran di latar belakang, penyegerakan wallet, sekatan, atau pengecualian kecemasan. Fasa penguatkuasaan memerlukan telefon ujian terurus dan keputusan pemilik mengenai provisioning, pengesahan penjaga dan sumber baki.
