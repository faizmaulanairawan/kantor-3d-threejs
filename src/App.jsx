import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, SoftShadows } from '@react-three/drei'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import * as THREE from 'three'
import OfficeScene from './components/OfficeScene.jsx'
import { WORKSTATIONS, STANDERS } from './data.js'
import PEGAWAI from './pegawai.json'

/**
 * Pencahayaan lingkungan studio (IBL) dari RoomEnvironment:
 * membuat material memantulkan cahaya seperti hasil render sungguhan.
 */
function StudioEnv() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const rt = pmrem.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = rt.texture
    if ('environmentIntensity' in scene) scene.environmentIntensity = 0.5
    return () => {
      scene.environment = null
      rt.dispose()
      pmrem.dispose()
    }
  }, [gl, scene])
  return null
}

const PRESETS = {
  umum: { label: 'Tampak Umum', pos: [17, 13, 17], target: [0, 0.3, 0] },
  meja: { label: 'Meja Kerja', pos: [4.2, 3.0, 4.6], target: [-0.6, 0.8, -2.9] },
  rapat: { label: 'Ruang Rapat', pos: [-3.4, 3.2, 10.8], target: [-8.4, 0.7, 5.4] },
}

function CameraRig({ preset }) {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls)
  const anim = useRef(null)

  useEffect(() => {
    if (preset) {
      anim.current = {
        pos: new THREE.Vector3(...preset.pos),
        tgt: new THREE.Vector3(...preset.target),
      }
    }
  }, [preset])

  useFrame(() => {
    if (!anim.current || !controls) return
    camera.position.lerp(anim.current.pos, 0.08)
    controls.target.lerp(anim.current.tgt, 0.08)
    if (camera.position.distanceTo(anim.current.pos) < 0.06) anim.current = null
  })
  return null
}

/* ===== Mode Masuk (Walk in): leumpang di jero kantor, WASD + seret mouse ===== */
const RINTANGAN = [
  ...WORKSTATIONS.map((w) => ({ x: w.position[0], z: w.position[2] + 0.1, r: 1.15 })),
  { x: -8.6, z: 5.6, r: 1.6 }, // meja rapat
  { x: -8.6, z: -5.3, r: 1.45 }, // meja direktur
  { x: 0.2, z: 7.5, r: 1.25 }, // meja resepsi
  { x: -4.3, z: 6.7, r: 1.05 }, // korsi tunggu
  { x: 8.6, z: -3.3, r: 0.85 }, // papan pengumuman
  { x: 10.7, z: 1.5, r: 0.85 }, // bangku loker
  { x: 10.75, z: 2.3, r: 0.8 }, // treadmill
  { x: 10.85, z: 4.3, r: 0.6 }, // sepeda statis
  { x: 7.7, z: 1.95, r: 0.7 }, // rak dumbel
  { x: 7.7, z: 7.55, r: 1.05 }, // konter pantry kenca
  { x: 9.9, z: 7.55, r: 1.05 }, // konter pantry katuhu
  { x: 8.6, z: 5.9, r: 1.0 }, // meja luhur pantry
  { x: -3.6, z: -2.75, r: 0.75 }, // pepelakan pamisah
  { x: 0.6, z: -2.75, r: 0.75 },
  { x: 4.8, z: -2.75, r: 0.75 },
]
const DINDING_KACA = [
  // rohangan rapat
  [-11.35, 3.35, -5.9, 3.35],
  [-11.35, 7.85, -5.9, 7.85],
  [-5.9, 3.35, -5.9, 5.6],
  [-5.9, 6.7, -5.9, 7.85],
  // rohangan direktur (panto di z -4.6..-3.5)
  [-11.35, -2.2, -5.9, -2.2],
  [-5.9, -7.85, -5.9, -4.6],
  [-5.9, -3.5, -5.9, -2.2],
]
function kenaDinding(x, z) {
  for (const [x1, z1, x2, z2] of DINDING_KACA) {
    const dx = x2 - x1
    const dz = z2 - z1
    const L2 = dx * dx + dz * dz
    let t = L2 ? ((x - x1) * dx + (z - z1) * dz) / L2 : 0
    t = Math.max(0, Math.min(1, t))
    const px = x1 + t * dx
    const pz = z1 + t * dz
    if ((x - px) ** 2 + (z - pz) ** 2 < 0.35 ** 2) return true
  }
  return false
}
function tabrakan(x, z) {
  if (x < -10.85 || x > 10.85 || z < -7.35 || z > 7.5) return true
  if (kenaDinding(x, z)) return true
  for (const o of RINTANGAN) {
    if ((x - o.x) ** 2 + (z - o.z) ** 2 < o.r ** 2) return true
  }
  return false
}

function WalkControls({ joyRef, orang, onNear }) {
  const camera = useThree((s) => s.camera)
  const gl = useThree((s) => s.gl)
  const s = useRef({ pos: new THREE.Vector3(-0.6, 1.6, 5.2), yaw: 0, pitch: 0, keys: {}, near: null })

  useEffect(() => {
    const st = s.current
    const down = (e) => { st.keys[e.code] = true }
    const up = (e) => { st.keys[e.code] = false }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    const el = gl.domElement
    let dragging = false
    let lx = 0
    let ly = 0
    const pd = (e) => { dragging = true; lx = e.clientX; ly = e.clientY }
    const pm = (e) => {
      if (!dragging) return
      st.yaw -= (e.clientX - lx) * 0.0042
      st.pitch = THREE.MathUtils.clamp(st.pitch - (e.clientY - ly) * 0.0042, -0.85, 0.85)
      lx = e.clientX
      ly = e.clientY
    }
    const pu = () => { dragging = false }
    el.addEventListener('pointerdown', pd)
    window.addEventListener('pointermove', pm)
    window.addEventListener('pointerup', pu)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      el.removeEventListener('pointerdown', pd)
      window.removeEventListener('pointermove', pm)
      window.removeEventListener('pointerup', pu)
    }
  }, [gl])

  useFrame((_, delta) => {
    const st = s.current
    const k = st.keys
    let f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0)
    let r = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0)
    if (joyRef.current.active) {
      f += joyRef.current.y
      r += joyRef.current.x
    }
    const len = Math.hypot(f, r)
    if (len > 0.01) {
      f /= Math.max(1, len)
      r /= Math.max(1, len)
      const speed = (k.ShiftLeft || k.ShiftRight ? 4.4 : 2.2) * Math.min(delta, 0.05)
      const sin = Math.sin(st.yaw)
      const cos = Math.cos(st.yaw)
      const mx = (-sin * f + cos * r) * speed
      const mz = (-cos * f - sin * r) * speed
      const nx = st.pos.x + mx
      const nz = st.pos.z + mz
      if (!tabrakan(nx, st.pos.z)) st.pos.x = nx
      if (!tabrakan(st.pos.x, nz)) st.pos.z = nz
    }
    camera.position.copy(st.pos)
    camera.rotation.order = 'YXZ'
    camera.rotation.set(st.pitch, st.yaw, 0)
    let best = null
    let bd = 1.9
    for (const o of orang) {
      const d = Math.hypot(st.pos.x - o.x, st.pos.z - o.z)
      if (d < bd) { bd = d; best = o.data }
    }
    const bid = best?.id || null
    if (bid !== st.near) {
      st.near = bid
      onNear(best)
    }
  })
  return null
}

/* ===== Gaya UI poek ala Lamplark: panel charcoal tembus pandang, aksen biru ===== */
const panel = {
  background: 'rgba(14, 18, 26, 0.9)',
  color: '#e9eef5',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  borderRadius: 16,
  backdropFilter: 'blur(10px)',
  fontFamily: 'system-ui, sans-serif',
  boxShadow: '0 14px 34px rgba(0, 0, 0, 0.5)',
}
const tabBtn = (active) => ({
  background: active ? '#2f6fd0' : 'rgba(255, 255, 255, 0.07)',
  color: '#fff',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  borderRadius: 999,
  padding: '7px 15px',
  cursor: 'pointer',
  fontSize: 13,
  fontWeight: 700,
  fontFamily: 'system-ui, sans-serif',
  whiteSpace: 'nowrap',
})
const chipStyle = (bg, fg) => ({
  background: bg, color: fg, borderRadius: 999, padding: '3px 9px',
  fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap', display: 'inline-block',
})
const inputStyle = {
  width: '100%', boxSizing: 'border-box', borderRadius: 12,
  border: '1.5px solid rgba(255, 255, 255, 0.18)', background: 'rgba(255, 255, 255, 0.06)',
  color: '#eef3f9', padding: '9px 11px', fontSize: 13, fontFamily: 'system-ui, sans-serif', resize: 'vertical',
}
const btnPrimary = (disabled) => ({
  width: '100%', padding: '11px 13px', borderRadius: 12, border: 'none',
  background: '#2f6fd0', color: '#fff', fontSize: 14, fontWeight: 700,
  fontFamily: 'system-ui, sans-serif', boxShadow: '0 4px 14px rgba(30, 80, 160, 0.45)',
  opacity: disabled ? 0.45 : 1, cursor: disabled ? 'not-allowed' : 'pointer',
})
const Avatar = ({ person, size = 36 }) => (
  <div style={{
    width: size, height: size, borderRadius: '50%', background: person.shirt || '#666',
    color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 800, fontSize: size * 0.44, flexShrink: 0,
    border: '2px solid rgba(255,255,255,0.25)',
  }}>
    {person.name.charAt(0)}
  </div>
)
const statusChip = (st) =>
  st === 'selesai' ? chipStyle('rgba(76,154,82,0.25)', '#8fd694')
  : st === 'dikerjakan' ? chipStyle('rgba(224,165,31,0.25)', '#f2c94c')
  : st === 'antri' ? chipStyle('rgba(255,255,255,0.12)', '#a9bccd')
  : chipStyle('rgba(217,83,79,0.25)', '#ff9d97')
