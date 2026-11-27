/**
 * DEV sahaja — profil demo untuk QC kad nota tanpa melalui skrin PIN.
 * Hanya berjalan apabila `?demo=1` dan belum ada data profil.
 * Tidak dimasukkan dalam build produksi kerana import.meta.env.DEV.
 */
const p = new URLSearchParams(window.location.search)

if (import.meta.env.DEV && p.get('demo') === '1' && !localStorage.getItem('kinderdy.kids.v2')) {
  const now = new Date().toISOString()
  localStorage.setItem(
    'kinderdy.kids.v2',
    JSON.stringify({
      v: 2,
      parent: { salt: 'demo', hash: 'demo', iter: 1, fails: 0, lockUntil: 0, updatedAt: now },
      profiles: [{ id: 'demo', name: 'Ujian', age: 7, avatar: '🦊', createdAt: now }],
      activeId: 'demo',
      byProfile: { demo: { score: 0, stars: 0, gold: 0, hearts: 5, topicStats: {}, achievements: [] } },
      lang: 'ms',
      audio: { music: false, sfx: false, voice: true },
      ads: { enabled: false, parentalLock: true },
      updatedAt: now,
    }),
  )
}
