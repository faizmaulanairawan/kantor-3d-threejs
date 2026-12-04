import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, SoftShadows } from '@react-three/drei'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import * as THREE from 'three'
import OfficeScene from './components/OfficeScene.jsx'
import { WORKSTATIONS, STANDERS } from './data.js'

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
  umum: { label: 'Tampak Umum', pos: [14.5, 11, 14.5], target: [0, 0.3, -0.5] },
  meja: { label: 'Meja Kerja', pos: [3.4, 2.8, 3.8], target: [-1.2, 0.8, -2.4] },
  rapat: { label: 'Ruang Rapat', pos: [-2.6, 3.1, 9.5], target: [-6.8, 0.7, 4.2] },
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
  { x: -7.3, z: 4.6, r: 1.6 }, // meja rapat
  { x: -7.3, z: -4.55, r: 1.45 }, // meja direktur
  { x: 0.2, z: 6.5, r: 1.25 }, // meja resepsi
  { x: -2.6, z: 5.9, r: 1.05 }, // korsi tunggu
  { x: 7.3, z: -2.35, r: 0.85 }, // papan pengumuman
  { x: 9.0, z: -0.2, r: 0.85 }, // bangku loker
  { x: 8.8, z: 1.7, r: 0.8 }, // treadmill
  { x: 8.85, z: 3.4, r: 0.6 }, // sepeda statis
  { x: 6.55, z: 1.1, r: 0.7 }, // rak dumbel
  { x: 6.6, z: 6.5, r: 1.05 }, // konter pantry kenca
  { x: 8.6, z: 6.5, r: 1.05 }, // konter pantry katuhu
  { x: 7.6, z: 4.3, r: 1.0 }, // meja luhur pantry
  { x: -2.2, z: -2.25, r: 0.75 }, // pepelakan pamisah
  { x: 1.4, z: -2.25, r: 0.75 },
  { x: 5.0, z: -2.25, r: 0.75 },
]
const DINDING_KACA = [
  // rohangan rapat
  [-9.85, 2.35, -4.9, 2.35],
  [-9.85, 6.85, -4.9, 6.85],
  [-4.9, 2.35, -4.9, 4.25],
  [-4.9, 5.35, -4.9, 6.85],
  // rohangan direktur (panto di z -3.6..-2.6)
  [-9.85, -1.5, -4.9, -1.5],
  [-4.9, -6.85, -4.9, -3.6],
  [-4.9, -2.6, -4.9, -1.5],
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
  if (x < -9.35 || x > 9.35 || z < -6.35 || z > 6.5) return true
  if (kenaDinding(x, z)) return true
  for (const o of RINTANGAN) {
    if ((x - o.x) ** 2 + (z - o.z) ** 2 < o.r ** 2) return true
  }
  return false
}

