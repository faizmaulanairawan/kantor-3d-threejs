import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function Head({ skin, hairColor, y = 0, glasses = false }) {
  return (
    <group position={[0, y, 0]}>
      <mesh castShadow>
        <sphereGeometry args={[0.16, 18, 14]} />
        <meshStandardMaterial color={skin} roughness={0.65} />
      </mesh>
      {/* rambut */}
      <mesh position={[0, 0.045, -0.015]} rotation={[-0.25, 0, 0]}>
        <sphereGeometry args={[0.168, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color={hairColor} roughness={0.9} />
      </mesh>
      {/* panon */}
      {[-0.055, 0.055].map((x) => (
        <mesh key={x} position={[x, 0.01, 0.148]}>
          <sphereGeometry args={[0.014, 8, 8]} />
          <meshBasicMaterial color="#1c1c1c" />
        </mesh>
      ))}
      {glasses && (
        <mesh position={[0, 0.015, 0.152]}>
          <boxGeometry args={[0.24, 0.07, 0.01]} />
          <meshStandardMaterial color="#222" transparent opacity={0.35} />
        </mesh>
      )}
    </group>
  )
}


/** Label ngaran ngambang di luhur sirah, siga dina video Lamplark */
const tagCache = {}
function nameTagTexture(name, color) {
  const key = name + '|' + color
  if (tagCache[key]) return tagCache[key]
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 64
  const x = c.getContext('2d')
  x.beginPath()
  if (x.roundRect) x.roundRect(4, 6, 248, 52, 26)
  else x.rect(4, 6, 248, 52)
  x.fillStyle = 'rgba(10, 14, 20, 0.72)'
  x.fill()
  x.beginPath()
  x.arc(36, 32, 11, 0, Math.PI * 2)
  x.fillStyle = color
  x.fill()
  x.font = '700 29px system-ui, sans-serif'
  x.fillStyle = '#ffffff'
  x.textBaseline = 'middle'
  x.fillText(name, 58, 34)
  const tex = new THREE.CanvasTexture(c)
  tex.anisotropy = 4
  tagCache[key] = tex
  return tex
}

function NameTag({ name, color, y }) {
  const tex = useMemo(() => nameTagTexture(name.split(' ')[0], color), [name, color])
  return (
    <sprite position={[0, y, 0]} scale={[1.18, 0.3, 1]}>
      <spriteMaterial map={tex} transparent depthWrite={false} />
    </sprite>
  )
}

/**
 * Agen duduk di kursi stasiun kerja.
 * Dipasang di dalam grup Workstation: posisi kursi lokal [0,0,0.78], menghadap -z.
 * working=true  -> animasi ngetik (tugas keur dijalankeun beneran di server)
 * done=true     -> leungeun diangkat (tugas karék rengse)
 * duanana false -> diuk tenang, leungeun reureuh (sayaga)
 */
export function SeatedAgent({ data, playing, working = false, done = false, onHover, onSelect }) {
  const leftArm = useRef()
  const rightArm = useRef()
  const head = useRef()
  const clock = useRef(Math.random() * 10)
  const phase = useMemo(() => Math.random() * Math.PI * 2, [])

  useFrame((_, delta) => {
    if (playing) clock.current += delta
    const t = clock.current
    const mulus = Math.min(1, delta * 9)
    const targetL = done
      ? -2.85 + Math.sin(t * 5 + phase) * 0.12
      : working
        ? -0.75 + Math.sin(t * 9 + phase) * 0.13
        : -0.22
    const targetR = done
      ? -2.85 + Math.sin(t * 5 + phase + 0.6) * 0.12
      : working
        ? -0.75 + Math.sin(t * 9 + phase + Math.PI) * 0.13
        : -0.22
    if (leftArm.current) leftArm.current.rotation.x += (targetL - leftArm.current.rotation.x) * mulus
    if (rightArm.current) rightArm.current.rotation.x += (targetR - rightArm.current.rotation.x) * mulus
    if (head.current) head.current.rotation.y = Math.sin(t * 0.7 + phase) * (working ? 0.07 : 0.14)
  })

  return (
    <group
      position={[0, 0, 0.78]}
      onPointerOver={(e) => { e.stopPropagation(); onHover(data.id) }}
      onPointerOut={() => onHover(null)}
      onClick={(e) => { e.stopPropagation(); onSelect(data) }}
    >
      {/* pinggul + torso (kemeja berwarna khas) */}
      <mesh position={[0, 0.6, 0.02]} castShadow>
        <boxGeometry args={[0.4, 0.14, 0.26]} />
        <meshStandardMaterial color={data.pants} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.9, 0.03]} castShadow>
        <boxGeometry args={[0.44, 0.52, 0.25]} />
        <meshStandardMaterial color={data.shirt} roughness={0.85} />
      </mesh>
      {/* paha maju + betis turun + sapatu */}
      {[-0.11, 0.11].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.55, -0.2]} castShadow>
            <boxGeometry args={[0.13, 0.13, 0.44]} />
            <meshStandardMaterial color={data.pants} roughness={0.9} />
          </mesh>
          <mesh position={[x, 0.27, -0.4]} castShadow>
            <boxGeometry args={[0.12, 0.52, 0.12]} />
            <meshStandardMaterial color={data.pants} roughness={0.9} />
          </mesh>
          <mesh position={[x, 0.035, -0.47]} castShadow>
            <boxGeometry args={[0.13, 0.07, 0.26]} />
            <meshStandardMaterial color="#26221f" roughness={0.5} />
          </mesh>
        </group>
      ))}
      {/* leungeun ngetik */}
      {[
        [-1, leftArm],
        [1, rightArm],
      ].map(([s, ref]) => (
        <group key={s} ref={ref} position={[s * 0.28, 1.1, 0]}>
          <mesh position={[0, -0.15, 0]} castShadow>
            <boxGeometry args={[0.1, 0.32, 0.1]} />
            <meshStandardMaterial color={data.shirt} roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.3, -0.13]} rotation={[0.9, 0, 0]} castShadow>
            <boxGeometry args={[0.09, 0.3, 0.09]} />
            <meshStandardMaterial color={data.skin} roughness={0.65} />
          </mesh>
        </group>
      ))}
      {/* sirah diputer 180°: awak nyanghareup -z (ka monitor), komponén Head asalna nyanghareup +z */}
      <group rotation={[0, Math.PI, 0]}>
        <group ref={head}>
          <Head skin={data.skin} hairColor={data.hairColor} y={1.36} glasses={data.glasses} />
        </group>
      </group>
      <NameTag name={data.name} color={data.shirt} y={1.9} />
    </group>
  )
}

