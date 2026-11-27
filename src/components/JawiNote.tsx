import { useMemo, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { audio } from '../lib/audio'
import { haptic } from '../lib/fx'
import {
  JAWI_37,
  JAWI_CARD_META,
  JAWI_DIGRAPHS,
  JAWI_EPEPET,
  JAWI_KV,
  JAWI_KVK,
  TIDAK_SAMBUNG_SELEPAS,
  type JawiSyllable,
} from '../data/jawiNotes'

export type JawiCardId = keyof typeof JAWI_CARD_META

/** Nota asal guru — dikekalkan di dalam setiap kad (boleh buka/tutup). */
const ASAL: Record<JawiCardId, string[]> = {
  alphabet: [
    'Huruf Jawi ada 37.',
    'Baca padanan huruf Rumi dengan Jawi.',
    'Huruf yang tidak boleh bersambung selepasnya: ا د ذ ر ز و ۏ (nota asal turut senaraikan ة dan ى).',
    'Majoriti huruf boleh bersambung sebelum dan selepasnya.',
    'Huruf hamzah ء tidak bersambung sebelum dan selepasnya.',
  ],
  digraph: [
    'Baca dan kenal huruf digraf dan padanannya.',
    'Digraf Melayu: ng ڠ · ny ڽ · sy ش.',
  ],
  epepet: [
    'Huruf e pepet tiada padanan dalam huruf Jawi, kecuali e pepet di awal.',
    'Contoh: emas، emak، enam (ejaan pada lembaran asal tidak jelas).',
  ],
  kv: [
    'Suku kata terbuka (KV): konsonan + vokal.',
    'a → mara = مارا · i → cili = جيلي · u/o → buku = بوکو، kopi = کوڤي · e taling → kereta = کريتا.',
    'Semak guru: lembaran asal tulis “cili” dengan jim (جيلي); ejaan betul guna ca (چيلي) — kad sudah dibetulkan.',
  ],
  kvk: [
    'Suku kata tertutup KVK, vokal a: pedas = ڤدس، sembab = (tidak jelas).',
    'Nota guru: buang/pangkah e pepet jika ada; mesti pangkah vokal a pada KVK.',
    'KVK vokal e pepet: rendah = رنده، tendang = تندڠ.',
    'Cara bezakan: terbuka ada vokal di tengah/akhir (ba = با); tertutup tiada vokal di tengah/akhir (pan = ڤن).',
  ],
  map: [
    'Cara bezakan suku kata terbuka vs tertutup: terbuka ada vokal di tengah/akhir; tertutup tiada vokal di tengah/akhir.',
  ],
}

const IMEJ: Record<string, string> = {
  mara: '🚶', cili: '🌶️', buku: '📚', kopi: '☕', kereta: '🚗', paku: '🔨',
  pedas: '🌶️', rendah: '📏', tendang: '🦵', pan: '🍳', sambal: '🥣',
}

function Kabur({ children = 'semak guru' }: { children?: ReactNode }) {
  return <span className="jnote-kabur" title="Ejaan belum jelas pada lembaran asal — perlu semakan guru">✎ {children}</span>
}

/** Teks Jawi dalam ayat Rumi — dipisah supaya susunan bidi tidak rosak. */
function Ar({ children }: { children: ReactNode }) {
  return <bdi dir="rtl" className="jnote-ar">{children}</bdi>
}

function Asal({ items }: { items: string[] }) {
  return (
    <details className="jnote-asal">
      <summary>Nota asal</summary>
      <ul>
        {items.map((t, i) => (
          <li key={i} dir="auto">{t}</li>
        ))}
      </ul>
    </details>
  )
}

/* ============================== 1. ALPHABET ============================== */

function AlphabetCard() {
  const [sel, setSel] = useState<string | null>(null)
  const picked = JAWI_37.find((l) => l.ch === sel) ?? null
  const legend = [
    { k: 'both', label: 'bersambung dua arah', cls: 'both' },
    { k: 'left', label: 'berhenti selepasnya', cls: 'left' },
    { k: 'none', label: 'tidak bersambung', cls: 'none' },
  ] as const

  return (
    <>
      <div className="jnote-melayu">
        <span className="jnote-melayu-label">huruf Melayu</span>
        {JAWI_37.filter((l) => l.group === 'melayu')
          .sort((a, b) => 'چ ڤ ݢ ڠ ڽ ۏ'.indexOf(a.ch) - 'چ ڤ ݢ ڠ ڽ ۏ'.indexOf(b.ch))
          .map((l) => (
          <button key={l.ch} className="jnote-chip" onClick={() => { haptic(6); audio.speak(l.name); setSel(l.ch) }}>
            <b dir="rtl">{l.ch}</b>
            <small>{l.name}</small>
          </button>
        ))}
      </div>

      <div className="jnote-legend">
        {legend.map((l) => (
          <span key={l.k} className={`jnote-dot ${l.cls}`}>{l.label}</span>
        ))}
      </div>

      <div className="jnote-grid" role="list">
        {JAWI_37.map((l, i) => (
          <button
            key={l.ch}
            role="listitem"
            className={`jnote-tile ${l.join} ${l.group} ${l.kabur ? 'is-kabur' : ''} ${sel === l.ch ? 'is-sel' : ''}`}
            aria-label={`${l.name}, bunyi ${l.rumi}${l.kabur ? ', contoh perlu semakan guru' : ''}`}
            onClick={() => {
              haptic(6)
              audio.speak(l.name)
              setSel(l.ch)
            }}
            style={{ animationDelay: `${Math.min(i, 20) * 18}ms` }}
          >
            <span className="jnote-glyph">{l.ch}</span>
            {l.kabur && <span className="jnote-flag" aria-hidden="true">✎</span>}
            <span className="jnote-name">{l.name}</span>
          </button>
        ))}
      </div>

      <div className={`jnote-detail ${picked ? 'show' : ''}`} aria-live="polite">
        {picked ? (
          <>
            <span className="jnote-detail-glyph" dir="rtl">{picked.ch}</span>
            <div>
              <b>{picked.name}</b> · bunyi {picked.rumi}
              {picked.join === 'left' && <span className="jnote-tag amber">berhenti selepasnya</span>}
              {picked.join === 'none' && <span className="jnote-tag rose">tidak bersambung</span>}
              {picked.join === 'both' && <span className="jnote-tag mint">bersambung</span>}
              <div className="jnote-detail-contoh" dir="rtl">
                {picked.contoh} <span dir="ltr">({picked.contohRumi})</span>
              </div>
              {picked.kabur && <div><Kabur>contoh pinjaman Arab — semak guru</Kabur></div>}
            </div>
          </>
        ) : (
          <span className="jnote-hint">👆 Tekan mana-mana huruf untuk dengar sebutan dan lihat contoh.</span>
        )}
      </div>

      <div className="jnote-rule">
        <span className="jnote-rule-label">Berhenti selepasnya <small>8 huruf · carta DBP</small></span>
        <span className="jnote-rule-list">
          {TIDAK_SAMBUNG_SELEPAS.map((ch) => <b key={ch} className="jnote-rule-letter">{ch}</b>)}
        </span>
      </div>
      <p className="jnote-note">
        <Kabur>senarai asal juga ada <Ar>ى</Ar></Kabur>
      </p>
      <p className="jnote-note">
        Carta DBP menunjukkan huruf ye (<Ar>ى</Ar>) bersambung dua arah — tunggu pengesahan guru.
      </p>
      <Asal items={ASAL.alphabet} />
    </>
  )
}

/* ============================== 2. DIGRAPH ============================== */

function DigraphCard() {
  return (
    <>
      <div className="jnote-dig">
        {JAWI_DIGRAPHS.map((d) => (
          <div key={d.jawi} className="jnote-dig-row">
            <span className="jnote-dig-imej" aria-hidden="true">{d.imej}</span>
            <span className="jnote-dig-rumi">{d.rumi}</span>
            <span className="jnote-dig-jawi" dir="rtl">{d.jawi}</span>
            <div className="jnote-dig-body">
              <b>{d.nama}</b>
              <small>{d.kunci}</small>
              <span className="jnote-dig-contoh">
                <bdi dir="ltr">{d.contohRumi}</bdi> · <bdi dir="rtl">{d.contoh}</bdi>
              </span>
              {d.kabur && <Kabur />}
            </div>
          </div>
        ))}
      </div>
      <p className="jnote-note">Digraf Melayu yang wajib kenal: <b>ng</b>, <b>ny</b> dan <b>sy</b>. Yang lain kebanyakannya kata pinjaman Arab.</p>
      <Asal items={ASAL.digraph} />
    </>
  )
}

/* ============================== 3. E PEPET ============================== */

function EpepetCard() {
  return (
    <>
      <div className="jnote-epepet-hero">
        <div className="jnote-ghost">؟</div>
        <div>
          <b>Tiada huruf e pepet</b>
          <p>Bunyi “e” seperti dalam <i>emas</i> tidak ada huruf khas dalam Jawi.</p>
        </div>
      </div>

      <div className="jnote-prinsip">
        {JAWI_EPEPET.prinsip.map((p, i) => (
          <div key={i} className="jnote-prinsip-item"><span>{i + 1}</span>{p}</div>
        ))}
      </div>

      <div className="jnote-exlist">
        {JAWI_EPEPET.contoh.map((c) => (
          <div key={c.rumi} className="jnote-ex">
            <span className="jnote-ex-rumi">{c.rumi}</span>
            <span className="jnote-ex-jawi" dir="rtl">{c.jawi}</span>
            <small>{c.nota}</small>
          </div>
        ))}
      </div>
      <p className="jnote-note">E pepet ≠ e taling. <b>kereta</b> = <Ar>کريتا</Ar>: e pepet pertama hilang, e taling ditulis dengan ya.</p>
      <Asal items={ASAL.epepet} />
    </>
  )
}

/* ============================== 4 & 5. KV / KVK ============================== */

function SyllableCard({ items, kind }: { items: JawiSyllable[]; kind: 'kv' | 'kvk' }) {
  const [open, setOpen] = useState<string | null>(items[0]?.rumi ?? null)
  return (
    <>
      <div className="jnote-syl">
        {items.map((s) => (
          <button
            key={s.rumi}
            className={`jnote-syl-row ${open === s.rumi ? 'open' : ''}`}
            onClick={() => { haptic(6); audio.speak(s.rumi); setOpen(open === s.rumi ? null : s.rumi) }}
          >
            <span className="jnote-syl-imej" aria-hidden="true">{IMEJ[s.rumi] ?? '✨'}</span>
            <span className="jnote-syl-main">
              <span className="jnote-syl-rumi">{s.rumi}</span>
              <span className="jnote-syl-jawi" dir="rtl">{s.jawi}</span>
            </span>
            <span className="jnote-syl-tags">
              <span className="jnote-syl-suku">{s.suku}</span>
              {s.kabur && <Kabur />}
            </span>
            {open === s.rumi && <span className="jnote-syl-note">{s.catatan}</span>}
          </button>
        ))}
      </div>

      {kind === 'kv' ? (
        <div className="jnote-formula pastel-mint">
          <b>KV</b> = konsonan + vokal → vokal ditulis penuh
          <div className="jnote-formula-row"><span>ڤا</span><span>کو</span></div>
          <small>paku · pa-ku: dua-dua suku kata terbuka, jadi kedua-dua vokal ditulis.</small>
        </div>
      ) : (
        <div className="jnote-formula pastel-peach">
          <b>KVK</b> = konsonan + vokal + konsonan → vokal a tidak ditulis, e pepet dibuang
          <div className="jnote-formula-row"><span>ڤ</span><span>دس</span></div>
          <small>pedas · pe-das: “pe” e pepet dibuang, “a” pada das tidak ditulis.</small>
        </div>
      )}
      <p className="jnote-note">
        {kind === 'kv'
          ? <>Ujian pantas: kalau suku kata berakhir dengan vokal, tulis vokalnya. <b>paku</b> bukan <Ar>ڤکو</Ar>.</>
          : <>Ujian pantas: kalau suku kata berakhir dengan konsonan, vokal a jangan ditulis. <b>pedas</b> bukan <Ar>ڤادس</Ar>.</>}
      </p>
      <Asal items={kind === 'kv' ? ASAL.kv : ASAL.kvk} />
    </>
  )
}

/* ============================== 6. PETA MINDA ============================== */

type MapNode = { id: string; label: string; jawi: string; imej: string; x: number; y: number; tone: string }

const MAP_NODES: MapNode[] = [
  { id: 'huruf', label: '37 Huruf', jawi: 'ا ب ت ث ج', imej: '✏️', x: 2, y: 22, tone: 'sky' },
  { id: 'sambung', label: 'Sambungan', jawi: 'ا د ر و ۏ ة', imej: '🔗', x: 206, y: 16, tone: 'rose' },
  { id: 'digraf', label: 'Digraf', jawi: 'ڠ ڽ ش', imej: '🦟', x: 0, y: 110, tone: 'lilac' },
  { id: 'epepet', label: 'E Pepet', jawi: 'امق امس', imej: '🪙', x: 206, y: 106, tone: 'sand' },
  { id: 'kv', label: 'KV', jawi: 'مارا ڤاکو', imej: '🚗', x: 8, y: 208, tone: 'mint' },
  { id: 'kvk', label: 'KVK', jawi: 'ڤدس رنده', imej: '🌶️', x: 198, y: 206, tone: 'peach' },
]

function MapCard() {
  const [scale, setScale] = useState(1)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [active, setActive] = useState<string | null>(null)
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const pinch = useRef<Map<number, { x: number; y: number }>>(new Map())
  const pinchStart = useRef<{ d: number; s: number } | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  const clamp = (s: number) => Math.min(3.2, Math.max(1, s))
  const zoom = (next: number) => {
    haptic(6)
    setScale(clamp(next))
  }

  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
    pinch.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pinch.current.size === 2) {
      const [a, b] = [...pinch.current.values()]
      pinchStart.current = { d: Math.hypot(a.x - b.x, a.y - b.y), s: scale }
      drag.current = null
    } else {
      drag.current = { id: e.pointerId, x: e.clientX - pos.x, y: e.clientY - pos.y }
    }
  }
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pinch.current.has(e.pointerId)) return
    pinch.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pinch.current.size === 2 && pinchStart.current) {
      const [a, b] = [...pinch.current.values()]
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      setScale(clamp((pinchStart.current.s * d) / (pinchStart.current.d || 1)))
      return
    }
    if (drag.current && drag.current.id === e.pointerId) {
      const nx = e.clientX - drag.current.x
      const ny = e.clientY - drag.current.y
      const lim = 120 * scale
      setPos({ x: Math.max(-lim, Math.min(lim, nx)), y: Math.max(-lim, Math.min(lim, ny)) })
    }
  }
  const up = (e: ReactPointerEvent<HTMLDivElement>) => {
    pinch.current.delete(e.pointerId)
    if (pinch.current.size < 2) pinchStart.current = null
    if (drag.current?.id === e.pointerId) drag.current = null
  }

  const canvas = useMemo(() => (
    <>
      <svg className="jmap-lines" viewBox="0 0 320 300" aria-hidden="true">
        {MAP_NODES.map((n) => {
          const cx = n.x + 56
          const cy = n.y + 31
          return (
            <path
              key={n.id}
              d={`M160 150 Q ${(160 + cx) / 2} ${(150 + cy) / 2 + 14} ${cx} ${cy}`}
              className={`jmap-line ${n.tone} ${active === n.id ? 'on' : ''}`}
            />
          )
        })}
      </svg>
      <div className="jmap-node center">
        <span className="jmap-imej">✒️</span>
        <b>JAWI</b>
        <small>asas tulisan</small>
      </div>
      {MAP_NODES.map((n) => (
        <button
          key={n.id}
          className={`jmap-node branch ${n.tone} ${active === n.id ? 'on' : ''}`}
          style={{ left: n.x, top: n.y }}
          onClick={() => { setActive(n.id); haptic(6); audio.speak(n.label) }}
        >
          <span className="jmap-imej">{n.imej}</span>
          <b>{n.label}</b>
          <span className="jmap-jawi" dir="rtl">{n.jawi}</span>
        </button>
      ))}
    </>
  ), [active])

  return (
    <>
      <div className="jmap-tools">
        <button className="jmap-btn" aria-label="Zum keluar" onClick={() => zoom(scale - 0.4)}>−</button>
        <button className="jmap-btn" aria-label="Set semula" onClick={() => { zoom(1); setPos({ x: 0, y: 0 }) }}>⟲</button>
        <button className="jmap-btn" aria-label="Zum masuk" onClick={() => zoom(scale + 0.4)}>+</button>
        <span className="jmap-zoomlabel">{Math.round(scale * 100)}%</span>
      </div>
      <div
        ref={wrapRef}
        className="jmap-viewport"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onWheel={(e) => { e.preventDefault(); zoom(scale + (e.deltaY < 0 ? 0.2 : -0.2)) }}
      >
        <div className="jmap-canvas" style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})` }}>
          {canvas}
        </div>
      </div>
      <p className="jnote-note">Cubit dua jari atau tekan + / −. Seret untuk gerak peta.</p>
      <Asal items={ASAL.map} />
    </>
  )
}

/* ============================== FRAME ============================== */

const TONE: Record<string, string> = {
  alphabet: 'sky',
  digraph: 'lilac',
  epepet: 'sand',
  kv: 'mint',
  kvk: 'peach',
  map: 'rose',
}

export function JawiNoteCard({ card }: { card: JawiCardId }) {
  const meta = JAWI_CARD_META[card]
  return (
    <div className={`jnote tone-${TONE[card]}`}>
      <div className="jnote-top">
        <span className="jnote-badge">KAD {meta.no}/6</span>
        <span className="jnote-kicker">{meta.kicker}</span>
        <button
          className="jnote-speak"
          aria-label={`Dengar ${meta.title}`}
          onClick={() => { audio.sfx('click'); audio.speak(`${meta.title}. ${meta.body}`) }}
        >🔊</button>
      </div>
      <h2 className="jnote-title">{meta.title}</h2>
      <p className="jnote-body">{meta.body}</p>

      <div className="jnote-content">
        {card === 'alphabet' && <AlphabetCard />}
        {card === 'digraph' && <DigraphCard />}
        {card === 'epepet' && <EpepetCard />}
        {card === 'kv' && <SyllableCard items={JAWI_KV} kind="kv" />}
        {card === 'kvk' && <SyllableCard items={JAWI_KVK} kind="kvk" />}
        {card === 'map' && <MapCard />}
      </div>
    </div>
  )
}
