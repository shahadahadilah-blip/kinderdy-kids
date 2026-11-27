/**
 * Kandungan KAD NOTA JAWI — asas tulisan Jawi (Tahun 1–2, Pendidikan Islam).
 *
 * Susunan 37 huruf ikut carta yang diajar di sekolah (termasuk ة dan ى) dan
 * enam huruf Melayu. Rujukan utama: Pedoman Ejaan Jawi yang Disempurnakan
 * (DBP, 1986) + carta huruf Jawi 37 huruf.
 *
 * NOTA SEMAKAN: ejaan belum disahkan penyemak Jawi bertauliah.
 * Item yang ditanda `kabur: true` ialah contoh yang tidak jelas pada lembaran
 * asal guru — jangan terbitkan sebagai fakta muktamad sebelum disahkan.
 */

export type JawiJoin = 'both' | 'left' | 'none' | 'end'
export type JawiSource = 'dbp' | 'asal' | 'kabur'

export type JawiLetter = {
  ch: string
  name: string
  rumi: string
  /** both = bersambung dua arah · left = berhenti selepasnya · none = tidak bersambung sama sekali */
  join: JawiJoin
  group: 'arab' | 'melayu' | 'khas'
  contoh?: string
  contohRumi?: string
  /** contoh tidak jelas / belum disahkan — tandakan "semak guru" */
  kabur?: boolean
}

/** 37 huruf — susunan pengajaran (bukan susunan abjad Arab). */
export const JAWI_37: JawiLetter[] = [
  { ch: 'ا', name: 'alif', rumi: 'a / e pepet', join: 'left', group: 'arab', contoh: 'ايم', contohRumi: 'ayam' },
  { ch: 'ب', name: 'ba', rumi: 'b', join: 'both', group: 'arab', contoh: 'بوکو', contohRumi: 'buku' },
  { ch: 'ت', name: 'ta', rumi: 't', join: 'both', group: 'arab', contoh: 'تاڠن', contohRumi: 'tangan' },
  { ch: 'ة', name: 'ta marbutah', rumi: 't / h', join: 'left', group: 'khas', contoh: 'جمعة', contohRumi: 'Jumaat' },
  { ch: 'ث', name: 'sa', rumi: 's', join: 'both', group: 'arab', contoh: 'ثلاث', contohRumi: 'salasa', kabur: true },
  { ch: 'ج', name: 'jim', rumi: 'j', join: 'both', group: 'arab', contoh: 'جالن', contohRumi: 'jalan' },
  { ch: 'چ', name: 'ca', rumi: 'c', join: 'both', group: 'melayu', contoh: 'چاون', contohRumi: 'cawan' },
  { ch: 'ح', name: 'ha pedas', rumi: 'h', join: 'both', group: 'arab', contoh: 'حيوان', contohRumi: 'haiwan' },
  { ch: 'خ', name: 'kha', rumi: 'kh', join: 'both', group: 'arab', contoh: 'خبر', contohRumi: 'khabar' },
  { ch: 'د', name: 'dal', rumi: 'd', join: 'left', group: 'arab', contoh: 'دوا', contohRumi: 'dua' },
  { ch: 'ذ', name: 'zal', rumi: 'z', join: 'left', group: 'arab', contoh: 'ايذين', contohRumi: 'izin' },
  { ch: 'ر', name: 'ra', rumi: 'r', join: 'left', group: 'arab', contoh: 'رومه', contohRumi: 'rumah' },
  { ch: 'ز', name: 'zai', rumi: 'z', join: 'left', group: 'arab', contoh: 'زمان', contohRumi: 'zaman' },
  { ch: 'س', name: 'sin', rumi: 's', join: 'both', group: 'arab', contoh: 'ساتو', contohRumi: 'satu' },
  { ch: 'ش', name: 'syin', rumi: 'sy', join: 'both', group: 'arab', contoh: 'شريکت', contohRumi: 'syarikat' },
  { ch: 'ص', name: 'sad', rumi: 's', join: 'both', group: 'arab', contoh: 'صبر', contohRumi: 'sabar' },
  { ch: 'ض', name: 'dad', rumi: 'd', join: 'both', group: 'arab', contoh: 'حاضير', contohRumi: 'hadir' },
  { ch: 'ط', name: 'ta (to)', rumi: 't', join: 'both', group: 'arab', contoh: 'سلطان', contohRumi: 'sultan' },
  { ch: 'ظ', name: 'za (zo)', rumi: 'z', join: 'both', group: 'arab', contoh: 'ظاليم', contohRumi: 'zalim' },
  { ch: 'ع', name: 'ain', rumi: 'a / i / u / k', join: 'both', group: 'arab', contoh: 'عالم', contohRumi: 'alam' },
  { ch: 'غ', name: 'ghain', rumi: 'gh', join: 'both', group: 'arab', contoh: 'غاءيب', contohRumi: 'ghaib' },
  { ch: 'ڠ', name: 'nga', rumi: 'ng', join: 'both', group: 'melayu', contoh: 'بوڠا', contohRumi: 'bunga' },
  { ch: 'ف', name: 'fa', rumi: 'f', join: 'both', group: 'arab', contoh: 'فهم', contohRumi: 'faham' },
  { ch: 'ڤ', name: 'pa', rumi: 'p', join: 'both', group: 'melayu', contoh: 'ڤاݢي', contohRumi: 'pagi' },
  { ch: 'ق', name: 'qaf', rumi: 'q / k', join: 'both', group: 'arab', contoh: 'انق', contohRumi: 'anak' },
  { ch: 'ک', name: 'kaf', rumi: 'k', join: 'both', group: 'arab', contoh: 'کاکي', contohRumi: 'kaki' },
  { ch: 'ݢ', name: 'ga', rumi: 'g', join: 'both', group: 'melayu', contoh: 'ݢورو', contohRumi: 'guru' },
  { ch: 'ل', name: 'lam', rumi: 'l', join: 'both', group: 'arab', contoh: 'ليم', contohRumi: 'lima' },
  { ch: 'م', name: 'mim', rumi: 'm', join: 'both', group: 'arab', contoh: 'ماکن', contohRumi: 'makan' },
  { ch: 'ن', name: 'nun', rumi: 'n', join: 'both', group: 'arab', contoh: 'ناسي', contohRumi: 'nasi' },
  { ch: 'و', name: 'wau', rumi: 'w / u / o', join: 'left', group: 'arab', contoh: 'واڠ', contohRumi: 'wang' },
  { ch: 'ۏ', name: 'va', rumi: 'v', join: 'left', group: 'melayu', contoh: 'ۏن', contohRumi: 'van' },
  { ch: 'ه', name: 'ha simpul', rumi: 'h', join: 'both', group: 'arab', contoh: 'هاري', contohRumi: 'hari' },
  { ch: 'ء', name: 'hamzah', rumi: '—', join: 'none', group: 'khas', contoh: 'دعاء', contohRumi: 'doa' },
  { ch: 'ي', name: 'ya', rumi: 'y / i / e taling', join: 'both', group: 'arab', contoh: 'يڠ', contohRumi: 'yang' },
  { ch: 'ى', name: 'ye', rumi: 'e pepet / a', join: 'both', group: 'khas', contoh: 'تقوى', contohRumi: 'takwa' },
  { ch: 'ڽ', name: 'nya', rumi: 'ny', join: 'both', group: 'melayu', contoh: 'ڽاڽي', contohRumi: 'nyanyi' },
]

