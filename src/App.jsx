import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, SoftShadows } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, BrightnessContrast, SSAO } from '@react-three/postprocessing'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import * as THREE from 'three'
import OfficeScene from './components/OfficeScene.jsx'
import { WORKSTATIONS } from './data.js'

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

/* ===== Desain UI baru: tema terang krem + terracotta + kopi ===== */
const panelStyle = {
  background: 'rgba(255, 249, 240, 0.94)',
  color: '#3a2a1c',
  border: '1px solid rgba(176, 124, 74, 0.4)',
  borderRadius: 18,
  padding: '14px 16px',
  backdropFilter: 'blur(10px)',
  fontFamily: 'system-ui, sans-serif',
  boxShadow: '0 10px 30px rgba(74, 46, 20, 0.28)',
}

/* Tombol di navbar atas */
const navBtnStyle = (active) => ({
  background: active ? '#fff7ec' : 'rgba(255, 255, 255, 0.16)',
  color: active ? '#4a2c14' : '#ffffff',
  border: '1px solid rgba(255, 255, 255, 0.4)',
  borderRadius: 999,
  padding: '8px 14px',
  cursor: 'pointer',
  fontSize: 13,
  fontWeight: 700,
  fontFamily: 'system-ui, sans-serif',
  whiteSpace: 'nowrap',
  transition: 'background 0.15s, color 0.15s',
})