function WalkControls({ joyRef, orang, onNear }) {
  const camera = useThree((s) => s.camera)
  const gl = useThree((s) => s.gl)
  const s = useRef({ pos: new THREE.Vector3(-0.6, 1.6, 4.6), yaw: 0, pitch: 0, keys: {}, near: null })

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
  st === 'rengse' ? chipStyle('rgba(76,154,82,0.25)', '#8fd694')
  : st === 'jalan' ? chipStyle('rgba(224,165,31,0.25)', '#f2c94c')
  : chipStyle('rgba(217,83,79,0.25)', '#ff9d97')
const statusLabel = (st) => (st === 'rengse' ? '✔ Selesai' : st === 'jalan' ? '⏳ Dikerjakan…' : '✖ Gagal')
const jamDari = (iso) => {
  try {
    return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  } catch { return '' }
}

/* ===== Proyek Tim: satu proyek besar dikerjakan bersama sesuai keahlian ===== */
const TAHAP_PROYEK = [
  { agentKey: 'riset', peran: 'Riset' },
  { agentKey: 'perencana', peran: 'Perencanaan' },
  { agentKey: 'penulis', peran: 'Konten & Teks' },
  { agentKey: 'devweb', peran: 'Front End' },
  { agentKey: 'devandroid', peran: 'Back End & Data' },
  { agentKey: 'analis', peran: 'Pengujian & Evaluasi' },
]
const agenDariKey = (key) => WORKSTATIONS.find((w) => w.agentKey === key)
const ringkas = (t, n = 1000) => (t && t.length > n ? t.slice(0, n) + '…' : t || '')

function promptTahap(i, instr, prev) {
  const konteks = prev
    .map((p) => `--- Hasil tahap ${p.peran} (${p.oleh}) ---\n${ringkas(p.hasil)}`)
    .join('\n\n')
  const dasar = `Proyek tim: "${instr}"\n\n${konteks}\n\nTugasmu sekarang: `
  switch (i) {
    case 0:
      return `Proyek tim: "${instr}"\n\nTugasmu: lakukan RISET untuk proyek ini — target pengguna, kebutuhan utama, fitur yang relevan dari referensi sejenis, dan hal yang perlu dihindari. Tulis ringkas dan terstruktur.`
    case 1:
      return dasar + 'buat RENCANA proyek berdasarkan hasil riset di atas: struktur/fitur utama, alur penggunaan, dan langkah pengerjaan.'
    case 2:
      return dasar + 'tulis KONTEN/teks untuk proyek ini berdasarkan rencana di atas: judul utama, teks tiap bagian, dan ajakan (CTA).'
    case 3:
      return dasar + 'bangun FRONT END-nya: tulis kode HTML/CSS/JavaScript satu file yang menerapkan rencana dan konten di atas.'
    case 4:
      return dasar + 'rancang BACK END & DATA untuk proyek ini: daftar endpoint API, struktur data, dan contoh kode (server/validasi) yang mendukung front end di atas.'
    default:
      return dasar + 'lakukan PENGUJIAN & EVALUASI akhir: checklist pengujian, risiko atau kelemahan yang kamu temukan dari hasil tahap-tahap di atas, dan rekomendasi apakah proyek siap dirilis.'
  }
}

const LS_KEY = 'kantor3d-tugas-v1'

function loadTasks() {
  try {
    const raw = localStorage.getItem(LS_KEY)
    const arr = raw ? JSON.parse(raw) : []
    // tugas yang masih "berjalan" saat halaman ditutup dianggap gagal
    return arr.map((t) => (t.status === 'jalan' ? { ...t, status: 'gagal', result: t.result || 'Halaman ditutup sebelum tugas selesai.' } : t))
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
  const [view, setView] = useState('kantor') // kantor | papan | tim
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
    for (const t of tasks) if (t.status === 'jalan') s[t.agentId] = 'working'
    for (const [id, until] of Object.entries(celebrate)) {
      if (until > Date.now() && !s[id]) s[id] = 'done'
    }
    return s
  }, [tasks, celebrate])

  const orang = useMemo(() => [
    ...WORKSTATIONS.map((w) => ({ data: w, x: w.position[0], z: w.position[2] + 0.78 })),
    ...STANDERS.map((st) => ({ data: st, x: st.position[0], z: st.position[2] })),
  ], [])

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

  const runTask = async (agent) => {
    const instruction = draft.trim()
    if (instruction.length < 3 || agentStates[agent.id] === 'working') return
    const task = {
      id: 't' + Date.now().toString(36),
      agentId: agent.id,
      agentKey: agent.agentKey,
      agentName: agent.name,
      role: agent.role,
      instruction,
      status: 'jalan',
      result: '',
      createdAt: new Date().toISOString(),
    }
    setTasks((ts) => [task, ...ts])
    setDraft('')
    try {
      const res = await fetch('/api/task', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ agentKey: agent.agentKey, instruction }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.result) throw new Error(data.error || 'Server tidak merespons.')
      setTasks((ts) => ts.map((t) => (t.id === task.id ? { ...t, status: 'rengse', result: data.result } : t)))
      rayakan(agent.id)
    } catch (e) {
      setTasks((ts) => ts.map((t) => (t.id === task.id ? { ...t, status: 'gagal', result: '❌ ' + e.message } : t)))
    }
  }

  /* Panggil satu agen sungguhan lewat server; hasilnya masuk daftar Hasil Pekerjaan. */
  const panggilAgen = async (agent, instruction, label) => {
    const task = {
      id: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      agentId: agent.id,
      agentKey: agent.agentKey,
      agentName: agent.name,
      role: agent.role,
      instruction: label,
      status: 'jalan',
      result: '',
      createdAt: new Date().toISOString(),
    }
    setTasks((ts) => [task, ...ts])
    let lastError = null
    // Maksimal 2 percobaan: kegagalan sementara di server AI (5xx / jaringan) dicoba sekali lagi.
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch('/api/task', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ agentKey: agent.agentKey, instruction }),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok || !data.result) {
          const err = new Error(data.error || 'Server tidak merespons.')
          err.transient = res.status >= 500 || !data.error
          throw err
        }
        setTasks((ts) => ts.map((t) => (t.id === task.id ? { ...t, status: 'rengse', result: data.result } : t)))
        rayakan(agent.id)
        return data.result
      } catch (e) {
        lastError = e
        if (e.transient === false || attempt === 1) break
      }
    }
    setTasks((ts) => ts.map((t) => (t.id === task.id ? { ...t, status: 'gagal', result: '❌ ' + lastError.message } : t)))
    throw lastError
  }

  /* Jalankan proyek tim: 6 tahap berurutan, hasil tiap tahap diteruskan ke tahap berikutnya. */
  const runProyek = async () => {
    const instr = proyekDraft.trim()
    if (instr.length < 5 || proyek?.berjalan) return
    setProyek({ instruksi: instr, berjalan: true, tahap: TAHAP_PROYEK.map((t) => ({ ...t, status: 'menunggu' })) })
    const hasil = []
    for (let i = 0; i < TAHAP_PROYEK.length; i++) {
      const { agentKey, peran } = TAHAP_PROYEK[i]
      const agent = agenDariKey(agentKey)
      setProyek((p) => ({ ...p, tahap: p.tahap.map((t, j) => (j === i ? { ...t, status: 'jalan' } : t)) }))
      try {
        const result = await panggilAgen(agent, promptTahap(i, instr, hasil), `🤝 Proyek Tim — ${peran}: ${instr}`)
        hasil.push({ peran, oleh: agent.name, hasil: result })
        setProyek((p) => ({ ...p, tahap: p.tahap.map((t, j) => (j === i ? { ...t, status: 'rengse' } : t)) }))
      } catch (e) {
        hasil.push({ peran, oleh: agent.name, hasil: `(Tahap ini gagal dijalankan: ${e.message})` })
        setProyek((p) => ({ ...p, tahap: p.tahap.map((t, j) => (j === i ? { ...t, status: 'gagal' } : t)) }))
      }
    }
    const gabungan = hasil.map((h) => `===== ${h.peran} — ${h.oleh} =====\n${h.hasil}`).join('\n\n')
    setTasks((ts) => [
      {
        id: 't' + Date.now().toString(36) + 'tim',
        agentId: 'tim',
        agentKey: 'tim',
        agentName: '🤝 Tim Kantor',
        role: 'Proyek Bersama',
        instruction: instr,
        status: 'rengse',
        result: gabungan,
        createdAt: new Date().toISOString(),
      },
      ...ts,
    ])
    setProyek((p) => ({ ...p, berjalan: false }))
    setProyekDraft('')
  }

  const deleteTask = (id) => setTasks((ts) => ts.filter((t) => t.id !== id))
  const copyResult = (text) => {
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {})
  }

  const selectedBusy = selected?.agentKey && agentStates[selected.id] === 'working'
  const runningCount = tasks.filter((t) => t.status === 'jalan').length
  const runningTask = tasks.find((t) => t.status === 'jalan')
  const jam = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.')
  const proyekPersen = proyek ? Math.round((proyek.tahap.filter((t) => t.status === 'rengse').length / proyek.tahap.length) * 100) : 0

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

  const taskCard = (t, compact = false) => (
    <div key={t.id} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', borderLeft: `4px solid ${t.status === 'rengse' ? '#4c9a52' : t.status === 'jalan' ? '#e0a51f' : '#d9534f'}`, borderRadius: 12, padding: '9px 11px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
        <div style={{ fontSize: 12.5, fontWeight: 700 }}>{t.agentName} <span style={{ color: '#9fb2c8', fontWeight: 600 }}>· {t.role}</span></div>
        <span style={statusChip(t.status)}>{statusLabel(t.status)}</span>
      </div>
      <div style={{ fontSize: 12, color: '#a9bccd', marginTop: 3 }}>“{t.instruction}”</div>
      <div style={{ fontSize: 10.5, color: '#7186a0', marginTop: 2 }}>{jamDari(t.createdAt)}</div>
      {t.result && (
        <>
          <button onClick={() => setOpenTaskId(openTaskId === t.id ? null : t.id)} style={{ background: 'transparent', border: 'none', color: '#7db4f0', cursor: 'pointer', fontSize: 12.5, fontWeight: 600, padding: 0, marginTop: 5 }}>
            {openTaskId === t.id ? '▲ Sembunyikan hasil' : '▼ Lihat hasil'}
          </button>
          {openTaskId === t.id && (
            <>
              <div style={{ fontSize: 12.5, lineHeight: 1.55, whiteSpace: 'pre-wrap', background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '9px 10px', marginTop: 6, maxHeight: compact ? 200 : 300, overflowY: 'auto', color: '#dbe5f0' }}>
                {t.result}
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 7 }}>
                <button onClick={() => copyResult(t.result)} style={{ background: 'transparent', border: 'none', color: '#9fc1e8', cursor: 'pointer', fontSize: 12.5, fontWeight: 600, padding: 0 }}>📄 Salin</button>
                <button onClick={() => deleteTask(t.id)} style={{ background: 'transparent', border: 'none', color: '#ff9d97', cursor: 'pointer', fontSize: 12.5, fontWeight: 600, padding: 0 }}>🗑 Hapus</button>
              </div>
            </>
          )}
        </>
      )}
      {!t.result && t.status !== 'jalan' && (
        <button onClick={() => deleteTask(t.id)} style={{ background: 'transparent', border: 'none', color: '#ff9d97', cursor: 'pointer', fontSize: 12.5, fontWeight: 600, padding: 0, marginTop: 5 }}>🗑 Hapus</button>
      )}
    </div>
  )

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
            <div style={{ fontSize: 16.5, fontWeight: 800, lineHeight: 1.15 }}>Kantor 3D</div>
            <div style={{ fontSize: 11, color: '#9fb2c8' }}>Studio Agen AI · Web &amp; Android</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button style={tabBtn(view === 'kantor' && !walk)} onClick={bukaKantor}>🏠 <span className="tab-label">Kantor</span></button>
          <button style={tabBtn(walk)} onClick={bukaMasuk}>🚶 <span className="tab-label">Masuk</span></button>
          <button style={tabBtn(view === 'papan')} onClick={() => { setView('papan'); setWalk(false) }}>📋 <span className="tab-label">Papan</span></button>
          <button style={tabBtn(view === 'tim')} onClick={() => { setView('tim'); setWalk(false) }}>👥 <span className="tab-label">Tim</span></button>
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
              <div style={{ fontSize: 12, color: '#9fb2c8', fontWeight: 700 }}>PROYEK AYEUNA</div>
              <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 2 }}>“{proyek.instruksi}”</div>
              <div style={{ height: 8, borderRadius: 99, background: 'rgba(255,255,255,0.12)', marginTop: 8, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: proyekPersen + '%', background: '#57a85e', borderRadius: 99, transition: 'width 0.4s' }} />
              </div>
              <div style={{ fontSize: 11.5, color: '#9fb2c8', marginTop: 5 }}>
                {proyek.berjalan ? `⏳ Sedang berjalan — ${proyekPersen}%` : proyekPersen === 100 ? '✔ Proyek selesai — 100%' : `Berhenti di ${proyekPersen}%`}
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
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`Tulis tugas untuk ${selected.name.split(' ')[0]}…`}
                    rows={3}
                    maxLength={2000}
                    style={{ ...inputStyle, marginTop: 10 }}
                  />
                  <button onClick={() => runTask(selected)} disabled={!!selectedBusy || draft.trim().length < 3} style={{ ...btnPrimary(!!selectedBusy || draft.trim().length < 3), marginTop: 9 }}>
                    {selectedBusy ? '⏳ Sedang dikerjakan…' : '🚀 Beri Tugas'}
                  </button>
                  <div style={{ fontSize: 11.5, color: '#7186a0', marginTop: 8, lineHeight: 1.5 }}>
                    Tugas dijalankan sungguhan oleh AI di server. Hasilnya muncul di Saluran Tim dan Papan.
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
                <span style={chipStyle('rgba(255,255,255,0.1)', '#c3d2e2')}>{runningCount ? `${runningCount} bekerja` : 'semua siaga'}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10 }}>
                {WORKSTATIONS.map((w) => {
                  const st = agentStates[w.id]
                  const tugasAktif = tasks.find((t) => t.agentId === w.id && t.status === 'jalan')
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
                🤝 Proyek Tim
              </button>
              {showProyek && (
                <div style={{ marginTop: 11 }}>
                  <div style={{ fontSize: 12.5, color: '#a9bccd', lineHeight: 1.55 }}>
                    Tulis <b style={{ color: '#e9eef5' }}>satu proyek besar</b> — tim membaginya berurutan: <b style={{ color: '#e9eef5' }}>Bimo</b> riset → <b style={{ color: '#e9eef5' }}>Raka</b> rencana → <b style={{ color: '#e9eef5' }}>Sinta</b> konten → <b style={{ color: '#e9eef5' }}>Galih</b> front end → <b style={{ color: '#e9eef5' }}>Nadia</b> back end → <b style={{ color: '#e9eef5' }}>Dewi</b> evaluasi.
                  </div>
                  {proyek && (
                    <div style={{ marginTop: 9, display: 'flex', flexDirection: 'column', gap: 5 }}>
                      {proyek.tahap.map((t, i) => {
                        const a = agenDariKey(t.agentKey)
                        return (
                          <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '7px 10px', fontSize: 12.5 }}>
                            <span>{t.status === 'rengse' ? '✅' : t.status === 'jalan' ? '⏳' : t.status === 'gagal' ? '❌' : '⚪'}</span>
                            <span><b>{a?.name.split(' ')[0]}</b> · {t.peran}{t.status === 'jalan' && <span style={{ color: '#f2c94c', fontWeight: 600 }}> — dikerjakan…</span>}</span>
                          </div>
                        )
                      })}
                    </div>
                  )}
                  {!proyek?.berjalan && (
                    <>
                      <textarea
                        value={proyekDraft}
                        onChange={(e) => setProyekDraft(e.target.value)}
                        placeholder="Contoh: Buat website pemesanan online untuk kedai kopi…"
                        rows={3}
                        maxLength={1000}
                        style={{ ...inputStyle, marginTop: 10 }}
                      />
                      <button onClick={runProyek} disabled={proyekDraft.trim().length < 5} style={{ ...btnPrimary(proyekDraft.trim().length < 5), marginTop: 9 }}>
                        🚀 Jalankan Proyek Tim
                      </button>
                      <div style={{ fontSize: 11.5, color: '#7186a0', marginTop: 8, lineHeight: 1.5 }}>
                        Enam tahap dijalankan berurutan oleh AI sungguhan — bisa memakan waktu beberapa menit. Agen yang bekerja akan mengetik di mejanya.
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
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>🤝 Proyek Tim berjalan — tahap {proyek.tahap.findIndex((t) => t.status === 'jalan') + 1 || proyek.tahap.filter((t) => t.status === 'rengse').length}/6 · {proyekPersen}%</span>
          ) : runningTask ? (
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>⏳ <b>{runningTask.agentName.split(' ')[0]}</b> sedang mengerjakan: “{ringkas(runningTask.instruction, 44)}”</span>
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
              { judul: '📌 Antri', warna: '#9fb2c8', isi: proyek ? proyek.tahap.filter((t) => t.status === 'menunggu').map((t, i) => ({ tahap: t, i })) : [] },
              { judul: '🔨 Dikerjakan', warna: '#f2c94c', isi: tasks.filter((t) => t.status === 'jalan') },
              { judul: '✅ Selesai', warna: '#8fd694', isi: tasks.filter((t) => t.status === 'rengse') },
              { judul: '⚠️ Gagal', warna: '#ff9d97', isi: tasks.filter((t) => t.status === 'gagal') },
            ].map((kol) => (
              <div key={kol.judul} style={{ flex: '1 1 250px', minWidth: 240, background: 'rgba(14,18,26,0.92)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: '12px 12px', maxHeight: 'calc(100vh - 120px)', overflowY: 'auto' }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: kol.warna }}>{kol.judul} <span style={{ color: '#7186a0', fontSize: 12 }}>({kol.isi.length})</span></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                  {kol.isi.length === 0 && <div style={{ fontSize: 12.5, color: '#7186a0' }}>Kosong.</div>}
                  {kol.judul === '📌 Antri'
                    ? kol.isi.map(({ tahap, i }) => {
                        const a = agenDariKey(tahap.agentKey)
                        return (
                          <div key={i} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 12, padding: '9px 11px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              {a && <Avatar person={a} size={26} />}
                              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#e9eef5' }}>{a?.name.split(' ')[0]} · {tahap.peran}</div>
                            </div>
                            <div style={{ fontSize: 12, color: '#a9bccd', marginTop: 4 }}>Menunggu giliran dalam Proyek Tim.</div>
                          </div>
                        )
                      })
                    : kol.isi.map((t) => taskCard(t, true))}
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
              const jumlah = tasks.filter((t) => t.agentId === w.id && t.status === 'rengse').length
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
    </div>
  )
}
