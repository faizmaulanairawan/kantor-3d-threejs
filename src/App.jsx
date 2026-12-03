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

const panelStyle = {
  background: 'rgba(16,21,28,0.82)',
  color: '#f3ede2',
  border: '1px solid rgba(255,255,255,0.14)',
  borderRadius: 14,
  padding: '12px 14px',
  backdropFilter: 'blur(8px)',
  fontFamily: 'system-ui, sans-serif',
  boxShadow: '0 8px 28px rgba(0,0,0,0.35)',
}

const btnStyle = (active) => ({
  background: active ? '#c85a2e' : 'rgba(255,255,255,0.1)',
  color: '#fff',
  border: '1px solid rgba(255,255,255,0.22)',
  borderRadius: 999,
  padding: '7px 13px',
  cursor: 'pointer',
  fontSize: 13,
  fontFamily: 'system-ui, sans-serif',
})

const LS_KEY = 'kantor3d-tugas-v1'

function loadTasks() {
  try {
    const raw = localStorage.getItem(LS_KEY)
    const arr = raw ? JSON.parse(raw) : []
    // tugas nu statusna "jalan" pas kaca ditutup dianggap gagal
    return arr.map((t) => (t.status === 'jalan' ? { ...t, status: 'gagal', result: t.result || 'Kaca ditutup saméméh tugas rengse.' } : t))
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
  const [celebrate, setCelebrate] = useState({}) // agentId -> timestamp rengse
  const timers = useRef({})

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(tasks.slice(0, 60)))
    } catch { /* antepkeun */ }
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
      if (!res.ok || !data.result) throw new Error(data.error || 'Server teu ngabales.')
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

      {/* Judul */}
      <div style={{ ...panelStyle, position: 'absolute', top: 14, left: 14, maxWidth: 330 }}>
        <div style={{ fontSize: 19, fontWeight: 800 }}>🏢 Kantor 3D — Agen AI Enyaan</div>
        <div style={{ fontSize: 12.5, opacity: 0.85, marginTop: 3, lineHeight: 1.45 }}>
          6 agen AI di meja bisa dibéré <b>tugas beneran</b>: klik agenna, tulis parentahna,
          hasilna nembong dina daptar Hasil pekerjaan. Agen ngetik ngan lamun tugasna keur
          dijalankeun beneran.
        </div>
      </div>

      {/* Kontrol */}
      <div style={{ position: 'absolute', top: 14, right: 14, display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end', maxWidth: 520 }}>
        <button style={btnStyle(!playing)} onClick={() => setPlaying((p) => !p)}>
          {playing ? '⏸ Jeda Animasi' : '▶ Jalankeun Animasi'}
        </button>
        <button style={btnStyle(showResults)} onClick={() => setShowResults((s) => !s)}>
          📋 Hasil pekerjaan ({tasks.length}){runningCount ? ` — ${runningCount} keur jalan` : ''}
        </button>
        {Object.entries(PRESETS).map(([key, p]) => (
          <button key={key} style={btnStyle(activePreset === key)} onClick={() => goPreset(key)}>
            📷 {p.label}
          </button>
        ))}
      </div>

      {/* Panel Hasil pekerjaan */}
      {showResults && (
        <div style={{ ...panelStyle, position: 'absolute', top: 64, right: 14, width: 360, maxWidth: 'calc(100vw - 28px)', maxHeight: '62vh', overflowY: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 14.5, fontWeight: 800 }}>📋 Hasil pekerjaan</div>
            <button onClick={() => setShowResults(false)} style={{ background: 'transparent', border: 'none', color: '#ffb454', cursor: 'pointer', fontSize: 15 }} aria-label="Tutup hasil">✕</button>
          </div>
          {tasks.length === 0 ? (
            <div style={{ fontSize: 12.5, opacity: 0.85, marginTop: 8, lineHeight: 1.55 }}>
              Acan aya tugas. Klik salah sahiji agen di meja, tulis parentahna, terus pencét “Pasihan tugas”.
            </div>
          ) : (
            tasks.map((t) => (
              <div key={t.id} style={{ borderTop: '1px solid rgba(255,255,255,0.12)', marginTop: 10, paddingTop: 9 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>
                    {t.agentName} <span style={{ color: '#ffb454', fontWeight: 600 }}>· {t.role}</span>
                  </div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: t.status === 'rengse' ? '#7ee2a0' : t.status === 'jalan' ? '#ffd166' : '#ff9d8a', whiteSpace: 'nowrap' }}>
                    {t.status === 'rengse' ? '✔ Rengse' : t.status === 'jalan' ? '⏳ Keur digawe…' : '✖ Gagal'}
                  </div>
                </div>
                <div style={{ fontSize: 12, opacity: 0.8, marginTop: 3 }}>“{t.instruction}”</div>
                {t.result && (
                  <>
                    <button
                      onClick={() => setOpenTaskId(openTaskId === t.id ? null : t.id)}
                      style={{ background: 'transparent', border: 'none', color: '#7fd4ff', cursor: 'pointer', fontSize: 12.5, padding: 0, marginTop: 5 }}
                    >
                      {openTaskId === t.id ? '▲ Sumputkeun hasil' : '▼ Tempo hasilna'}
                    </button>
                    {openTaskId === t.id && (
                      <>
                        <div style={{ fontSize: 12.5, lineHeight: 1.55, whiteSpace: 'pre-wrap', background: 'rgba(255,255,255,0.06)', borderRadius: 10, padding: '9px 10px', marginTop: 6, maxHeight: 300, overflowY: 'auto' }}>
                          {t.result}
                        </div>
                        <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                          <button onClick={() => copyResult(t.result)} style={{ background: 'transparent', border: 'none', color: '#ffb454', cursor: 'pointer', fontSize: 12.5, padding: 0 }}>📄 Salin</button>
                          <button onClick={() => deleteTask(t.id)} style={{ background: 'transparent', border: 'none', color: '#ff9d8a', cursor: 'pointer', fontSize: 12.5, padding: 0 }}>🗑 Hapus</button>
                        </div>
                      </>
                    )}
                  </>
                )}
                {t.status !== 'jalan' && !t.result && (
                  <button onClick={() => deleteTask(t.id)} style={{ background: 'transparent', border: 'none', color: '#ff9d8a', cursor: 'pointer', fontSize: 12.5, padding: 0, marginTop: 5 }}>🗑 Hapus</button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Panel info pilihan + formulir tugas */}
      <div style={{ ...panelStyle, position: 'absolute', left: 14, bottom: 14, width: 320, maxWidth: 'calc(100vw - 28px)', maxHeight: '70vh', overflowY: 'auto' }}>
        {selected ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div style={{ fontSize: 16, fontWeight: 800 }}>{selected.name}</div>
              <button
                onClick={() => setSelected(null)}
                style={{ background: 'transparent', border: 'none', color: '#ffb454', cursor: 'pointer', fontSize: 15 }}
                aria-label="Tutup panel"
              >
                ✕
              </button>
            </div>
            <div style={{ fontSize: 13, color: '#ffb454', fontWeight: 700, marginTop: 2 }}>
              {selected.role}
            </div>
            <div style={{ fontSize: 13, opacity: 0.9, marginTop: 6, lineHeight: 1.5 }}>
              {selectedBusy ? '⏳ Keur ngerjakeun tugas anjeun…' : selected.status}
            </div>
            {selected.agentKey ? (
              <>
                <div style={{ fontSize: 12.5, opacity: 0.8, marginTop: 8, lineHeight: 1.5 }}>
                  💡 Kaahlian: {selected.skill}
                </div>
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Tulis tugas keur ${selected.name.split(' ')[0]}…`}
                  rows={3}
                  maxLength={2000}
                  style={{
                    width: '100%', boxSizing: 'border-box', marginTop: 10, borderRadius: 10,
                    border: '1px solid rgba(255,255,255,0.25)', background: 'rgba(255,255,255,0.08)',
                    color: '#fff', padding: '8px 10px', fontSize: 13, fontFamily: 'system-ui, sans-serif', resize: 'vertical',
                  }}
                />
                <button
                  onClick={() => runTask(selected)}
                  disabled={!!selectedBusy || draft.trim().length < 3}
                  style={{
                    ...btnStyle(true), width: '100%', marginTop: 8, padding: '9px 13px',
                    opacity: selectedBusy || draft.trim().length < 3 ? 0.5 : 1,
                    cursor: selectedBusy || draft.trim().length < 3 ? 'not-allowed' : 'pointer',
                  }}
                >
                  {selectedBusy ? '⏳ Keur digawe…' : '🚀 Pasihan tugas'}
                </button>
                <div style={{ fontSize: 11.5, opacity: 0.65, marginTop: 8 }}>
                  Tugas dijalankeun beneran ku AI di server Cloudflare. Hasilna disimpen dina daptar Hasil pekerjaan (di alat anjeun).
                </div>
              </>
            ) : (
              <div style={{ fontSize: 11.5, opacity: 0.65, marginTop: 8 }}>
                {selected.kind === 'agen'
                  ? 'Staf pendukung kantor — teu narima tugas AI. Anu bisa dibéré tugas mah 6 agen di meja kerja.'
                  : 'Stasiun kerja — meja, komputer ganda layar, kursi ergonomis.'}
              </div>
            )}
          </>
        ) : (
          <>
            <div style={{ fontSize: 14, fontWeight: 800 }}>ℹ️ Cara make</div>
            <div style={{ fontSize: 12.5, opacity: 0.88, marginTop: 5, lineHeight: 1.6 }}>
              Klik salah sahiji <b>agen di meja</b> (Sinta, Bimo, Raka, Dewi, Galih, atawa Nadia),
              tulis parentah tugasna dina panel ieu, terus pencét <b>Pasihan tugas</b>.
              Agenna bakal ngetik salila tugasna keur dijalankeun, jeung hasilna nembong dina 📋 Hasil pekerjaan.
            </div>
          </>
        )}
      </div>

      {/* Legenda kontrol */}
      <div style={{ ...panelStyle, position: 'absolute', right: 14, bottom: 14, fontSize: 12.5, lineHeight: 1.7 }}>
        <div>🖱️ <b>Seret</b> — muterkeun kamera</div>
        <div>🔍 <b>Scroll / cubit</b> — zoom</div>
        <div>✋ <b>Seret kanan</b> — geser (pan)</div>
        <div>👆 <b>Klik agen</b> — pilih &amp; pasihan tugas</div>
      </div>
    </div>
  )
}