/** Huruf yang tidak bersambung dengan huruf SELEPASNYA (DBP). */
export const TIDAK_SAMBUNG_SELEPAS = ['ا', 'ة', 'د', 'ذ', 'ر', 'ز', 'و', 'ۏ']

/** Senarai dalam nota asal guru — ى ditambah; carta DBP tunjuk ى bersambung. */
export const NOTA_ASAL_SENARAI = ['ا', 'د', 'ذ', 'ر', 'ز', 'و', 'ۏ', 'ة', 'ى']

export type JawiDigraph = {
  rumi: string
  jawi: string
  nama: string
  /** emoji petunjuk ingat */
  imej: string
  kunci: string
  contoh: string
  contohRumi: string
  kabur?: boolean
}

export const JAWI_DIGRAPHS: JawiDigraph[] = [
  { rumi: 'ng', jawi: 'ڠ', nama: 'nga', imej: '😮', kunci: 'tiga titik di atas — mulut menganga: “nga…”', contoh: 'بوڠا', contohRumi: 'bunga' },
  { rumi: 'ny', jawi: 'ڽ', nama: 'nya', imej: '🦟', kunci: 'tiga titik di atas — nyamuk berbunyi “ngi…ngi”', contoh: 'ڽاموک', contohRumi: 'nyamuk' },
  { rumi: 'sy', jawi: 'ش', nama: 'syin', imej: '🪙', kunci: 'tiga titik di atas — “syiling”', contoh: 'شريکت', contohRumi: 'syarikat' },
  { rumi: 'kh', jawi: 'خ', nama: 'kha', imej: '🗣️', kunci: 'satu titik di atas — bunyi dari tekak', contoh: 'خبر', contohRumi: 'khabar' },
  { rumi: 'gh', jawi: 'غ', nama: 'ghain', imej: '🌫️', kunci: 'satu titik di atas — bunyi lembut dari tekak', contoh: 'غاءيب', contohRumi: 'ghaib' },
  { rumi: 'th', jawi: 'ث', nama: 'sa', imej: '📚', kunci: 'tiga titik di atas — kebanyakan kata pinjaman Arab', contoh: 'ثلاث', contohRumi: 'salasa', kabur: true },
  { rumi: 'dh', jawi: 'ذ', nama: 'zal', imej: '📖', kunci: 'satu titik di atas — kata pinjaman Arab', contoh: 'ايذين', contohRumi: 'izin', kabur: true },
]

export type JawiSyllable = {
  rumi: string
  jawi: string
  suku: string
  catatan: string
  kabur?: boolean
}

