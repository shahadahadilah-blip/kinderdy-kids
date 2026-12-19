import type { Topic } from '../types'
import { staticQ } from './questions'
import { levelTemplate } from '../config'

function lesson(id: string, years: number[], title: string, icon: string, rule: string, task: string, data: string): Topic {
  const rows = data.split('|').map(row => row.split('='))
  const examples = rows.slice(0, 3).map(([cue, answer]) => cue.includes('___') ? cue.replace('___', answer) : cue + ' → ' + answer)
  return {
    id, title, icon, status: 'live', years: years.length ? years : undefined, minutes: 6,
    subtitle: years[0] ? 'Tahun ' + years.join(' dan ') : 'Kinderdy Junior',
    note: [
      { kind: 'text', title, body: rule },
      { kind: 'bullets', title: 'Mari lihat contoh', items: examples },
    ],
    games: [{ id: 'quiz', type: 'mc', title: 'Pilih Jawapan', icon: '🎯', blurb: task, levels: levelTemplate([4,5,6]) }],
    pool: rows.map(([cue, answer]) => staticQ.mc(task + ' ' + cue, answer,
      id === 'kata-nama'
        ? [cue.split(' ')[1].replace('.', ''), 'sangat', 'dan']
        : rows.map(row => row[1]).filter(value => value !== answer), rule,
      cue.includes('___') ? cue.replace('___', answer) : cue + ' → ' + answer, 2)),
  }
}

export const bahasa = [
  lesson('kata-nama',[2],'Kata nama','🏷️','Kata nama menamakan orang, haiwan, tempat atau benda. Cari siapa atau apa dalam ayat.','Cari kata nama.',
    'Kucing berlari.=Kucing|Ayah tersenyum.=Ayah|Bot berlayar.=Bot|Bayi menangis.=Bayi|Daun gugur.=Daun|Kereta berhenti.=Kereta|Burung terbang.=Burung|Adik berlari.=Adik|Loceng berbunyi.=Loceng|Air mengalir.=Air'),
  lesson('bm-t3',[3],'Penjodoh bilangan','🍌','Pilih penjodoh bilangan mengikut bentuk atau jenis benda. Gunakan orang untuk manusia dan ekor untuk haiwan.','Isi tempat kosong.',
    'dua ___ murid=orang|tiga ___ kucing=ekor|empat ___ pensel=batang|dua ___ baju=helai|lima ___ rumah=buah|dua ___ cincin=bentuk|tiga ___ kasut yang lengkap kiri dan kanan=pasang|dua ___ roti yang dihiris nipis=keping|empat ___ bunga ros yang mekar=kuntum|tiga ___ telur=biji'),
  lesson('bm-t4',[4],'Kata berlawanan','↔️','Antonim ialah kata yang berlawanan maksud. Contohnya, lawan panas ialah sejuk.','Pilih lawan kata bagi',
    'tinggi=rendah|luas=sempit|berat=ringan|cepat=lambat|dekat=jauh|rajin=malas|kasar=halus|tebal=nipis|mahal=murah|cerah=gelap'),
  lesson('bm-t5',[5],'Kata seerti','📚','Sinonim ialah perkataan yang mempunyai maksud sama atau hampir sama. Baca semula untuk memastikan makna sesuai.','Pilih kata seerti bagi',
    'gembira=riang|pantas=cepat|indah=cantik|bijak=pandai|gagah=kuat|sunyi=sepi|tamat=selesai|sukar=susah|cemas=gelisah|wangi=harum'),
  lesson('bm-t6',[6],'Simpulan bahasa','💬','Makna simpulan bahasa perlu difahami sebagai satu ungkapan. Ringan tulang menggambarkan orang yang rajin membantu.','Apakah maksud',
    'buah tangan?=oleh-oleh|kaki ayam?=tanpa kasut|ulat buku?=gemar membaca|panjang tangan?=suka mencuri|besar hati?=berasa bangga|rendah hati?=tidak sombong|otak cair?=cepat memahami|berat tulang?=malas|murah hati?=suka memberi|anak emas?=orang kesayangan'),
]

