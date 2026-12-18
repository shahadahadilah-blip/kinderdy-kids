# Semakan sebelum release

Tiada kebenaran deploy melalui senarai ini. Catat PASS, FAIL atau NOT RUN, SHA, peranti dan bukti yang disunting untuk privasi.

- [ ] Sahkan versi dan track di Play Console, package com.kinderdy.kids, SHA web, sumber Pages, base path dan assetlinks bagi sijil Play. Jangan dedahkan kunci.
- [ ] Semak build, lint, ujian, AST dan regresi. Uji profil lama dan baharu, PIN, kemajuan, had 70%, Jawi, cache dan offline.
- [ ] Uji pemasangan serta naik taraf pada Android sebenar, pelancaran tanpa bar Chrome dan data selepas buka semula. Rujuk [runbook](RUNBOOK-CLOSED-TESTING.md).
- [ ] Audit data, storan, akses, rahsia, privasi, tempoh simpanan dan pemadaman. Jika backend diperkenalkan, perlukan kelulusan, auth terurus, akses ditolak secara lalai, ujian silang akaun sintetik, bukti backup berkala disulitkan dan ujian restore terasing.
- [ ] Sekat release jika risiko tinggi atau kritikal belum selesai atau semakan wajib belum lengkap. Rekod versi pemulihan dan keserasian data tanpa memadam kemajuan.
- [ ] Dapatkan kelulusan pemilik khusus bagi setiap sasaran penerbitan. Kelulusan PR tidak memberi kebenaran deploy.