/** KV — suku kata terbuka: konsonan + vokal, tiada konsonan selepas vokal. */
export const JAWI_KV: JawiSyllable[] = [
  { rumi: 'mara', jawi: 'مارا', suku: 'ma-ra · KV + KV', catatan: 'vokal a ditulis dengan alif' },
  { rumi: 'cili', jawi: 'چيلي', suku: 'ci-li · KV + KV', catatan: 'vokal i ditulis dengan ya' },
  { rumi: 'buku', jawi: 'بوکو', suku: 'bu-ku · KV + KV', catatan: 'vokal u ditulis dengan wau' },
  { rumi: 'kopi', jawi: 'کوڤي', suku: 'ko-pi · KV + KV', catatan: 'o dan i ditulis penuh' },
  { rumi: 'kereta', jawi: 'کريتا', suku: 'ke-re-ta · KV + KV + KV', catatan: 'e pepet tidak ditulis, e taling ditulis dengan ya' },
  { rumi: 'paku', jawi: 'ڤاکو', suku: 'pa-ku · KV + KV', catatan: 'dua-dua suku kata terbuka — bukan KVK' },
]

/** KVK — suku kata tertutup: konsonan + vokal + konsonan. Vokal a tidak ditulis. */
export const JAWI_KVK: JawiSyllable[] = [
  { rumi: 'pedas', jawi: 'ڤدس', suku: 'pe-das · KV + KVK', catatan: 'e pepet dibuang, vokal a pada “das” tidak ditulis' },
  { rumi: 'rendah', jawi: 'رنده', suku: 'ren-dah · KVK + KVK', catatan: 'e pepet tidak ditulis pada kedua-dua suku kata' },
  { rumi: 'tendang', jawi: 'تندڠ', suku: 'ten-dang · KVK + KVK', catatan: 'ng ditulis dengan ڠ' },
  { rumi: 'pan', jawi: 'ڤن', suku: 'pan · KVK', catatan: 'vokal a pada KVK tidak ditulis' },
  { rumi: 'sambal', jawi: 'سمبل', suku: 'sam-bal · KVK + KVK', catatan: 'nota asal tulis “sembab” — ejaan belum jelas', kabur: true },
]

export const JAWI_EPEPET = {
  prinsip: [
    'Tiada huruf khas untuk e pepet (bunyi “e” seperti dalam “emas”).',
    'E pepet di awal perkataan ditulis dengan alif.',
    'E pepet di tengah perkataan tidak ditulis langsung.',
  ],
  contoh: [
    { rumi: 'emas', jawi: 'امس', nota: 'e pepet di awal → alif', kabur: false },
    { rumi: 'emak', jawi: 'امق', nota: 'e pepet di awal → alif; k di hujung suku kata tertutup → qaf', kabur: false },
    { rumi: 'enam', jawi: 'انم', nota: 'e pepet di awal → alif', kabur: false },
    { rumi: 'rendah', jawi: 'رنده', nota: 'e pepet di tengah → tidak ditulis', kabur: false },
    { rumi: 'kereta', jawi: 'کريتا', nota: 'e pepet tidak ditulis; e taling (e) ditulis dengan ya', kabur: false },
  ],
}

export const JAWI_CARD_META = {
  alphabet: {
    no: 1,
    title: '37 Huruf Jawi',
    kicker: 'Huruf & sambungan',
    body:
      'Huruf Jawi ada 37. Enam daripadanya hanya ada dalam Jawi — tekan huruf untuk dengar namanya.',
  },
  digraph: {
    no: 2,
    title: 'Huruf Digraf',
    kicker: 'Dua huruf Rumi, satu huruf Jawi',
    body: 'Digraf ialah dua huruf Rumi yang diwakili satu huruf Jawi. Kenal tiga digraf Melayu di bawah.',
  },
  epepet: {
    no: 3,
    title: 'E Pepet',
    kicker: 'Vokal yang tidak kelihatan',
    body: 'E pepet tiada huruf khas dalam Jawi. Di awal perkataan ia ditulis dengan alif; di tengah perkataan ia tidak ditulis.',
  },
  kv: {
    no: 4,
    title: 'Suku Kata Terbuka (KV)',
    kicker: 'Konsonan + vokal',
    body: 'Suku kata terbuka berakhir dengan vokal, jadi vokalnya ditulis penuh: a dengan alif, i dengan ya, u dan o dengan wau.',
  },
  kvk: {
    no: 5,
    title: 'Suku Kata Tertutup (KVK)',
    kicker: 'Konsonan + vokal + konsonan',
    body: 'Suku kata tertutup berakhir dengan konsonan. Vokal a tidak ditulis, dan e pepet dibuang.',
  },
  map: {
    no: 6,
    title: 'Peta Minda Jawi',
    kicker: 'Cubit atau tekan untuk zoom',
    body: 'Peta minda bergambar: sentuh cabang untuk besarkan. Guna butang + dan − atau cubit skrin.',
  },
} as const
