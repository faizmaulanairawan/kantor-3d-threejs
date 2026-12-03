import { Suspense, useEffect, useRef, useState } from 'react'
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

export default function App() {
  const [playing, setPlaying] = useState(true)
  const [hoveredId, setHoveredId] = useState(null)
  const [selected, setSelected] = useState(null)
  const [preset, setPreset] = useState(null)
  const [activePreset, setActivePreset] = useState('umum')

  const handleHover = (id) => {
    setHoveredId(id)
    document.body.style.cursor = id ? 'pointer' : 'auto'
  }
  const goPreset = (key) => {
    setActivePreset(key)
    setPreset({ ...PRESETS[key], nonce: Date.now() })
  }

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
        <div style={{ fontSize: 19, fontWeight: 800 }}>🏢 Kantor 3D</div>
        <div style={{ fontSize: 12.5, opacity: 0.85, marginTop: 3, lineHeight: 1.45 }}>
          Scene Three.js interaktif: 6 meja kerja, 4 agen duduk ngetik, 3 agen leumpang
          ngurilingan kantor. Hover pikeun nyorot, klik pikeun ningali info.
        </div>
      </div>

      {/* Kontrol */}
      <div style={{ position: 'absolute', top: 14, right: 14, display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end', maxWidth: 460 }}>
        <button style={btnStyle(!playing)} onClick={() => setPlaying((p) => !p)}>
          {playing ? '⏸ Jeda Animasi' : '▶ Jalankeun Animasi'}
        </button>
        {Object.entries(PRESETS).map(([key, p]) => (
          <button key={key} style={btnStyle(activePreset === key)} onClick={() => goPreset(key)}>
            📷 {p.label}
          </button>
        ))}
      </div>

      {/* Panel info pilihan */}
      <div style={{ ...panelStyle, position: 'absolute', left: 14, bottom: 14, width: 300 }}>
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
              {selected.status}
            </div>
            <div style={{ fontSize: 11.5, opacity: 0.65, marginTop: 8 }}>
              {selected.kind === 'agen' ? 'Agen leumpang — klik deui iraha waé pikeun info.' : 'Stasiun kerja — meja, komputer ganda layar, kursi ergonomis.'}
            </div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 14, fontWeight: 800 }}>ℹ️ Cara make</div>
            <div style={{ fontSize: 12.5, opacity: 0.88, marginTop: 5, lineHeight: 1.6 }}>
              Klik hiji <b>agen</b> atawa <b>meja kerja</b> pikeun ningali nami, jabatan,
              jeung statusna di panel ieu.
            </div>
          </>
        )}
      </div>

      {/* Legenda kontrol */}
      <div style={{ ...panelStyle, position: 'absolute', right: 14, bottom: 14, fontSize: 12.5, lineHeight: 1.7 }}>
        <div>🖱️ <b>Seret</b> — muterkeun kamera</div>
        <div>🔍 <b>Scroll / cubit</b> — zoom</div>
        <div>✋ <b>Seret kanan</b> — geser (pan)</div>
        <div>👆 <b>Klik objek</b> — pilih &amp; info</div>
      </div>
    </div>
  )
}