export const science = [
  lesson('haiwan',[],'Haiwan di sekeliling','🐾','Perhatikan bentuk badan haiwan. Gajah ada belalai dan arnab ada telinga panjang.','Namakan haiwan ini.',
    '🐘=gajah|🐇=arnab|🐈=kucing|🐅=harimau|🐄=lembu|🐓=ayam|🐒=monyet|🐍=ular|🐟=ikan|🐢=kura-kura'),
  lesson('tumbuhan',[1,2],'Tumbuhan','🌱','Akar menyerap air. Batang menyokong tumbuhan. Daun menggunakan cahaya untuk membuat makanan.','Pilih jawapan yang sesuai.',
    'Bahagian yang menyerap air dari tanah=akar|Bahagian yang menyokong dahan=batang|Bahagian leper dan hijau yang membuat makanan=daun|Bahagian berwarna dan berkelopak=bunga|Bahagian yang membungkus biji mangga=buah|Bahagian dalam buah yang boleh bercambah=biji benih|Sumber cahaya semula jadi pada waktu siang=matahari|Cecair untuk menyiram pokok=air|Bahan dalam pasu tempat akar mencengkam=tanah|Pokok berduri yang menyimpan air dalam batang tebal=kaktus'),
  lesson('sn-t3',[3],'Jenis gigi dan fungsinya','🦷','Gigi kacip memotong, gigi taring mengoyak dan gigi geraham melumatkan makanan.','Lengkapkan ayat.',
    'Gigi yang lebar di belakang ialah ___.=geraham|Gigi hadapan yang rata ialah ___.=kacip|Gigi yang tajam dan runcing ialah ___.=taring|Gigi kacip digunakan untuk ___ makanan.=memotong|Gigi taring digunakan untuk ___ daging.=mengoyak|Gigi geraham digunakan untuk ___ makanan.=melumatkan|Set gigi pertama ialah gigi ___.=susu|Gigi yang menggantikan gigi susu ialah gigi ___.=kekal|Set lengkap gigi susu ada ___ batang.=20|Set lengkap gigi dewasa termasuk gigi bongsu ada ___ batang.=32'),
  lesson('sn-t4',[4],'Pernafasan haiwan','🐠','Ikan menggunakan insang. Mamalia menggunakan peparu. Serangga mempunyai bukaan udara yang dipanggil spirakel. Cacing tanah bernafas melalui kulit lembap.','Pilih struktur pernafasan bagi',
    'ikan emas=insang|kucing=peparu|belalang=spirakel|cacing tanah=kulit lembap|ikan keli=insang|paus=peparu|rama-rama=spirakel|lumba-lumba=peparu|ikan tuna=insang|semut=spirakel'),
  lesson('sn-t5',[5],'Perubahan keadaan air','💧','Haba boleh mengubah keadaan air. Air membeku apabila kehilangan haba. Ais melebur apabila menerima haba. Wap air yang menyejuk boleh membentuk titisan.','Kenal pasti proses.',
    'Ais menjadi air=peleburan|Air menjadi ais=pembekuan|Wap air menjadi titisan=kondensasi|Air pada kain basah kering di bawah matahari=penyejatan|Air menggelegak di dalam cerek=pendidihan|Embun terbentuk pada daun=kondensasi|Lopak air semakin kecil ketika panas=penyejatan|Ketulan ais mencair dalam gelas=peleburan|Jus menjadi aiskrim keras dalam penyejuk beku=pembekuan|Titisan muncul pada luar gelas sejuk=kondensasi'),
  lesson('sn-t6',[6],'Interaksi hidupan','🌿','Dalam mutualisme kedua-duanya mendapat manfaat. Dalam komensalisme satu mendapat manfaat dan satu lagi tidak terjejas. Parasit pula merugikan perumah.','Apakah jenis interaksi ini?',
    'Lebah mendapat nektar dan bunga didebungakan=mutualisme|Kutu menghisap darah kucing=parasitisme|Dua pokok berebut cahaya=persaingan|Helang memburu tikus=pemangsaan|Orkid menumpang pada pokok tanpa menjejaskannya=komensalisme|Cacing pita menyerap nutrien dalam usus manusia=parasitisme|Dua rusa berebut pasangan=persaingan|Katak menangkap lalat untuk dimakan=pemangsaan|Ikan remora menumpang jerung tanpa menjejaskannya=komensalisme|Ikan pembersih mendapat makanan dan ikan besar bebas parasit=mutualisme'),
]