const statusLabel = (st) => (st === 'selesai' ? '✔ Selesai' : st === 'dikerjakan' ? '⏳ Dikerjakan…' : st === 'antri' ? '📌 Antri' : '✖ Gagal')
/* Badge prioritas tugas: Tinggi merah, Sedang kuning, Rendah abu */
const prioChip = (p) =>
  p === 'Tinggi' ? chipStyle('rgba(217,83,79,0.3)', '#ff9d97')
  : p === 'Rendah' ? chipStyle('rgba(255,255,255,0.12)', '#a9bccd')
  : chipStyle('rgba(224,165,31,0.28)', '#f2c94c')
const PRIORITAS = ['Rendah', 'Sedang', 'Tinggi']
/* Judul otomatis dari potongan instruksi (bila user tidak mengisi judul) */
const buatJudul = (instr) => {
  const s = (instr || '').replace(/\s+/g, ' ').trim()
  return s.length > 52 ? s.slice(0, 52).trimEnd() + '…' : s || 'Tugas'
}
const fmtWaktu = (ms) => {
  if (!ms) return '-'
  try {
    return new Date(ms).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
  } catch { return '-' }
}
const fmtDurasi = (mulai, selesai) => {
  if (!mulai || !selesai) return null
  const s = Math.max(0, Math.round((selesai - mulai) / 1000))
  if (s < 60) return `±${s} detik`
  const m = Math.floor(s / 60)
  const d = s % 60
  if (m < 60) return d ? `${m} mnt ${d} dtk` : `${m} mnt`
  const j = Math.floor(m / 60)
  return `${j} jam ${m % 60} mnt`
}

/* ===== Layanan Tim: satu permintaan layanan kepegawaian diproses berurutan ===== */
const TAHAP_PROYEK = [
  { agentKey: 'data', peran: 'Verifikasi Data' },
  { agentKey: 'kp', peran: 'Cek Kenaikan Pangkat' },
  { agentKey: 'kgb', peran: 'Cek KGB' },
  { agentKey: 'cuti', peran: 'Proses Cuti' },
  { agentKey: 'penghargaan', peran: 'Usulan Penghargaan' },
  { agentKey: 'surat', peran: 'Surat & Dokumen Akhir' },
]
const agenDariKey = (key) => WORKSTATIONS.find((w) => w.agentKey === key)
const ringkas = (t, n = 1000) => (t && t.length > n ? t.slice(0, n) + '…' : t || '')

function promptTahap(i, instr, prev) {
  const konteks = prev
    .map((p) => `--- Hasil tahap ${p.peran} (${p.oleh}) ---\n${ringkas(p.hasil)}`)
    .join('\n\n')
  const dasar = `Layanan tim SIMPEG: "${instr}"\n\n${konteks}\n\nTugasmu sekarang: `
  switch (i) {
    case 0:
      return `Layanan tim SIMPEG: "${instr}"\n\nTugasmu: lakukan VERIFIKASI DATA — identifikasi pegawai yang terkait dengan permintaan layanan ini dari data resmi, periksa kelengkapan dan konsistensi data mereka, dan sebutkan siapa saja yang relevan beserta data kuncinya (nama, pangkat, grup, bidang, masa kerja, masa pangkat). Tulis ringkas dan terstruktur.`
    case 1:
      return dasar + 'periksa aspek KENAIKAN PANGKAT berdasarkan hasil verifikasi di atas: pegawai mana yang status KP-nya perlu dicek, periode kenaikan berikutnya, dan syarat/berkas yang masih harus dilengkapi.'
    case 2:
      return dasar + 'periksa aspek KENAIKAN GAJI BERKALA (KGB) berdasarkan tahap-tahap sebelumnya: pegawai mana yang KGB-nya sudah dekat atau jatuh tempo, perkiraan tanggalnya, dan hal yang perlu disiapkan untuk penerbitan SK KGB.'
    case 3:
      return dasar + 'proses aspek CUTI berdasarkan tahap-tahap sebelumnya: pegawai mana yang terkait pengajuan/sisa cuti dalam permintaan ini, jenis cuti yang relevan menurut ketentuan, dan langkah prosesnya.'
    case 4:
      return dasar + 'susun USULAN PENGHARGAAN berdasarkan tahap-tahap sebelumnya: pegawai mana yang mendekati atau mencapai milestone Satyalancana, jenis tanda jasanya, dan berkas usulan yang perlu disiapkan.'
    default:
      return dasar + 'susun SURAT & DOKUMEN AKHIR yang merangkum seluruh hasil tahap sebelumnya menjadi surat dinas/dokumen resmi yang siap dipakai (format tata naskah dinas: perihal, isi ringkas hasil tiap pemeriksaan, dan penutup). Lengkapi nama/nomor/tanggal yang belum diketahui dengan penanda kurung siku.'
  }
}

/* ===== Data Pegawai (tab Pegawai) ===== */
const BIDANG_LIST = [...new Set(PEGAWAI.map((p) => p.bidang).filter(Boolean))]
const parseTglDMY = (s) => {
  if (!s) return null
  const [d, m, y] = String(s).split('-').map(Number)
  if (!d || !m || !y) return null
  return new Date(y, m - 1, d)
}
const grupBadge = (g) =>
  g === 'PNS' ? chipStyle('rgba(47,111,208,0.3)', '#bcd6f7')
  : g === 'PPPK' ? chipStyle('rgba(107,70,193,0.35)', '#d6bcfa')
  : chipStyle('rgba(232,118,44,0.3)', '#ffc9a3')

const LS_KEY = 'kantor3d-tugas-v1'

function loadTasks() {
  try {
    const raw = localStorage.getItem(LS_KEY)
    const arr = raw ? JSON.parse(raw) : []
    return arr.map((t) => {
      // Migrasi aman: tugas lama belum punya field baru — beri default, jangan crash.
      const dibuatPada = typeof t.dibuatPada === 'number' ? t.dibuatPada
        : t.createdAt ? Date.parse(t.createdAt) || Date.now() : Date.now()
      let status = t.status === 'rengse' ? 'selesai' : t.status
      const base = {
        judul: typeof t.judul === 'string' && t.judul ? t.judul : buatJudul(t.instruction),
        prioritas: PRIORITAS.includes(t.prioritas) ? t.prioritas : 'Sedang',
        mulaiPada: typeof t.mulaiPada === 'number' ? t.mulaiPada : null,
        selesaiPada: typeof t.selesaiPada === 'number' ? t.selesaiPada : null,
        lanjutanDari: t.lanjutanDari || null,
        instruksiApi: t.instruksiApi || null,
        ...t,
        dibuatPada,
        status,
      }
      // tugas yang masih "dikerjakan" saat halaman ditutup dianggap gagal
      if (status === 'jalan' || status === 'dikerjakan') {
        return { ...base, status: 'gagal', result: t.result || 'Halaman ditutup sebelum tugas selesai.', selesaiPada: base.selesaiPada ?? dibuatPada }
      }
      return base
    })
  } catch {
    return []
  }
}