/* Tombol pilihan kamera (segmented) di navbar */
const segBtnStyle = (active) => ({
  background: active ? '#fff7ec' : 'transparent',
  color: active ? '#4a2c14' : '#ffffff',
  border: 'none',
  borderRadius: 999,
  padding: '6px 12px',
  cursor: 'pointer',
  fontSize: 12.5,
  fontWeight: 700,
  fontFamily: 'system-ui, sans-serif',
  whiteSpace: 'nowrap',
})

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
  const [showResults, setShowResults] = useState(false)
  const [showProyek, setShowProyek] = useState(false)
  const [proyekDraft, setProyekDraft] = useState('')
  const [proyek, setProyek] = useState(null) // { instruksi, berjalan, tahap: [{agentKey, peran, status}] }
  const [openTaskId, setOpenTaskId] = useState(null)
  const [celebrate, setCelebrate] = useState({}) // agentId -> waktu selesai
  const timers = useRef({})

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
    setShowResults(true)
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

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Canvas
        shadows
        dpr={[1, 1.75]}
        gl={{ antialias: true, powerPreference: 'high-performance', toneMappingExposure: 1.15 }}
        camera={{ position: PRESETS.umum.pos, fov: 35, near: 0.1, far: 120 }}
        onPointerMissed={() => setSelected(null)}
      >
        <StudioEnv />
        <SoftShadows size={22} samples={12} focus={0.55} />
        <Suspense fallback={null}>
          <OfficeScene
            playing={playing}
            hoveredId={hoveredId}
            selectedId={selected?.id}
            agentStates={agentStates}
            onHover={handleHover}
            onSelect={setSelected}
          />
        </Suspense>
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
        {/* Sentuhan akhir ala render: AO layar, cahaya mekar halus, kontras film, vignette */}
        <EffectComposer multisampling={4} enableNormalPass>
          <SSAO radius={0.16} luminanceInfluence={0.55} distanceThreshold={0.6} distanceFalloff={0.4} rangeThreshold={0.4} rangeFalloff={0.25} />
          <Bloom intensity={0.38} luminanceThreshold={0.52} luminanceSmoothing={0.25} mipmapBlur />
          <BrightnessContrast brightness={0.0} contrast={0.07} />
          <Vignette eskil={false} offset={0.2} darkness={0.58} />
        </EffectComposer>
      </Canvas>

      {/* Navbar atas: logo + menu utama + pilihan kamera */}
      <div
        style={{
          position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexWrap: 'wrap', gap: '8px 14px', padding: '10px 16px',
          background: 'linear-gradient(135deg, #4a3220, #241708)',
          color: '#fff', fontFamily: 'system-ui, sans-serif',
          boxShadow: '0 6px 22px rgba(74, 46, 20, 0.35)',
          borderBottom: '1px solid rgba(0,0,0,0.12)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
          <div style={{ fontSize: 24, background: 'rgba(255,255,255,0.18)', borderRadius: 12, width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🏢</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.15 }}>Kantor 3D</div>
            <div style={{ fontSize: 11.5, opacity: 0.92 }}>Agen AI Sungguhan · Website &amp; Android</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button style={navBtnStyle(!playing)} onClick={() => setPlaying((p) => !p)}>
            {playing ? '⏸ Jeda' : '▶ Putar'}
          </button>
          <button style={navBtnStyle(showProyek)} onClick={() => { setShowProyek((s) => !s); setShowResults(false) }}>
            🤝 Proyek Tim{proyek?.berjalan ? ' · berjalan…' : ''}
          </button>
          <button style={navBtnStyle(showResults)} onClick={() => { setShowResults((s) => !s); setShowProyek(false) }}>
            📋 Hasil Pekerjaan ({tasks.length}){runningCount ? ` · ${runningCount} berjalan` : ''}
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 2, background: 'rgba(0,0,0,0.18)', borderRadius: 999, padding: 3 }}>
            <span style={{ fontSize: 12.5, padding: '0 4px 0 8px' }}>📷</span>
            {Object.entries(PRESETS).map(([key, p]) => (
              <button key={key} style={segBtnStyle(activePreset === key)} onClick={() => goPreset(key)}>
                {key === 'umum' ? 'Umum' : key === 'meja' ? 'Meja' : 'Rapat'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Panel Hasil Pekerjaan */}
      {showResults && (
        <div style={{ ...panelStyle, position: 'absolute', top: 78, right: 14, width: 370, maxWidth: 'calc(100vw - 28px)', maxHeight: '62vh', overflowY: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#7a3c10' }}>📋 Hasil Pekerjaan</div>
            <button onClick={() => setShowResults(false)} style={{ background: 'transparent', border: 'none', color: '#8a4b1f', cursor: 'pointer', fontSize: 16 }} aria-label="Tutup hasil">✕</button>
          </div>
          {tasks.length === 0 ? (
            <div style={{ fontSize: 12.5, color: '#6b5138', marginTop: 8, lineHeight: 1.55 }}>
              Belum ada tugas. Klik salah satu agen di meja kerja, tulis perintahnya, lalu tekan “Beri Tugas”.
            </div>
          ) : (
            tasks.map((t) => (
              <div key={t.id} style={{ background: '#fff', border: '1px solid rgba(176,124,74,0.3)', borderLeft: `4px solid ${t.status === 'rengse' ? '#4c9a52' : t.status === 'jalan' ? '#e0a51f' : '#d9534f'}`, borderRadius: 12, marginTop: 10, padding: '10px 12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>
                    {t.agentName} <span style={{ color: '#8a4b1f', fontWeight: 600 }}>· {t.role}</span>
                  </div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: t.status === 'rengse' ? '#3d8142' : t.status === 'jalan' ? '#a87b0a' : '#c0392b', whiteSpace: 'nowrap' }}>
                    {t.status === 'rengse' ? '✔ Selesai' : t.status === 'jalan' ? '⏳ Dikerjakan…' : '✖ Gagal'}
                  </div>
                </div>
                <div style={{ fontSize: 12, color: '#8a6f52', marginTop: 3 }}>“{t.instruction}”</div>
                {t.result && (
                  <>
                    <button
                      onClick={() => setOpenTaskId(openTaskId === t.id ? null : t.id)}
                      style={{ background: 'transparent', border: 'none', color: '#1f6fb4', cursor: 'pointer', fontSize: 12.5, fontWeight: 600, padding: 0, marginTop: 6 }}
                    >
                      {openTaskId === t.id ? '▲ Sembunyikan hasil' : '▼ Lihat hasil'}
                    </button>
                    {openTaskId === t.id && (
                      <>
                        <div style={{ fontSize: 12.5, lineHeight: 1.55, whiteSpace: 'pre-wrap', background: '#fdf6ec', border: '1px solid rgba(176,124,74,0.25)', borderRadius: 10, padding: '9px 10px', marginTop: 6, maxHeight: 300, overflowY: 'auto', color: '#4a3421' }}>
                          {t.result}
                        </div>
                        <div style={{ display: 'flex', gap: 12, marginTop: 7 }}>
                          <button onClick={() => copyResult(t.result)} style={{ background: 'transparent', border: 'none', color: '#8a4b1f', cursor: 'pointer', fontSize: 12.5, fontWeight: 600, padding: 0 }}>📄 Salin</button>
                          <button onClick={() => deleteTask(t.id)} style={{ background: 'transparent', border: 'none', color: '#c0392b', cursor: 'pointer', fontSize: 12.5, fontWeight: 600, padding: 0 }}>🗑 Hapus</button>
                        </div>
                      </>
                    )}
                  </>
                )}
                {t.status !== 'jalan' && !t.result && (
                  <button onClick={() => deleteTask(t.id)} style={{ background: 'transparent', border: 'none', color: '#c0392b', cursor: 'pointer', fontSize: 12.5, fontWeight: 600, padding: 0, marginTop: 6 }}>🗑 Hapus</button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Panel Proyek Tim */}
      {showProyek && (
        <div style={{ ...panelStyle, position: 'absolute', top: 78, right: 14, width: 370, maxWidth: 'calc(100vw - 28px)', maxHeight: '62vh', overflowY: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#7a3c10' }}>🤝 Proyek Tim</div>
            <button onClick={() => setShowProyek(false)} style={{ background: 'transparent', border: 'none', color: '#8a4b1f', cursor: 'pointer', fontSize: 16 }} aria-label="Tutup proyek tim">✕</button>
          </div>
          <div style={{ fontSize: 12.5, color: '#6b5138', marginTop: 6, lineHeight: 1.55 }}>
            Tulis <b>satu proyek besar</b> — tim akan membaginya sendiri sesuai keahlian dan
            mengerjakannya berurutan: <b>Bimo</b> riset → <b>Raka</b> merencanakan →{' '}
            <b>Sinta</b> menulis konten → <b>Galih</b> front end → <b>Nadia</b> back end &amp;
            data → <b>Dewi</b> menguji &amp; mengevaluasi. Hasil tiap tahap diteruskan ke
            tahap berikutnya.
          </div>
          {proyek && (
            <div style={{ marginTop: 10 }}>
              <div style={{ fontSize: 12.5, color: '#8a6f52' }}>Proyek: “{proyek.instruksi}”</div>
              {proyek.tahap.map((t, i) => {
                const a = agenDariKey(t.agentKey)
                return (
                  <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', background: '#fff', border: '1px solid rgba(176,124,74,0.3)', borderRadius: 10, marginTop: 7, padding: '8px 11px', fontSize: 13 }}>
                    <span>{t.status === 'rengse' ? '✅' : t.status === 'jalan' ? '⏳' : t.status === 'gagal' ? '❌' : '⚪'}</span>
                    <span>
                      <b>{a?.name}</b> · {t.peran}
                      {t.status === 'jalan' && <span style={{ color: '#a87b0a', fontWeight: 600 }}> — sedang dikerjakan…</span>}
                    </span>
                  </div>
                )
              })}
              {!proyek.berjalan && (
                <div style={{ fontSize: 12, color: '#6b5138', marginTop: 9, lineHeight: 1.55 }}>
                  ✔ Proyek selesai. Hasil gabungan seluruh tahap tersimpan di 📋 Hasil
                  Pekerjaan (entri “🤝 Tim Kantor”), dan hasil tiap tahap juga ada di sana.
                </div>
              )}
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
                style={{
                  width: '100%', boxSizing: 'border-box', marginTop: 10, borderRadius: 12,
                  border: '1.5px solid rgba(176,124,74,0.5)', background: '#fff',
                  color: '#3a2a1c', padding: '9px 11px', fontSize: 13, fontFamily: 'system-ui, sans-serif', resize: 'vertical',
                }}
              />
              <button
                onClick={runProyek}
                disabled={proyekDraft.trim().length < 5}
                style={{
                  width: '100%', marginTop: 9, padding: '11px 13px', borderRadius: 12, border: 'none',
                  background: 'linear-gradient(135deg, #5a3d22, #33200f)', color: '#fff',
                  fontSize: 14, fontWeight: 700, fontFamily: 'system-ui, sans-serif',
                  boxShadow: '0 4px 14px rgba(70, 45, 20, 0.35)',
                  opacity: proyekDraft.trim().length < 5 ? 0.5 : 1,
                  cursor: proyekDraft.trim().length < 5 ? 'not-allowed' : 'pointer',
                }}
              >
                🚀 Jalankan Proyek Tim
              </button>
              <div style={{ fontSize: 11.5, color: '#a08763', marginTop: 8, lineHeight: 1.5 }}>
                Enam tahap dijalankan berurutan oleh AI sungguhan — bisa memakan waktu
                beberapa menit. Agen yang sedang bekerja akan mengetik di mejanya.
              </div>
            </>
          )}
        </div>
      )}

      {/* Panel info agen + formulir tugas */}
      <div style={{ ...panelStyle, position: 'absolute', left: 14, bottom: 14, width: 330, maxWidth: 'calc(100vw - 28px)', maxHeight: '72vh', overflowY: 'auto' }}>
        {selected ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: selected.shirt || '#8a4b1f', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 16, border: '2px solid rgba(255,255,255,0.85)', boxShadow: '0 2px 8px rgba(74,46,20,0.3)' }}>
                  {selected.name.charAt(0)}
                </div>
                <div>
                  <div style={{ fontSize: 15.5, fontWeight: 800, lineHeight: 1.2 }}>{selected.name}</div>
                  <div style={{ fontSize: 12.5, color: '#8a4b1f', fontWeight: 700 }}>{selected.role}</div>
                </div>
              </div>
              <button
                onClick={() => setSelected(null)}
                style={{ background: 'transparent', border: 'none', color: '#8a4b1f', cursor: 'pointer', fontSize: 16 }}
                aria-label="Tutup panel"
              >
                ✕
              </button>
            </div>
            <div style={{ fontSize: 13, color: '#5a4630', marginTop: 9, lineHeight: 1.5 }}>
              {selectedBusy ? '⏳ Sedang mengerjakan tugas Anda…' : selected.status}
            </div>
            {selected.agentKey ? (
              <>
                <div style={{ fontSize: 12.5, color: '#8a6f52', marginTop: 7, lineHeight: 1.5 }}>
                  💡 Keahlian: {selected.skill}
                </div>
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Tulis tugas untuk ${selected.name.split(' ')[0]}…`}
                  rows={3}
                  maxLength={2000}
                  style={{
                    width: '100%', boxSizing: 'border-box', marginTop: 10, borderRadius: 12,
                    border: '1.5px solid rgba(176,124,74,0.5)', background: '#fff',
                    color: '#3a2a1c', padding: '9px 11px', fontSize: 13, fontFamily: 'system-ui, sans-serif', resize: 'vertical',
                  }}
                />
                <button
                  onClick={() => runTask(selected)}
                  disabled={!!selectedBusy || draft.trim().length < 3}
                  style={{
                    width: '100%', marginTop: 9, padding: '11px 13px', borderRadius: 12, border: 'none',
                    background: 'linear-gradient(135deg, #5a3d22, #33200f)', color: '#fff',
                    fontSize: 14, fontWeight: 700, fontFamily: 'system-ui, sans-serif',
                    boxShadow: '0 4px 14px rgba(70, 45, 20, 0.35)',
                    opacity: selectedBusy || draft.trim().length < 3 ? 0.5 : 1,
                    cursor: selectedBusy || draft.trim().length < 3 ? 'not-allowed' : 'pointer',
                  }}
                >
                  {selectedBusy ? '⏳ Sedang dikerjakan…' : '🚀 Beri Tugas'}
                </button>
                <div style={{ fontSize: 11.5, color: '#a08763', marginTop: 8, lineHeight: 1.5 }}>
                  Tugas dijalankan sungguhan oleh AI di server Cloudflare. Hasilnya tersimpan di daftar Hasil Pekerjaan pada perangkat Anda.
                </div>
              </>
            ) : (
              <div style={{ fontSize: 11.5, color: '#a08763', marginTop: 8, lineHeight: 1.5 }}>
                {selected.kind === 'agen'
                  ? 'Staf pendukung kantor — tidak menerima tugas AI. Yang bisa diberi tugas adalah 6 agen di meja kerja.'
                  : 'Stasiun kerja — meja gaming, monitor ultrawide melengkung, dan kursi gaming.'}
              </div>
            )}
          </>
        ) : (
          <>
            <div style={{ fontSize: 14.5, fontWeight: 800, color: '#7a3c10' }}>ℹ️ Cara Menggunakan</div>
            <div style={{ fontSize: 12.5, color: '#6b5138', marginTop: 6, lineHeight: 1.6 }}>
              Klik salah satu <b>agen di meja kerja</b> (Sinta, Bimo, Raka, Dewi, Galih, atau Nadia),
              tulis perintah tugasnya di panel ini, lalu tekan <b>Beri Tugas</b>. Agen akan mengetik
              selama tugasnya dikerjakan, dan hasilnya muncul di 📋 Hasil Pekerjaan.
            </div>
          </>
        )}
      </div>

      {/* Legenda kontrol */}
      <div style={{ ...panelStyle, position: 'absolute', right: 14, bottom: 14, fontSize: 12.5, lineHeight: 1.75, color: '#5a4630', padding: '10px 14px' }}>
        <div>🖱️ <b>Seret</b> — memutar kamera</div>
        <div>🔍 <b>Scroll / cubit</b> — zoom</div>
        <div>✋ <b>Seret kanan</b> — menggeser (pan)</div>
        <div>👆 <b>Klik agen</b> — pilih & beri tugas</div>
      </div>
    </div>
  )
}