/**
 * Agen berdiri diam di satu tempat (presentasi di papan tulis, ngobrol, ngopi).
 * Model menghadap +z; atur rotationY di data. armMode: 'point' | 'chat' | 'cup' | 'none'
 */
export function StandingAgent({ data, playing, hovered, selected, onHover, onSelect }) {
  const body = useRef()
  const head = useRef()
  const rightArm = useRef()
  const clock = useRef(Math.random() * 10)
  const phase = useMemo(() => Math.random() * Math.PI * 2, [])

  useFrame((_, delta) => {
    if (playing) clock.current += delta
    const t = clock.current
    if (body.current) body.current.position.y = Math.sin(t * 1.6 + phase) * 0.012
    if (head.current) {
      head.current.rotation.y = Math.sin(t * 0.5 + phase) * 0.22
      head.current.rotation.x = Math.sin(t * 0.8 + phase) * 0.05
    }
    if (rightArm.current && data.armMode === 'chat') {
      rightArm.current.rotation.x = -0.5 + Math.sin(t * 1.3 + phase) * 0.22
    }
  })

  const active = selected || hovered
  const armPose =
    data.armMode === 'point' ? [-2.2, 0, -0.25]
    : data.armMode === 'cup' ? [-1.05, 0, 0]
    : data.armMode === 'chat' ? [-0.5, 0, 0]
    : [0, 0, 0]

  return (
    <group position={data.position} rotation={[0, data.rotationY || 0, 0]}>
      {active && (
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.42, 0.54, 28]} />
          <meshBasicMaterial color={selected ? '#ffb454' : '#7fd4ff'} transparent opacity={0.95} side={THREE.DoubleSide} />
        </mesh>
      )}
      <group
        ref={body}
        onPointerOver={(e) => { e.stopPropagation(); onHover(data.id) }}
        onPointerOut={() => onHover(null)}
        onClick={(e) => { e.stopPropagation(); onSelect(data) }}
      >
        {/* kaki */}
        {[-0.11, 0.11].map((x) => (
          <group key={x}>
            <mesh position={[x, 0.49, 0]} castShadow>
              <boxGeometry args={[0.13, 0.92, 0.13]} />
              <meshStandardMaterial color={data.pants} roughness={0.9} />
            </mesh>
            <mesh position={[x, 0.035, 0.06]} castShadow>
              <boxGeometry args={[0.13, 0.07, 0.27]} />
              <meshStandardMaterial color="#26221f" roughness={0.5} />
            </mesh>
          </group>
        ))}
        {/* torso */}
        <mesh position={[0, 1.28, 0]} castShadow>
          <boxGeometry args={[0.44, 0.56, 0.25]} />
          <meshStandardMaterial color={data.shirt} roughness={0.85} />
        </mesh>
        {/* lengan kiri santai */}
        <group position={[-0.28, 1.5, 0]} rotation={[0.08, 0, 0.06]}>
          <mesh position={[0, -0.26, 0]} castShadow>
            <boxGeometry args={[0.1, 0.56, 0.1]} />
            <meshStandardMaterial color={data.shirt} roughness={0.85} />
          </mesh>
        </group>
        {/* lengan kanan sesuai pose */}
        <group ref={rightArm} position={[0.28, 1.5, 0]} rotation={armPose}>
          <mesh position={[0, -0.26, 0]} castShadow>
            <boxGeometry args={[0.1, 0.56, 0.1]} />
            <meshStandardMaterial color={data.shirt} roughness={0.85} />
          </mesh>
          {data.armMode === 'cup' && (
            <mesh position={[0, -0.52, 0.1]} castShadow>
              <cylinderGeometry args={[0.045, 0.038, 0.1, 12]} />
              <meshStandardMaterial color="#c8552e" roughness={0.5} />
            </mesh>
          )}
          {data.armMode === 'point' && (
            <mesh position={[0, -0.55, 0]} castShadow>
              <boxGeometry args={[0.07, 0.16, 0.07]} />
              <meshStandardMaterial color="#f3ede2" roughness={0.6} />
            </mesh>
          )}
        </group>
        <group ref={head}>
          <Head skin={data.skin} hairColor={data.hairColor} y={1.74} glasses={data.glasses} />
        </group>
      </group>
      <NameTag name={data.name} color={data.shirt} y={2.18} />
    </group>
  )
}