export default function App() {
  const [playing, setPlaying] = useState(true)
  const [hoveredId, setHoveredId] = useState(null)
  const [selected, setSelected] = useState(null)
  const [preset, setPreset] = useState(null)
  const [activePreset, setActivePreset] = useState('umum')
  const [tasks, setTasks] = useState(loadTasks)
  const [draft, setDraft] = useState('')
  const [judulDraft, setJudulDraft] = useState('')
  const [prioritasDraft, setPrioritasDraft] = useState('Sedang')
  const [lanjutId, setLanjutId] = useState(null) // id tugas yang sedang dibuka form lanjutannya
  const [lanjutTeks, setLanjutTeks] = useState('')
  const [view, setView] = useState('kantor') // kantor | papan | tim | pegawai
  const [cariPegawai, setCariPegawai] = useState('')
  const [grupPegawai, setGrupPegawai] = useState('Semua')
  const [bidangPegawai, setBidangPegawai] = useState('Semua')
  const [pilihPegawai, setPilihPegawai] = useState(null)
  const [walk, setWalk] = useState(false)
  const [nearAgent, setNearAgent] = useState(null)
  const [showProyek, setShowProyek] = useState(false)
  const [proyekDraft, setProyekDraft] = useState('')
  const [proyek, setProyek] = useState(null) // { instruksi, berjalan, tahap: [{agentKey, peran, status}] }
  const [openTaskId, setOpenTaskId] = useState(null)
  const [celebrate, setCelebrate] = useState({}) // agentId -> waktu selesai
  const [now, setNow] = useState(new Date())
  const [lite, setLite] = useState(() => typeof window !== 'undefined' && ((window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || window.innerWidth < 860))
  const timers = useRef({})
  const joyRef = useRef({ active: false, x: 0, y: 0 })
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(tasks.slice(0, 60)))
    } catch { /* abaikan */ }
  }, [tasks])

  const agentStates = useMemo(() => {
    const s = {}
    for (const t of tasks) if (t.status === 'dikerjakan') s[t.agentId] = 'working'
    for (const [id, until] of Object.entries(celebrate)) {
      if (until > Date.now() && !s[id]) s[id] = 'done'
    }
    return s
  }, [tasks, celebrate])

  const orang = useMemo(() => [
    ...WORKSTATIONS.map((w) => ({ data: w, x: w.position[0], z: w.position[2] + 0.78 })),
    ...STANDERS.map((st) => ({ data: st, x: st.position[0], z: st.position[2] })),
  ], [])

  /* Statistik tab Pegawai, dihitung dari data pegawai */
  const statistikPegawai = useMemo(() => {
    const kini = new Date()
    kini.setHours(0, 0, 0, 0)
    const kgbDekat = PEGAWAI.filter((p) => {
      const t = parseTglDMY(p.kgb_tgl)
      if (!t) return false
      const selisih = Math.round((t.getTime() - kini.getTime()) / 86400000)
      return selisih >= 0 && selisih <= 180
    }).length
    return {
      total: PEGAWAI.length,
      pns: PEGAWAI.filter((p) => p.grup === 'PNS').length,
      pppk: PEGAWAI.filter((p) => p.grup === 'PPPK').length,
      tni: PEGAWAI.filter((p) => p.grup === 'TNI').length,
      kpCek: PEGAWAI.filter((p) => (p.kp_status || '').includes('CEK')).length,
      kgbDekat,
      penghargaan: PEGAWAI.filter((p) => p.hargaan).length,
      bup: PEGAWAI.filter((p) => p.bup).length,
    }
  }, [])

  /* Daftar tab Pegawai: saring (grup/bidang/pencarian) + urut pangkat tertinggi dulu */
  const daftarPegawai = useMemo(() => {
    const q = cariPegawai.trim().toLowerCase()
    return PEGAWAI.filter((p) =>
      (grupPegawai === 'Semua' || p.grup === grupPegawai) &&
      (bidangPegawai === 'Semua' || p.bidang === bidangPegawai) &&
      (!q || (p.nama || '').toLowerCase().includes(q) || (p.jabatan || '').toLowerCase().includes(q))
    ).sort((a, b) =>
      (b.kode || 0) - (a.kode || 0) ||
      String(a.pangkat_tmt || '9999-99-99').localeCompare(String(b.pangkat_tmt || '9999-99-99'))
    )
  }, [cariPegawai, grupPegawai, bidangPegawai])

  const handleHover = (id) => {
    setHoveredId(id)
    document.body.style.cursor = id ? 'pointer' : 'auto'
  }
  const goPreset = (key) => {
    setActivePreset(key)
    setPreset({ ...PRESETS[key], nonce: Date.now() })
  }

  const rayakan = (agentId) => {
    setCelebrate((c) => ({ ...c, [agentId]: Date.now() + 4500 }))
    clearTimeout(timers.current[agentId])
    timers.current[agentId] = setTimeout(() => {
      setCelebrate((c) => {
        const n = { ...c }
        delete n[agentId]
        return n
      })
    }, 4600)
  }

  /* Satu panggilan sungguhan ke server AI, dengan 1x percobaan ulang untuk kegagalan sementara. */
  const eksekusiApi = async (agentKey, instruction) => {
    let lastError = null
    // Maksimal 2 percobaan: kegagalan sementara di server AI (5xx / jaringan) dicoba sekali lagi.
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch('/api/task', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ agentKey, instruction }),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok || !data.result) {
          const err = new Error(data.error || 'Server tidak merespons.')
          err.transient = res.status >= 500 || !data.error
          throw err
        }
        return data.result
      } catch (e) {
        lastError = e
        if (e.transient === false || attempt === 1) break
      }
    }
    throw lastError
  }

  /* Masukkan tugas baru ke antrean; runner akan menjalankannya otomatis satu per satu. */
  const antreTugas = ({ agent, instruction, judul, prioritas = 'Sedang', instruksiApi = null, lanjutanDari = null }) => {
    const sekarang = Date.now()
    const task = {
      id: 't' + sekarang.toString(36) + Math.random().toString(36).slice(2, 6),
      agentId: agent.id,
      agentKey: agent.agentKey,
      agentName: agent.name,
      role: agent.role,
      judul: judul || buatJudul(instruction),
      prioritas,
      instruction,
      instruksiApi,
      lanjutanDari,
      status: 'antri',
      result: '',
      dibuatPada: sekarang,
      mulaiPada: null,
      selesaiPada: null,
      createdAt: new Date(sekarang).toISOString(),
    }
    setTasks((ts) => [task, ...ts])
    return task
  }

  const beriTugas = (agent) => {
    const instruction = draft.trim()
    if (instruction.length < 3) return
    antreTugas({
      agent,
      instruction,
      judul: judulDraft.trim() || buatJudul(instruction),
      prioritas: prioritasDraft,
    })
    setDraft('')
    setJudulDraft('')
  }

  /* Panggil satu agen sungguhan lewat server; hasilnya masuk daftar Hasil Pekerjaan. */
  const panggilAgen = async (agent, instruction, label) => {
    const sekarang = Date.now()
    const task = {
      id: 't' + sekarang.toString(36) + Math.random().toString(36).slice(2, 6),
      agentId: agent.id,
      agentKey: agent.agentKey,
      agentName: agent.name,
      role: agent.role,
      judul: buatJudul(label),
      prioritas: 'Sedang',
      instruction: label,
      instruksiApi: null,
      lanjutanDari: null,
      status: 'dikerjakan',
      result: '',
      dibuatPada: sekarang,
      mulaiPada: sekarang,
      selesaiPada: null,
      createdAt: new Date(sekarang).toISOString(),
    }
    setTasks((ts) => [task, ...ts])
    try {
      const result = await eksekusiApi(agent.agentKey, instruction)
      setTasks((ts) => ts.map((t) => (t.id === task.id ? { ...t, status: 'selesai', result, selesaiPada: Date.now() } : t)))
      rayakan(agent.id)
      return result
    } catch (e) {
      setTasks((ts) => ts.map((t) => (t.id === task.id ? { ...t, status: 'gagal', result: '❌ ' + e.message, selesaiPada: Date.now() } : t)))
      throw e
    }
  }

  /* Jalankan proyek tim dari tahap tertentu: 6 tahap berurutan, hasil tiap tahap
     diteruskan ke tahap berikutnya. Bila satu tahap gagal, proyek BERHENTI di tahap
     itu — tahap yang sudah berhasil tidak diulang (hasilnya tersimpan di state proyek). */
  const lanjutkanProyek = async (p0, dariIdx) => {
    const hasil = p0.tahap
      .filter((t) => t.status === 'selesai')
      .map((t) => ({ peran: t.peran, oleh: t.oleh, hasil: t.hasil }))
    setProyek({ ...p0, berjalan: true, gagalDi: null })
    for (let i = dariIdx; i < TAHAP_PROYEK.length; i++) {
      const { agentKey, peran } = TAHAP_PROYEK[i]
      const agent = agenDariKey(agentKey)
      setProyek((p) => ({ ...p, tahap: p.tahap.map((t, j) => (j === i ? { ...t, status: 'dikerjakan' } : t)) }))
      try {
        const result = await panggilAgen(agent, promptTahap(i, p0.instruksi, hasil), `🤝 Layanan Tim — ${peran}: ${p0.instruksi}`)
        hasil.push({ peran, oleh: agent.name, hasil: result })
        setProyek((p) => ({ ...p, tahap: p.tahap.map((t, j) => (j === i ? { ...t, status: 'selesai', hasil: result, oleh: agent.name } : t)) }))
      } catch (e) {
        setProyek((p) => ({
          ...p,
          berjalan: false,
          gagalDi: i,
          tahap: p.tahap.map((t, j) => (j === i ? { ...t, status: 'gagal', error: e.message } : t)),
        }))
        return
      }
    }
    const gabungan = hasil.map((h) => `===== ${h.peran} — ${h.oleh} =====\n${h.hasil}`).join('\n\n')
    const mulai = p0.dimulaiPada || Date.now()
    setTasks((ts) => [
      {
        id: 't' + Date.now().toString(36) + 'tim',
        agentId: 'tim',
        agentKey: 'tim',
        agentName: '🤝 Tim SIMPEG',
        role: 'Layanan Bersama',
        judul: buatJudul(p0.instruksi),
        prioritas: 'Sedang',
        instruction: p0.instruksi,
        instruksiApi: null,
        lanjutanDari: null,
        status: 'selesai',
        result: gabungan,
        dibuatPada: mulai,
        mulaiPada: mulai,
        selesaiPada: Date.now(),
        createdAt: new Date(mulai).toISOString(),
      },
      ...ts,
    ])
    setProyek((p) => ({ ...p, berjalan: false, gagalDi: null, selesai: true }))
    setProyekDraft('')
  }

  const runProyek = () => {
    const instr = proyekDraft.trim()
    if (instr.length < 5 || proyek?.berjalan) return
    const p0 = {
      instruksi: instr,
      berjalan: true,
      gagalDi: null,
      selesai: false,
      dimulaiPada: Date.now(),
      tahap: TAHAP_PROYEK.map((t) => ({ ...t, status: 'menunggu', hasil: null, oleh: null, error: null })),
    }
    setProyek(p0)
    lanjutkanProyek(p0, 0)
  }

  /* Coba lagi HANYA tahap yang gagal, memakai konteks tahap-tahap sebelumnya yang tersimpan. */
  const cobaLagiTahap = () => {
    if (!proyek || proyek.berjalan || proyek.gagalDi == null) return
    lanjutkanProyek(proyek, proyek.gagalDi)
  }

  /* ===== Runner antrean: jalankan tugas 'antri' satu per satu secara otomatis ===== */
  const runnerAktif = useRef(false)
  useEffect(() => {
    if (runnerAktif.current) return
    if (proyek?.berjalan) return // Layanan Tim didahulukan; antrean lanjut setelahnya
    if (tasks.some((t) => t.status === 'dikerjakan')) return
    // antrean FIFO: ambil tugas 'antri' paling lama (daftar ditampilkan terbaru dulu)
    const berikutnya = [...tasks].reverse().find((t) => t.status === 'antri')
    if (!berikutnya) return
    runnerAktif.current = true
    ;(async () => {
      setTasks((ts) => ts.map((t) => (t.id === berikutnya.id ? { ...t, status: 'dikerjakan', mulaiPada: Date.now() } : t)))
      try {
        const result = await eksekusiApi(berikutnya.agentKey, berikutnya.instruksiApi || berikutnya.instruction)
        setTasks((ts) => ts.map((t) => (t.id === berikutnya.id ? { ...t, status: 'selesai', result, selesaiPada: Date.now() } : t)))
        rayakan(berikutnya.agentId)
      } catch (e) {
        setTasks((ts) => ts.map((t) => (t.id === berikutnya.id ? { ...t, status: 'gagal', result: '❌ ' + e.message, selesaiPada: Date.now() } : t)))
      } finally {
        runnerAktif.current = false
      }
    })()
  }, [tasks, proyek?.berjalan])

  const deleteTask = (id) => setTasks((ts) => ts.filter((t) => t.id !== id))

  /* Salin teks: Clipboard API, dengan fallback textarea untuk browser lama/konteks non-aman. */
  const salinTeks = async (teks) => {
    try {
      await navigator.clipboard.writeText(teks)
      return
    } catch { /* lanjut ke fallback */ }
    try {
      const ta = document.createElement('textarea')
      ta.value = teks
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    } catch { /* abaikan */ }
  }
  const copyResult = (text) => { salinTeks(text) }

  /* Unduh hasil tugas sebagai file Markdown. */
  const unduhHasil = (t) => {
    const slug = (t.judul || 'hasil-tugas').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'hasil-tugas'
    const durasi = fmtDurasi(t.mulaiPada, t.selesaiPada)
    const isi =
      `# ${t.judul}\n\n` +
      `Agen: ${t.agentName} · ${t.role}\n` +
      `Prioritas: ${t.prioritas || 'Sedang'}\n` +
      `Dibuat: ${fmtWaktu(t.dibuatPada)} · Selesai: ${fmtWaktu(t.selesaiPada)}${durasi ? ` · Durasi: ${durasi}` : ''}\n` +
      (t.lanjutanDari ? `Lanjutan dari: ${t.lanjutanDari}\n` : '') +
      `\n## Instruksi\n\n${t.instruction}\n\n## Hasil\n\n${t.result || ''}\n`
    const url = URL.createObjectURL(new Blob([isi], { type: 'text/markdown;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = slug + '.md'
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 4000)
  }

  /* Pratinjau Web: bila hasil mengandung dokumen HTML utuh, ekstrak lalu buka
     sebagai halaman web hidup di tab baru (Blob URL). */
  const ekstrakHtml = (teks) => {
    if (!teks) return null
    const blok = teks.match(/```(?:html|HTML)?\s*\n([\s\S]*?)```/)
    if (blok && /<html|<!DOCTYPE/i.test(blok[1])) return blok[1]
    const mulai = teks.search(/<!DOCTYPE html|<html[\s>]/i)
    if (mulai >= 0) {
      const akhir = teks.toLowerCase().lastIndexOf('</html>')
      return akhir > mulai ? teks.slice(mulai, akhir + 7) : teks.slice(mulai)
    }
    return null
  }
  const pratinjauWeb = (t) => {
    const html = ekstrakHtml(t.result)
    if (!html) return
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }))
    window.open(url, '_blank', 'noopener')
    setTimeout(() => URL.revokeObjectURL(url), 60000)
  }

  /* Ulangi: jalankan ulang instruksi yang sama sebagai tugas BARU dalam antrean. */
  const ulangiTugas = (t) => {
    const agent = agenDariKey(t.agentKey)
    if (!agent) return
    antreTugas({
      agent,
      instruction: t.instruction,
      judul: t.judul,
      prioritas: t.prioritas || 'Sedang',
      instruksiApi: t.instruksiApi || null,
      lanjutanDari: t.lanjutanDari || null,
    })
  }

  /* Lanjutkan: instruksi lanjutan untuk agen yang sama, dengan konteks ringkas hasil sebelumnya. */
  const kirimLanjutan = (t) => {
    const lanjutan = lanjutTeks.trim()
    if (lanjutan.length < 3) return
    const agent = agenDariKey(t.agentKey)
    if (!agent) return
    const instruksiApi = (
      `Konteks hasil pekerjaan sebelumnya untuk tugas "${t.judul}":\n${ringkas(t.result, 3000)}\n\nInstruksi lanjutan: ${lanjutan}`
    ).slice(0, 8000)
    antreTugas({
      agent,
      instruction: lanjutan,
      judul: buatJudul(lanjutan),
      prioritas: t.prioritas || 'Sedang',
      instruksiApi,
      lanjutanDari: t.judul,
    })
    setLanjutId(null)
    setLanjutTeks('')
  }

  const selectedBusy = selected?.agentKey && agentStates[selected.id] === 'working'
  const runningCount = tasks.filter((t) => t.status === 'dikerjakan').length
  const antriCount = tasks.filter((t) => t.status === 'antri').length
  const runningTask = tasks.find((t) => t.status === 'dikerjakan')
  const jam = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.')
  const proyekPersen = proyek ? Math.round((proyek.tahap.filter((t) => t.status === 'selesai').length / proyek.tahap.length) * 100) : 0

  const bukaKantor = () => { setView('kantor'); setWalk(false) }
  const bukaMasuk = () => { setView('kantor'); setWalk(true); setSelected(null) }
  const bicara = (person) => { setSelected(person); setWalk(false) }

  /* Tombol E untuk bicara saat mode Masuk */
  useEffect(() => {
    if (!walk) return
    const h = (e) => { if (e.code === 'KeyE' && nearAgent) bicara(nearAgent) }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [walk, nearAgent])

  /* Joystick sentuh untuk mode Masuk di HP */
  const joyHandlers = {
    onPointerDown: (e) => { e.currentTarget.setPointerCapture(e.pointerId); joyMove(e) },
    onPointerMove: (e) => { if (joyRef.current.active) joyMove(e) },
    onPointerUp: () => { joyRef.current = { active: false, x: 0, y: 0 }; setJoyKnob({ x: 0, y: 0 }) },
    onPointerCancel: () => { joyRef.current = { active: false, x: 0, y: 0 }; setJoyKnob({ x: 0, y: 0 }) },
  }
  const joyMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    let dx = e.clientX - (rect.left + rect.width / 2)
    let dy = e.clientY - (rect.top + rect.height / 2)
    const len = Math.hypot(dx, dy)
    const max = rect.width / 2 - 6
    if (len > max) { dx = (dx / len) * max; dy = (dy / len) * max }
    joyRef.current = { active: true, x: dx / max, y: -dy / max }
    setJoyKnob({ x: dx, y: dy })
  }

  const aksiBtn = (color) => ({ background: 'transparent', border: 'none', color, cursor: 'pointer', fontSize: 12.5, fontWeight: 600, padding: 0 })
  const taskCard = (t, compact = false) => {
    const durasi = fmtDurasi(t.mulaiPada, t.selesaiPada)
    const bisaDiagen = t.agentKey !== 'tim' // tugas gabungan Tim SIMPEG tidak bisa dilanjutkan/di ulangi per agen
    return (
      <div key={t.id} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', borderLeft: `4px solid ${t.status === 'selesai' ? '#4c9a52' : t.status === 'dikerjakan' ? '#e0a51f' : t.status === 'antri' ? '#7186a0' : '#d9534f'}`, borderRadius: 12, padding: '9px 11px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
          <div style={{ fontSize: 13, fontWeight: 800, lineHeight: 1.3 }}>{t.judul}</div>
          <span style={statusChip(t.status)}>{statusLabel(t.status)}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12, fontWeight: 700 }}>{t.agentName} <span style={{ color: '#9fb2c8', fontWeight: 600 }}>· {t.role}</span></span>
          <span style={prioChip(t.prioritas)}>{t.prioritas || 'Sedang'}</span>
        </div>
        {t.lanjutanDari && <div style={{ fontSize: 11.5, color: '#9fc1e8', marginTop: 3 }}>↪ lanjutan dari: {t.lanjutanDari}</div>}
        <div style={{ fontSize: 12, color: '#a9bccd', marginTop: 3 }}>“{t.instruction}”</div>
        <div style={{ fontSize: 10.5, color: '#7186a0', marginTop: 3, lineHeight: 1.6 }}>
          Dibuat {fmtWaktu(t.dibuatPada)}
          {t.status === 'antri' && <> · menunggu antrean — dijalankan otomatis</>}
          {t.status === 'dikerjakan' && t.mulaiPada && <> · mulai {fmtWaktu(t.mulaiPada)}</>}
          {(t.status === 'selesai' || t.status === 'gagal') && t.selesaiPada && <> · selesai {fmtWaktu(t.selesaiPada)}{durasi ? ` · durasi ${durasi}` : ''}</>}
        </div>
        {t.result && (
          <>
            <button onClick={() => setOpenTaskId(openTaskId === t.id ? null : t.id)} style={{ background: 'transparent', border: 'none', color: '#7db4f0', cursor: 'pointer', fontSize: 12.5, fontWeight: 600, padding: 0, marginTop: 5 }}>
              {openTaskId === t.id ? '▲ Sembunyikan hasil' : '▼ Lihat hasil'}
            </button>
            {openTaskId === t.id && (
              <div style={{ fontSize: 12.5, lineHeight: 1.55, whiteSpace: 'pre-wrap', background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '9px 10px', marginTop: 6, maxHeight: compact ? 200 : 300, overflowY: 'auto', color: '#dbe5f0' }}>
                {t.result}
              </div>
            )}
          </>
        )}
        {(t.status === 'selesai' || t.status === 'gagal') && (
          <div style={{ display: 'flex', gap: 12, marginTop: 7, flexWrap: 'wrap' }}>
            {t.status === 'selesai' && bisaDiagen && (
              <button onClick={() => { setLanjutId(lanjutId === t.id ? null : t.id); setLanjutTeks('') }} style={aksiBtn('#9fc1e8')}>↪ Lanjutkan</button>
            )}
            {t.status === 'gagal' && bisaDiagen && (
              <button onClick={() => ulangiTugas(t)} style={aksiBtn('#f2c94c')}>🔁 Coba Lagi</button>
            )}
            {t.status === 'selesai' && bisaDiagen && (
              <button onClick={() => ulangiTugas(t)} style={aksiBtn('#9fc1e8')}>🔁 Ulangi</button>
            )}
            {t.result && <button onClick={() => copyResult(t.result)} style={aksiBtn('#9fc1e8')}>📄 Salin</button>}
            {t.result && <button onClick={() => unduhHasil(t)} style={aksiBtn('#9fc1e8')}>⬇ Unduh</button>}
            {t.result && ekstrakHtml(t.result) && <button onClick={() => pratinjauWeb(t)} style={aksiBtn('#8be0a4')}>🌐 Pratinjau Web</button>}
            <button onClick={() => deleteTask(t.id)} style={aksiBtn('#ff9d97')}>🗑 Hapus</button>
          </div>
        )}
        {lanjutId === t.id && t.status === 'selesai' && (
          <div style={{ marginTop: 8 }}>
            <textarea
              value={lanjutTeks}
              onChange={(e) => setLanjutTeks(e.target.value)}
              placeholder={`Instruksi lanjutan untuk ${t.agentName} (${t.role}) — hasil sebelumnya ikut dibawa sebagai konteks…`}
              rows={3}
              maxLength={2000}
              style={{ ...inputStyle }}
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 7 }}>
              <button onClick={() => kirimLanjutan(t)} disabled={lanjutTeks.trim().length < 3} style={{ background: '#2f6fd0', color: '#fff', border: 'none', borderRadius: 9, padding: '7px 13px', fontSize: 12.5, fontWeight: 700, cursor: lanjutTeks.trim().length < 3 ? 'not-allowed' : 'pointer', opacity: lanjutTeks.trim().length < 3 ? 0.45 : 1, fontFamily: 'system-ui, sans-serif' }}>
                🚀 Kirim Lanjutan
              </button>
              <button onClick={() => { setLanjutId(null); setLanjutTeks('') }} style={{ background: 'rgba(255,255,255,0.08)', color: '#dbe5f0', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 9, padding: '7px 13px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'system-ui, sans-serif' }}>
                Batal
              </button>
            </div>
          </div>
        )}
        {!t.result && t.status === 'antri' && (
          <button onClick={() => deleteTask(t.id)} style={{ ...aksiBtn('#ff9d97'), marginTop: 5 }}>🗑 Batalkan</button>
        )}
      </div>
    )
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', background: '#0b0e13' }}>
      <style>{`@media (max-width: 860px){ .panel-kanan{ display:none !important; } } @media (max-width: 560px){ .panel-kenca{ width: calc(100vw - 24px) !important; } .tab-label{ display:none; } }`}</style>
      <Canvas
        shadows
        dpr={lite ? [1, 1.25] : [1, 1.75]}
        gl={{ antialias: true, powerPreference: 'high-performance', toneMappingExposure: 1.15 }}
        camera={{ position: PRESETS.umum.pos, fov: 35, near: 0.1, far: 120 }}
        onPointerMissed={() => { if (!walk) setSelected(null) }}
      >
        <StudioEnv />
        {!lite && <SoftShadows size={22} samples={12} focus={0.55} />}
        <Suspense fallback={null}>
          <OfficeScene
            lite={lite}
            playing={playing}
            hoveredId={hoveredId}
            selectedId={selected?.id}
            agentStates={agentStates}
            onHover={handleHover}
            onSelect={setSelected}
          />
        </Suspense>
        {!walk && (
          <>
            <OrbitControls
              makeDefault
              enableDamping
              dampingFactor={0.08}
              minDistance={3.5}
              maxDistance={30}
              maxPolarAngle={Math.PI / 2.15}
              target={PRESETS.umum.target}
            />
            <CameraRig preset={preset} />
          </>
        )}
        {walk && <WalkControls joyRef={joyRef} orang={orang} onNear={setNearAgent} />}
      </Canvas>

      {/* Bar luhur: brand + tab + jam + kamera */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, zIndex: 30,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: '8px 12px', padding: '9px 14px',
        background: 'rgba(11, 14, 20, 0.92)', color: '#fff', fontFamily: 'system-ui, sans-serif',
        borderBottom: '1px solid rgba(255,255,255,0.09)', backdropFilter: 'blur(10px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: 21, background: '#e8762c', borderRadius: 11, width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🏢</div>
          <div>
            <div style={{ fontSize: 16.5, fontWeight: 800, lineHeight: 1.15 }}>SIMPEG</div>
            <div style={{ fontSize: 11, color: '#9fb2c8' }}>Puslapbinkuhan Kemhan</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button style={tabBtn(view === 'kantor' && !walk)} onClick={bukaKantor}>🏠 <span className="tab-label">Kantor</span></button>
          <button style={tabBtn(walk)} onClick={bukaMasuk}>🚶 <span className="tab-label">Masuk</span></button>
          <button style={tabBtn(view === 'papan')} onClick={() => { setView('papan'); setWalk(false) }}>📋 <span className="tab-label">Papan</span></button>
          <button style={tabBtn(view === 'tim')} onClick={() => { setView('tim'); setWalk(false) }}>👥 <span className="tab-label">Tim</span></button>
          <button style={tabBtn(view === 'pegawai')} onClick={() => { setView('pegawai'); setWalk(false) }}>🗂 <span className="tab-label">Pegawai</span></button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {view === 'kantor' && !walk && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 2, background: 'rgba(255,255,255,0.07)', borderRadius: 999, padding: 3 }}>
              {Object.entries(PRESETS).map(([key]) => (
                <button key={key} onClick={() => goPreset(key)} style={{
                  background: activePreset === key ? '#eef3f9' : 'transparent',
                  color: activePreset === key ? '#14202e' : '#dbe5f0',
                  border: 'none', borderRadius: 999, padding: '5px 11px', cursor: 'pointer',
                  fontSize: 12, fontWeight: 700, fontFamily: 'system-ui, sans-serif',
                }}>
                  {key === 'umum' ? 'Umum' : key === 'meja' ? 'Meja' : 'Rapat'}
                </button>
              ))}
            </div>
          )}
          <button onClick={() => setPlaying((p) => !p)} style={{ ...tabBtn(false), padding: '7px 11px' }} title={playing ? 'Jeda animasi' : 'Putar animasi'}>
            {playing ? '⏸' : '▶'}
          </button>
          <button onClick={() => setLite((l) => !l)} style={{ ...tabBtn(lite), padding: '7px 11px' }} title={lite ? 'Mode ringan AKTIF (hemat, untuk HP) — klik untuk mode penuh' : 'Mode penuh — klik untuk mode ringan (lebih lancar di HP)'}>
            {lite ? '🐢' : '⚡'}
          </button>
          <div style={{ fontSize: 15, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>{jam}</div>
          <div style={{ display: 'flex' }}>
            {WORKSTATIONS.map((w, i) => (
              <div key={w.id} style={{ marginLeft: i ? -7 : 0, border: '2px solid #0b0e13', borderRadius: '50%' }}>
                <Avatar person={w} size={24} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Panel kenca: proyek + tim / kartu agen */}
      {view === 'kantor' && !walk && (
        <div className="panel-kenca" style={{ ...panel, position: 'absolute', top: 66, left: 12, width: 302, maxWidth: 'calc(100vw - 24px)', maxHeight: 'calc(100vh - 140px)', overflowY: 'auto', padding: '13px 14px', zIndex: 20 }}>
          {proyek && (
            <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: '10px 12px', marginBottom: 12 }}>
              <div style={{ fontSize: 12, color: '#9fb2c8', fontWeight: 700 }}>LAYANAN AYEUNA</div>
              <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 2 }}>“{proyek.instruksi}”</div>
              <div style={{ height: 8, borderRadius: 99, background: 'rgba(255,255,255,0.12)', marginTop: 8, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: proyekPersen + '%', background: '#57a85e', borderRadius: 99, transition: 'width 0.4s' }} />
              </div>
              <div style={{ fontSize: 11.5, color: '#9fb2c8', marginTop: 5 }}>
                {proyek.berjalan ? `⏳ Sedang berjalan — ${proyekPersen}%` : proyek.gagalDi != null ? `❌ Berhenti di tahap ${proyek.tahap[proyek.gagalDi]?.peran} — ${proyekPersen}% (buka Layanan Tim untuk coba lagi)` : proyekPersen === 100 ? '✔ Layanan selesai — 100%' : `Berhenti di ${proyekPersen}%`}
              </div>
            </div>
          )}

          {selected ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Avatar person={selected} size={42} />
                  <div>
                    <div style={{ fontSize: 15.5, fontWeight: 800, lineHeight: 1.2 }}>{selected.name}</div>
                    <div style={{ fontSize: 12.5, color: '#9fc1e8', fontWeight: 700 }}>{selected.role}</div>
                  </div>
                </div>
                <button onClick={() => setSelected(null)} style={{ background: 'transparent', border: 'none', color: '#9fb2c8', cursor: 'pointer', fontSize: 16 }} aria-label="Tutup panel">✕</button>
              </div>
              <div style={{ fontSize: 13, color: '#c3d2e2', marginTop: 9, lineHeight: 1.5 }}>
                {selectedBusy ? '⏳ Sedang mengerjakan tugas Anda…' : selected.status}
              </div>
              {selected.agentKey ? (
                <>
                  {selected.skills && (
                    <div style={{ marginTop: 10 }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: '#9fb2c8', letterSpacing: 0.4 }}>KEAHLIAN</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 5 }}>
                        {selected.skills.map((sk) => <span key={sk} style={chipStyle('rgba(47,111,208,0.3)', '#bcd6f7')}>{sk}</span>)}
                      </div>
                    </div>
                  )}
                  {selected.tools && (
                    <div style={{ marginTop: 9 }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: '#9fb2c8', letterSpacing: 0.4 }}>ALAT</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 5 }}>
                        {selected.tools.map((tl) => <span key={tl} style={chipStyle('rgba(255,255,255,0.1)', '#dbe5f0')}>🛠 {tl}</span>)}
                      </div>
                    </div>
                  )}
                  <div style={{ fontSize: 12.5, color: '#8fa5bd', marginTop: 10, lineHeight: 1.5 }}>💡 {selected.skill}</div>
                  <input
                    value={judulDraft}
                    onChange={(e) => setJudulDraft(e.target.value)}
                    placeholder="Judul tugas (opsional — kosongkan untuk judul otomatis)"
                    maxLength={80}
                    style={{ ...inputStyle, marginTop: 10 }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 9 }}>
                    <span style={{ fontSize: 11, fontWeight: 800, color: '#9fb2c8', letterSpacing: 0.4 }}>PRIORITAS</span>
                    {PRIORITAS.map((p) => (
                      <button key={p} onClick={() => setPrioritasDraft(p)} style={{
                        border: prioritasDraft === p ? '1.5px solid #e9eef5' : '1.5px solid rgba(255,255,255,0.15)',
                        background: prioritasDraft === p ? (p === 'Tinggi' ? 'rgba(217,83,79,0.4)' : p === 'Rendah' ? 'rgba(255,255,255,0.18)' : 'rgba(224,165,31,0.4)') : 'rgba(255,255,255,0.05)',
                        color: '#eef3f9', borderRadius: 999, padding: '4px 11px', cursor: 'pointer',
                        fontSize: 12, fontWeight: 700, fontFamily: 'system-ui, sans-serif',
                      }}>
                        {p}
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`Tulis tugas untuk ${selected.name.split(' ')[0]}…`}
                    rows={3}
                    maxLength={2000}
                    style={{ ...inputStyle, marginTop: 9 }}
                  />
                  <button onClick={() => beriTugas(selected)} disabled={draft.trim().length < 3} style={{ ...btnPrimary(draft.trim().length < 3), marginTop: 9 }}>
                    {selectedBusy ? '🚀 Beri Tugas (masuk antrean)' : '🚀 Beri Tugas'}
                  </button>
                  <div style={{ fontSize: 11.5, color: '#7186a0', marginTop: 8, lineHeight: 1.5 }}>
                    Tugas masuk antrean dan dijalankan sungguhan oleh AI di server, satu per satu. Boleh memberi banyak tugas sekaligus — hasilnya muncul di Saluran Tim dan Papan.
                  </div>
                </>
              ) : (
                <div style={{ fontSize: 11.5, color: '#7186a0', marginTop: 8, lineHeight: 1.5 }}>
                  {selected.kind === 'agen'
                    ? 'Staf pendukung kantor — tidak menerima tugas AI. Yang bisa diberi tugas adalah 6 agen di meja kerja.'
                    : 'Stasiun kerja — meja kayu, monitor ultrawide melengkung, dan kursi kantor.'}
                </div>
              )}
            </>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 14.5, fontWeight: 800 }}>👥 Tim</div>
                <span style={chipStyle('rgba(255,255,255,0.1)', '#c3d2e2')}>{runningCount ? `${runningCount} bekerja` : 'semua siaga'}{antriCount ? ` · ${antriCount} antri` : ''}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10 }}>
                {WORKSTATIONS.map((w) => {
                  const st = agentStates[w.id]
                  const tugasAktif = tasks.find((t) => t.agentId === w.id && t.status === 'dikerjakan')
                  return (
                    <button key={w.id} onClick={() => setSelected(w)} style={{
                      display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left',
                      background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: 12, padding: '8px 10px', cursor: 'pointer', color: '#e9eef5',
                      fontFamily: 'system-ui, sans-serif',
                    }}>
                      <Avatar person={w} size={34} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13.5, fontWeight: 700 }}>{w.name.split(' ')[0]} <span style={{ color: '#9fb2c8', fontWeight: 600, fontSize: 12 }}>· {w.role}</span></div>
                        <div style={{ fontSize: 11.5, color: st === 'working' ? '#f2c94c' : st === 'done' ? '#8fd694' : '#8fa5bd', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {st === 'working' ? `⏳ ${ringkas(tugasAktif?.instruction || 'mengerjakan tugas', 34)}` : st === 'done' ? '✔ Baru selesai' : 'Siaga'}
                        </div>
                      </div>
                      <span style={{ width: 9, height: 9, borderRadius: '50%', background: st === 'working' ? '#f2c94c' : st === 'done' ? '#57a85e' : '#5b7189', flexShrink: 0 }} />
                    </button>
                  )
                })}
              </div>
              <button onClick={() => setShowProyek((sv) => !sv)} style={{ ...btnPrimary(false), marginTop: 12, background: '#e8762c', boxShadow: '0 4px 14px rgba(200, 100, 30, 0.4)' }}>
                🤝 Layanan Tim
              </button>
              {showProyek && (
                <div style={{ marginTop: 11 }}>
                  <div style={{ fontSize: 12.5, color: '#a9bccd', lineHeight: 1.55 }}>
                    Tulis <b style={{ color: '#e9eef5' }}>satu permintaan layanan kepegawaian</b> — <b style={{ color: '#e9eef5' }}>tim SIMPEG</b> memprosesnya berurutan: verifikasi data → cek KP → cek KGB → proses cuti → usulan penghargaan → surat &amp; dokumen akhir. Hasil setiap tahap diteruskan sebagai konteks ke tahap berikutnya.
                  </div>
                  {proyek && (
                    <div style={{ marginTop: 9, display: 'flex', flexDirection: 'column', gap: 5 }}>
                      {proyek.tahap.map((t, i) => {
                        const a = agenDariKey(t.agentKey)
                        return (
                          <div key={i} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '7px 10px', fontSize: 12.5 }}>
                            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                              <span>{t.status === 'selesai' ? '✅' : t.status === 'dikerjakan' ? '⏳' : t.status === 'gagal' ? '❌' : '⚪'}</span>
                              <span><b>{a?.name.split(' ')[0]}</b> · {t.peran}{t.status === 'dikerjakan' && <span style={{ color: '#f2c94c', fontWeight: 600 }}> — dikerjakan…</span>}</span>
                            </div>
                            {t.status === 'gagal' && t.error && (
                              <div style={{ fontSize: 11.5, color: '#ff9d97', marginTop: 3 }}>Gagal: {t.error}</div>
                            )}
                          </div>
                        )
                      })}
                      {proyek.gagalDi != null && !proyek.berjalan && (
                        <button onClick={cobaLagiTahap} style={{ ...btnPrimary(false), background: '#b3541e', boxShadow: '0 4px 14px rgba(160, 80, 20, 0.4)' }}>
                          🔁 Coba Lagi Tahap Ini
                        </button>
                      )}
                      {proyek.gagalDi != null && !proyek.berjalan && (
                        <div style={{ fontSize: 11.5, color: '#7186a0', lineHeight: 1.5 }}>
                          Tahap yang sudah ✅ tidak akan diulang — percobaan dilanjutkan dari tahap yang gagal memakai hasil tahap sebelumnya.
                        </div>
                      )}
                    </div>
                  )}
                  {!proyek?.berjalan && (
                    <>
                      <textarea
                        value={proyekDraft}
                        onChange={(e) => setProyekDraft(e.target.value)}
                        placeholder="Contoh: Periksa pegawai yang KGB-nya jatuh tempo semester ini, lalu siapkan surat pemberitahuannya…"
                        rows={3}
                        maxLength={1000}
                        style={{ ...inputStyle, marginTop: 10 }}
                      />
                      <button onClick={runProyek} disabled={proyekDraft.trim().length < 5 || runningCount > 0} style={{ ...btnPrimary(proyekDraft.trim().length < 5 || runningCount > 0), marginTop: 9 }}>
                        🚀 Jalankan Layanan Tim
                      </button>
                      <div style={{ fontSize: 11.5, color: '#7186a0', marginTop: 8, lineHeight: 1.5 }}>
                        {runningCount > 0
                          ? 'Tunggu tugas yang sedang dikerjakan selesai dulu — layanan tim berjalan satu proses pada satu waktu.'
                          : 'Enam tahap dijalankan berurutan oleh AI sungguhan — bisa memakan waktu beberapa menit. Agen yang bekerja akan mengetik di mejanya.'}
                      </div>
                    </>
                  )}
                </div>
              )}
              <div style={{ fontSize: 11.5, color: '#7186a0', marginTop: 12, lineHeight: 1.6 }}>
                Klik agen di daftar atau langsung di mejanya untuk memberi tugas. Atau pakai mode 🚶 Masuk untuk berjalan menghampiri mereka.
              </div>
            </>
          )}
        </div>
      )}

      {/* Panel katuhu: Saluran Tim */}
      {view === 'kantor' && !walk && (
        <div className="panel-kanan" style={{ ...panel, position: 'absolute', top: 66, right: 12, width: 332, maxWidth: 'calc(100vw - 24px)', maxHeight: 'calc(100vh - 140px)', display: 'flex', flexDirection: 'column', padding: '13px 14px', zIndex: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 14.5, fontWeight: 800 }}>💬 Saluran Tim</div>
            <span style={chipStyle('rgba(255,255,255,0.1)', '#c3d2e2')}>{tasks.length} pesan</span>
          </div>
          <div style={{ overflowY: 'auto', marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8, paddingRight: 2 }}>
            {tasks.length === 0 ? (
              <div style={{ fontSize: 12.5, color: '#8fa5bd', lineHeight: 1.6 }}>
                Belum ada aktivitas. Beri tugas ke salah satu agen — percakapan dan hasilnya akan mengalir di saluran ini, seperti obrolan tim.
              </div>
            ) : (
              tasks.slice(0, 30).map((t) => taskCard(t))
            )}
          </div>
        </div>
      )}

      {/* Bar handap: status aktivitas / kontrol mode Masuk */}
      {view === 'kantor' && (
        <div style={{
          position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)', zIndex: 20,
          display: 'flex', alignItems: 'center', gap: 10, maxWidth: 'calc(100vw - 24px)',
          background: 'rgba(11, 14, 20, 0.92)', color: '#e9eef5', border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 999, padding: '8px 16px', fontFamily: 'system-ui, sans-serif', fontSize: 12.5,
          boxShadow: '0 10px 26px rgba(0,0,0,0.5)', backdropFilter: 'blur(10px)', whiteSpace: 'nowrap',
        }}>
          {walk ? (
            <>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>🚶 <b>W A S D</b> jalan · <b>Shift</b> lari · seret untuk melihat · <b>E</b> bicara</span>
              {nearAgent && (
                <button onClick={() => bicara(nearAgent)} style={{ background: '#2f6fd0', color: '#fff', border: 'none', borderRadius: 999, padding: '6px 13px', fontWeight: 700, cursor: 'pointer', fontSize: 12.5, fontFamily: 'system-ui, sans-serif', flexShrink: 0 }}>
                  💬 Bicara dengan {nearAgent.name.split(' ')[0]}
                </button>
              )}
              <button onClick={bukaKantor} style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 999, padding: '6px 13px', fontWeight: 700, cursor: 'pointer', fontSize: 12.5, fontFamily: 'system-ui, sans-serif', flexShrink: 0 }}>
                Keluar
              </button>
            </>
          ) : proyek?.berjalan ? (
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>🤝 Layanan Tim berjalan — tahap {proyek.tahap.findIndex((t) => t.status === 'dikerjakan') + 1 || proyek.tahap.filter((t) => t.status === 'selesai').length}/6 · {proyekPersen}%</span>
          ) : runningTask ? (
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>⏳ <b>{runningTask.agentName.split(' ')[0]}</b> sedang mengerjakan: “{ringkas(runningTask.judul || runningTask.instruction, 44)}”{antriCount ? ` · 📌 ${antriCount} dalam antrean` : ''}</span>
          ) : antriCount ? (
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>📌 {antriCount} tugas dalam antrean — akan dijalankan otomatis…</span>
          ) : (
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>👆 Klik agen untuk memberi tugas — atau masuk mode 🚶 Masuk dan hampiri mereka</span>
          )}
        </div>
      )}

      {/* Joystick mode Masuk (HP) */}
      {walk && (
        <div {...joyHandlers} style={{
          position: 'absolute', left: 18, bottom: 74, zIndex: 25, width: 116, height: 116, borderRadius: '50%',
          background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.2)', touchAction: 'none',
        }}>
          <div style={{
            position: 'absolute', left: '50%', top: '50%', width: 50, height: 50, borderRadius: '50%',
            background: 'rgba(255,255,255,0.28)', border: '1px solid rgba(255,255,255,0.35)',
            transform: `translate(calc(-50% + ${joyKnob.x}px), calc(-50% + ${joyKnob.y}px))`,
          }} />
        </div>
      )}

      {/* Papan tugas (kanban) */}
      {view === 'papan' && (
        <div style={{ position: 'absolute', top: 60, left: 0, right: 0, bottom: 0, zIndex: 15, background: 'rgba(8, 10, 15, 0.72)', backdropFilter: 'blur(3px)', overflowY: 'auto', padding: '16px 14px 22px', fontFamily: 'system-ui, sans-serif' }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap', maxWidth: 1240, margin: '0 auto' }}>
            {[
              { judul: '📌 Antri', warna: '#9fb2c8', isi: [...(proyek ? proyek.tahap.filter((t) => t.status === 'menunggu').map((t) => ({ tahap: t, i: proyek.tahap.indexOf(t) })) : []), ...tasks.filter((t) => t.status === 'antri').map((t) => ({ tugas: t }))] },
              { judul: '🔨 Dikerjakan', warna: '#f2c94c', isi: tasks.filter((t) => t.status === 'dikerjakan').map((t) => ({ tugas: t })) },
              { judul: '✅ Selesai', warna: '#8fd694', isi: tasks.filter((t) => t.status === 'selesai').map((t) => ({ tugas: t })) },
              { judul: '⚠️ Gagal', warna: '#ff9d97', isi: tasks.filter((t) => t.status === 'gagal').map((t) => ({ tugas: t })) },
            ].map((kol) => (
              <div key={kol.judul} style={{ flex: '1 1 250px', minWidth: 240, background: 'rgba(14,18,26,0.92)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: '12px 12px', maxHeight: 'calc(100vh - 120px)', overflowY: 'auto' }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: kol.warna }}>{kol.judul} <span style={{ color: '#7186a0', fontSize: 12 }}>({kol.isi.length})</span></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                  {kol.isi.length === 0 && <div style={{ fontSize: 12.5, color: '#7186a0' }}>Kosong.</div>}
                  {kol.isi.map((item, idx) => item.tahap ? (
                    <div key={'th' + item.i} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 12, padding: '9px 11px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {agenDariKey(item.tahap.agentKey) && <Avatar person={agenDariKey(item.tahap.agentKey)} size={26} />}
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: '#e9eef5' }}>{agenDariKey(item.tahap.agentKey)?.name.split(' ')[0]} · {item.tahap.peran}</div>
                      </div>
                      <div style={{ fontSize: 12, color: '#a9bccd', marginTop: 4 }}>Menunggu giliran dalam Layanan Tim.</div>
                    </div>
                  ) : (
                    <div key={item.tugas.id} style={{ display: 'contents' }}>{taskCard(item.tugas, true)}</div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', fontSize: 12, color: '#7186a0', marginTop: 14 }}>
            Papan ini mengikuti tugas yang Anda berikan — sama seperti papan kerja tim di video.
          </div>
        </div>
      )}

      {/* Tim: kartu profil agen */}
      {view === 'tim' && (
        <div style={{ position: 'absolute', top: 60, left: 0, right: 0, bottom: 0, zIndex: 15, background: 'rgba(8, 10, 15, 0.72)', backdropFilter: 'blur(3px)', overflowY: 'auto', padding: '16px 14px 22px', fontFamily: 'system-ui, sans-serif' }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', maxWidth: 1080, margin: '0 auto' }}>
            {WORKSTATIONS.map((w) => {
              const st = agentStates[w.id]
              const jumlah = tasks.filter((t) => t.agentId === w.id && t.status === 'selesai').length
              return (
                <div key={w.id} style={{ flex: '1 1 300px', minWidth: 270, background: 'rgba(14,18,26,0.94)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: '16px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Avatar person={w} size={52} />
                    <div>
                      <div style={{ fontSize: 16.5, fontWeight: 800, color: '#eef3f9' }}>{w.name}</div>
                      <div style={{ fontSize: 12.5, color: '#9fc1e8', fontWeight: 700 }}>{w.role}</div>
                    </div>
                    <span style={{ marginLeft: 'auto', width: 10, height: 10, borderRadius: '50%', background: st === 'working' ? '#f2c94c' : st === 'done' ? '#57a85e' : '#5b7189' }} />
                  </div>
                  <div style={{ fontSize: 12.5, color: '#a9bccd', marginTop: 10, lineHeight: 1.55 }}>
                    {st === 'working' ? '⏳ Sedang mengerjakan tugas…' : w.status}
                  </div>
                  <div style={{ fontSize: 12, color: '#7186a0', marginTop: 4 }}>{jumlah} tugas selesai sejauh ini</div>
                  {w.skills && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 10 }}>
                      {w.skills.map((sk) => <span key={sk} style={chipStyle('rgba(47,111,208,0.3)', '#bcd6f7')}>{sk}</span>)}
                    </div>
                  )}
                  {w.tools && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
                      {w.tools.map((tl) => <span key={tl} style={chipStyle('rgba(255,255,255,0.1)', '#dbe5f0')}>🛠 {tl}</span>)}
                    </div>
                  )}
                  <button onClick={() => { setSelected(w); bukaKantor() }} style={{ ...btnPrimary(false), marginTop: 13 }}>
                    🚀 Beri Tugas ke {w.name.split(' ')[0]}
                  </button>
                </div>
              )
            })}
          </div>
          <div style={{ textAlign: 'center', fontSize: 12, color: '#7186a0', marginTop: 14 }}>
            Enam agen AI sungguhan di meja kerja — plus Tania, Fajar, Laras, Bagas, Andi, Rina, dan Joko sebagai staf pendukung di dalam kantor.
          </div>
        </div>
      )}

      {/* Pegawai: data pegawai Puslapbinkuhan Kemhan */}
      {view === 'pegawai' && (
        <div style={{ position: 'absolute', top: 60, left: 0, right: 0, bottom: 0, zIndex: 15, background: 'rgba(8, 10, 15, 0.72)', backdropFilter: 'blur(3px)', overflowY: 'auto', padding: '16px 14px 22px', fontFamily: 'system-ui, sans-serif' }}>
          <div style={{ maxWidth: 1120, margin: '0 auto' }}>
            {/* Strip statistik */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[
                ['Total Pegawai', statistikPegawai.total, '#eef3f9'],
                ['PNS', statistikPegawai.pns, '#bcd6f7'],
                ['PPPK', statistikPegawai.pppk, '#d6bcfa'],
                ['TNI', statistikPegawai.tni, '#ffc9a3'],
                ['KP Perlu Cek', statistikPegawai.kpCek, '#f2c94c'],
                ['KGB ≤ 6 Bulan', statistikPegawai.kgbDekat, '#f2c94c'],
                ['Penghargaan', statistikPegawai.penghargaan, '#8fd694'],
                ['Menuju BUP', statistikPegawai.bup, '#ff9d97'],
              ].map(([label, nilai, warna]) => (
                <div key={label} style={{ flex: '1 1 105px', background: 'rgba(14,18,26,0.92)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, padding: '10px 12px', textAlign: 'center' }}>
                  <div style={{ fontSize: 21, fontWeight: 800, color: warna, lineHeight: 1.1 }}>{nilai}</div>
                  <div style={{ fontSize: 11, color: '#9fb2c8', fontWeight: 700, marginTop: 2 }}>{label}</div>
                </div>
              ))}
            </div>

            {/* Pencarian & saringan */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 12 }}>
              <input
                value={cariPegawai}
                onChange={(e) => setCariPegawai(e.target.value)}
                placeholder="🔎 Cari nama atau jabatan…"
                style={{ ...inputStyle, flex: '1 1 220px', width: 'auto' }}
              />
              <div style={{ display: 'flex', gap: 5 }}>
                {['Semua', 'PNS', 'PPPK', 'TNI'].map((g) => (
                  <button key={g} onClick={() => setGrupPegawai(g)} style={{
                    border: grupPegawai === g ? '1.5px solid #e9eef5' : '1.5px solid rgba(255,255,255,0.15)',
                    background: grupPegawai === g ? '#2f6fd0' : 'rgba(255,255,255,0.05)',
                    color: '#eef3f9', borderRadius: 999, padding: '6px 13px', cursor: 'pointer',
                    fontSize: 12.5, fontWeight: 700, fontFamily: 'system-ui, sans-serif',
                  }}>
                    {g}
                  </button>
                ))}
              </div>
              <select
                value={bidangPegawai}
                onChange={(e) => setBidangPegawai(e.target.value)}
                style={{ ...inputStyle, flex: '0 1 280px', width: 'auto', cursor: 'pointer' }}
              >
                <option value="Semua">Semua Bidang</option>
                {BIDANG_LIST.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
              <span style={{ fontSize: 12, color: '#7186a0' }}>{daftarPegawai.length} pegawai ditampilkan</span>
            </div>

            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap', marginTop: 12 }}>
              {/* Daftar pegawai */}
              <div style={{ flex: '1 1 460px', minWidth: 290, display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 'calc(100vh - 290px)', overflowY: 'auto', paddingRight: 2 }}>
                {daftarPegawai.length === 0 && (
                  <div style={{ fontSize: 13, color: '#8fa5bd', background: 'rgba(14,18,26,0.92)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, padding: '14px 16px' }}>
                    Tidak ada pegawai yang cocok dengan pencarian/saringan ini.
                  </div>
                )}
                {daftarPegawai.map((p, i) => (
                  <button key={p.nrpnip || i} onClick={() => setPilihPegawai(p)} style={{
                    display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left', width: '100%',
                    background: pilihPegawai === p ? 'rgba(47,111,208,0.22)' : 'rgba(14,18,26,0.92)',
                    border: pilihPegawai === p ? '1.5px solid #2f6fd0' : '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 12, padding: '9px 12px', cursor: 'pointer', color: '#e9eef5',
                    fontFamily: 'system-ui, sans-serif',
                  }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.nama}</div>
                      <div style={{ fontSize: 11.5, color: '#9fb2c8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.pangkat || '—'} · {p.bidang}</div>
                    </div>
                    <span style={grupBadge(p.grup)}>{p.grup}</span>
                  </button>
                ))}
              </div>

              {/* Detail Buku Induk */}
              {pilihPegawai && (
                <div style={{ flex: '1 1 340px', minWidth: 290, background: '#f7f2e7', color: '#26344d', borderRadius: 14, padding: '18px 20px', boxShadow: '0 14px 34px rgba(0,0,0,0.5)', position: 'relative' }}>
                  <button onClick={() => setPilihPegawai(null)} style={{ position: 'absolute', top: 10, right: 12, background: 'transparent', border: 'none', color: '#7a6a55', cursor: 'pointer', fontSize: 16 }} aria-label="Tutup detail">✕</button>
                  <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: '#b3541e' }}>BUKU INDUK PEGAWAI</div>
                  <div style={{ fontFamily: 'Georgia, serif', fontSize: 21, fontWeight: 700, lineHeight: 1.25, marginTop: 4 }}>{pilihPegawai.nama}</div>
                  <div style={{ fontSize: 12.5, color: '#7a6a55', marginTop: 2 }}>{pilihPegawai.jabatan || '—'}</div>
                  <div style={{ borderTop: '2px solid #d9c9a8', marginTop: 12, paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {[
                      ['Pangkat / Golongan', pilihPegawai.pangkat],
                      ['NRP / NIP', pilihPegawai.nrpnip],
                      ['Grup', pilihPegawai.grup],
                      ['Bidang', pilihPegawai.bidang],
                      ['Masa Kerja', pilihPegawai.masa_kerja],
                      ['Masa Pangkat', pilihPegawai.masa_pangkat],
                      ['TMT PNS', pilihPegawai.pns_tmt],
                      ['TMT Pangkat', pilihPegawai.pangkat_tmt],
                      ['Status KP', pilihPegawai.kp_status ? pilihPegawai.kp_status + (pilihPegawai.kp_periode ? ` — Periode ${pilihPegawai.kp_periode}` : '') : ''],
                      ['Status KGB', [pilihPegawai.kgb_status, pilihPegawai.kgb_tgl ? `jatuh tempo ${pilihPegawai.kgb_tgl}` : ''].filter(Boolean).join(' · ')],
                      ['Penghargaan', pilihPegawai.hargaan],
                      ['BUP', pilihPegawai.bup],
                    ].map(([label, nilai]) => (
                      <div key={label} style={{ display: 'flex', gap: 10, fontSize: 12.5, lineHeight: 1.5 }}>
                        <span style={{ flex: '0 0 118px', fontWeight: 700, color: '#7a6a55' }}>{label}</span>
                        <span style={{ flex: 1 }}>{nilai || '—'}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ fontSize: 11, color: '#96876c', marginTop: 12, lineHeight: 1.5 }}>
                    Status KP/KGB di atas adalah hasil penyaringan awal (perkiraan) — keputusan resmi mengikuti ketentuan dan kelengkapan berkas.
                  </div>
                </div>
              )}
            </div>
            <div style={{ textAlign: 'center', fontSize: 12, color: '#7186a0', marginTop: 14 }}>
              Data pegawai Puslapbinkuhan Kemhan — klik nama pegawai untuk membuka Buku Induknya.
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
