import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import OfficeScene from './components/OfficeScene.jsx'

const PRESETS = {
  umum: { label: 'Tampak Umum', pos: [11.5, 8, 12.5], target: [0, 0.7, -0.5] },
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

const btnStyle = (active) => ({
  background: active ? 'linear-gradient(135deg, #d2691e, #b44a12)' : 'rgba(255, 249, 240, 0.92)',
  color: active ? '#fff' : '#5a3a20',
  border: '1px solid rgba(176, 124, 74, 0.55)',
  borderRadius: 999,
  padding: '8px 14px',
  cursor: 'pointer',
  fontSize: 13,
  fontWeight: 600,
  fontFamily: 'system-ui, sans-serif',
  boxShadow: '0 3px 10px rgba(74, 46, 20, 0.18)',
})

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
        camera={{ position: PRESETS.umum.pos, fov: 42, near: 0.1, far: 120 }}
        onPointerMissed={() => setSelected(null)}
      >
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
      </Canvas>

      {/* Kartu judul */}
      <div style={{ ...panelStyle, position: 'absolute', top: 14, left: 14, maxWidth: 340, padding: 0, overflow: 'hidden' }}>
        <div style={{ background: 'linear-gradient(135deg, #d2691e, #9c4410)', color: '#fff', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 11 }}>
          <div style={{ fontSize: 26, background: 'rgba(255,255,255,0.18)', borderRadius: 12, width: 46, height: 46, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🏢</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.15 }}>Kantor 3D</div>
            <div style={{ fontSize: 12, opacity: 0.92 }}>Agen AI Sungguhan · Website & Android</div>
          </div>
        </div>
        <div style={{ padding: '10px 16px 13px', fontSize: 12.5, color: '#6b5138', lineHeight: 1.5 }}>
          Enam agen AI di meja kerja bisa diberi <b>tugas sungguhan</b>. Klik agennya, tulis
          perintahnya, lalu lihat hasilnya di daftar Hasil Pekerjaan.
        </div>
      </div>

      {/* Kontrol */}
      <div style={{ position: 'absolute', top: 14, right: 14, display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end', maxWidth: 540 }}>
        <button style={btnStyle(!playing)} onClick={() => setPlaying((p) => !p)}>
          {playing ? '⏸ Jeda Animasi' : '▶ Putar Animasi'}
        </button>
        <button style={btnStyle(showResults)} onClick={() => setShowResults((s) => !s)}>
          📋 Hasil Pekerjaan ({tasks.length}){runningCount ? ` · ${runningCount} berjalan` : ''}
        </button>
        {Object.entries(PRESETS).map(([key, p]) => (
          <button key={key} style={btnStyle(activePreset === key)} onClick={() => goPreset(key)}>
            📷 {p.label}
          </button>
        ))}
      </div>

      {/* Panel Hasil Pekerjaan */}
      {showResults && (
        <div style={{ ...panelStyle, position: 'absolute', top: 64, right: 14, width: 370, maxWidth: 'calc(100vw - 28px)', maxHeight: '62vh', overflowY: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#7a3c10' }}>📋 Hasil Pekerjaan</div>
            <button onClick={() => setShowResults(false)} style={{ background: 'transparent', border: 'none', color: '#b44a12', cursor: 'pointer', fontSize: 16 }} aria-label="Tutup hasil">✕</button>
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
                    {t.agentName} <span style={{ color: '#b44a12', fontWeight: 600 }}>· {t.role}</span>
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
                          <button onClick={() => copyResult(t.result)} style={{ background: 'transparent', border: 'none', color: '#b44a12', cursor: 'pointer', fontSize: 12.5, fontWeight: 600, padding: 0 }}>📄 Salin</button>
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

      {/* Panel info agen + formulir tugas */}
      <div style={{ ...panelStyle, position: 'absolute', left: 14, bottom: 14, width: 330, maxWidth: 'calc(100vw - 28px)', maxHeight: '72vh', overflowY: 'auto' }}>
        {selected ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: selected.shirt || '#b44a12', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 16, border: '2px solid rgba(255,255,255,0.85)', boxShadow: '0 2px 8px rgba(74,46,20,0.3)' }}>
                  {selected.name.charAt(0)}
                </div>
                <div>
                  <div style={{ fontSize: 15.5, fontWeight: 800, lineHeight: 1.2 }}>{selected.name}</div>
                  <div style={{ fontSize: 12.5, color: '#b44a12', fontWeight: 700 }}>{selected.role}</div>
                </div>
              </div>
              <button
                onClick={() => setSelected(null)}
                style={{ background: 'transparent', border: 'none', color: '#b44a12', cursor: 'pointer', fontSize: 16 }}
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
                    background: 'linear-gradient(135deg, #d2691e, #b44a12)', color: '#fff',
                    fontSize: 14, fontWeight: 700, fontFamily: 'system-ui, sans-serif',
                    boxShadow: '0 4px 14px rgba(180, 74, 18, 0.35)',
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
