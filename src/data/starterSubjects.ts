import type { Topic } from '../types'
import { levelTemplate } from '../config'
import { staticQ } from './questions'

type Entry = [cue: string, answer: string]

function pairsTopic(id: string, title: string, icon: string, years: number[] | undefined, entries: Entry[], spokenLanguage?: string): Topic {
  const preschool = !years
  return {
    id, title, icon, years, minutes: 4, status: 'live',
    subtitle: preschool ? 'Prasekolah' : 'Pengayaan sekolah rendah',
    note: entries.map(([cue, answer]) => ({
      kind: 'text', title: cue, body: answer, spokenLanguage,
    })),
    games: [{ id: 'match', type: 'match', title: 'Sambung pasangan', icon: '🔗',
      blurb: 'Sambungkan kad kiri dengan kad kanan.', levels: levelTemplate([3, 4, 5]) }],
    pool: entries.map(([cue], index) => {
      const pairs = Array.from({ length: preschool ? 2 : 3 }, (_, offset) => {
        const [a, b] = entries[(index + offset) % entries.length]
        return { a, b: preschool ? a : b }
      })
      return staticQ.matchQ(preschool ? pairs.map(pair => pair.a).join('   ') : 'Cari pasangan bagi ' + cue + ' dan kad lain.',
        pairs, 'Sentuh kad kiri dan pasangannya di kanan.', pairs.map(pair => pair.a + ' → ' + pair.b).join(' · '), 1)
    }),
  }
}

const primary = [1, 2, 3, 4, 5, 6]
const animals: Entry[] = [['🐱','cat'], ['🐰','rabbit'], ['🐟','fish'], ['🐸','frog'], ['🐘','elephant'], ['🐢','turtle']]
const manners: Entry[] = [
  ['🧼','Basuh tangan sebelum makan.'], ['🗑️','Buang sampah ke dalam tong.'],
  ['🤝','Bersalaman dengan sopan.'], ['🎁','Beri hadiah dengan ikhlas.'],
  ['🤲','Tadah tangan ketika berdoa.'], ['👞','Susun kasut dengan kemas.'],
]

export const englishTopics = [
  pairsTopic('bi-animals', 'Animals', '🐰', undefined, animals, 'en-GB'),
  pairsTopic('bi-animal-names', 'Animal names', '🐢', primary, animals, 'en-GB'),
]
export const islamTopics = [
  pairsTopic('pi-adab-gambar', 'Mari kenal adab', '🤲', undefined, manners),
  pairsTopic('pi-adab', 'Adab harian', '🤝', primary, manners),
]
export const historyTopics = [pairsTopic('sej-malaysia', 'Kenali sejarah Malaysia', '🇲🇾', [4, 5, 6], [
  ['Kemerdekaan Persekutuan Tanah Melayu','31 Ogos 1957'],
  ['Pembentukan Malaysia','16 September 1963'], ['Bapa Kemerdekaan','Tunku Abdul Rahman'],
  ['Bunga kebangsaan','Bunga raya'], ['Lagu kebangsaan','Negaraku'], ['Nama bendera Malaysia','Jalur Gemilang'],
])]
export const geographyTopics = [pairsTopic('geo-arah', 'Arah pada peta', '🧭', primary, [
  ['⬆️','Utara'], ['➡️','Timur'], ['⬇️','Selatan'], ['⬅️','Barat'],
  ['↗️','Timur laut'], ['↘️','Tenggara'], ['↙️','Barat daya'], ['↖️','Barat laut'],
])]
geographyTopics[0].note.unshift({ kind: 'text', title: '🧭', body: 'Pada peta latihan ini, utara berada di atas.' })