/** Panjang tiap ruas jalur + total, untuk sampling posisi pejalan */
function buildPath(points) {
  const pts = points.map(([x, z]) => new THREE.Vector3(x, 0, z))
  const segs = []
  let total = 0
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]
    const b = pts[(i + 1) % pts.length]
    const len = a.distanceTo(b)
    segs.push({ a, b, len, start: total })
    total += len
  }
  return { segs, total }
}

function samplePath(path, d, out, outDir) {
  const dist = ((d % path.total) + path.total) % path.total
  for (const s of path.segs) {
    if (dist <= s.start + s.len) {
      const t = s.len === 0 ? 0 : (dist - s.start) / s.len
      out.lerpVectors(s.a, s.b, t)
      outDir.subVectors(s.b, s.a).normalize()
      return
    }
  }
  const last = path.segs[path.segs.length - 1]
  out.copy(last.b)
  outDir.subVectors(last.b, last.a).normalize()
}

/**
 * Agen berjalan mengelilingi kantor membawa map/kardus.
 * Model menghadap +z; rotasi grup mengikuti arah jalan.
 */
export function WalkingAgent({ data, playing, hovered, selected, onHover, onSelect }) {
  const root = useRef()
  const body = useRef()
  const leftLeg = useRef()
  const rightLeg = useRef()
  const leftArm = useRef()
  const rightArm = useRef()
  const progress = useRef(data.offset || 0)
  const path = useMemo(() => buildPath(data.path), [data.path])
  const pos = useMemo(() => new THREE.Vector3(), [])
  const dir = useMemo(() => new THREE.Vector3(), [])
  const speed = data.speed || 1.15

  useFrame((_, delta) => {
    if (playing) progress.current += delta * speed
    const d = progress.current
    samplePath(path, d, pos, dir)
    if (root.current) {
      root.current.position.set(pos.x, 0, pos.z)
      root.current.rotation.y = Math.atan2(dir.x, dir.z)
    }
    const swing = playing ? Math.sin(d * 4.4) : 0
    if (leftLeg.current) leftLeg.current.rotation.x = swing * 0.55
    if (rightLeg.current) rightLeg.current.rotation.x = -swing * 0.55
    if (body.current) body.current.position.y = playing ? Math.abs(Math.sin(d * 4.4)) * 0.035 : 0
    // leungeun bébas ngayun; leungeun nu mawa barang tetep
    if (leftArm.current && data.carry !== 'box') leftArm.current.rotation.x = -swing * 0.4
    if (rightArm.current && data.carry === 'none') rightArm.current.rotation.x = swing * 0.4
  })

  const active = selected || hovered
  return (
    <group ref={root}>
      {active && (
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.42, 0.54, 28]} />
          <meshBasicMaterial color={selected ? '#ffb454' : '#7fd4ff'} transparent opacity={0.95} side={THREE.DoubleSide} />
        </mesh>
      )}
      <group
        ref={body}
        onPointerOver={(e) => { e.stopPropagation(); onHover(data.id) }}
        onPointerOut={() => onHover(null)}
        onClick={(e) => { e.stopPropagation(); onSelect(data) }}
      >
        {/* suku ngayun tina cangkéng */}
        {[
          [-0.11, leftLeg],
          [0.11, rightLeg],
        ].map(([x, ref]) => (
          <group key={x} ref={ref} position={[x, 0.98, 0]}>
            <mesh position={[0, -0.44, 0]} castShadow>
              <boxGeometry args={[0.13, 0.88, 0.13]} />
              <meshStandardMaterial color={data.pants} roughness={0.9} />
            </mesh>
            <mesh position={[0, -0.9, 0.05]} castShadow>
              <boxGeometry args={[0.13, 0.07, 0.27]} />
              <meshStandardMaterial color="#26221f" roughness={0.5} />
            </mesh>
          </group>
        ))}
        {/* torso */}
        <mesh position={[0, 1.28, 0]} castShadow>
          <boxGeometry args={[0.44, 0.56, 0.25]} />
          <meshStandardMaterial color={data.shirt} roughness={0.85} />
        </mesh>
        {/* leungeun */}
        <group ref={leftArm} position={[-0.28, 1.5, 0]}>
          <mesh position={[0, -0.26, 0]} castShadow>
            <boxGeometry args={[0.1, 0.56, 0.1]} />
            <meshStandardMaterial color={data.shirt} roughness={0.85} />
          </mesh>
        </group>
        <group
          ref={rightArm}
          position={[0.28, 1.5, 0]}
          rotation={data.carry !== 'none' ? [-1.15, 0, 0] : [0, 0, 0]}
        >
          <mesh position={[0, -0.26, 0]} castShadow>
            <boxGeometry args={[0.1, 0.56, 0.1]} />
            <meshStandardMaterial color={data.shirt} roughness={0.85} />
          </mesh>
        </group>
        {data.carry === 'box' && (
          <>
            <group position={[-0.28, 1.5, 0]} rotation={[-1.15, 0, 0]}>
              <mesh position={[0, -0.26, 0]} castShadow>
                <boxGeometry args={[0.1, 0.56, 0.1]} />
                <meshStandardMaterial color={data.shirt} roughness={0.85} />
              </mesh>
            </group>
            <mesh position={[0, 1.18, 0.34]} castShadow>
              <boxGeometry args={[0.44, 0.36, 0.34]} />
              <meshStandardMaterial color="#b98d55" roughness={0.9} />
            </mesh>
          </>
        )}
        {data.carry === 'folder' && (
          <mesh position={[0.1, 1.3, 0.24]} rotation={[0.15, 0, 0]} castShadow>
            <boxGeometry args={[0.32, 0.42, 0.035]} />
            <meshStandardMaterial color="#d3542c" roughness={0.7} />
          </mesh>
        )}
        <Head skin={data.skin} hairColor={data.hairColor} y={1.74} glasses={data.glasses} />
      </group>
      <NameTag name={data.name} color={data.shirt} y={2.18} />
    </group>
  )
}
