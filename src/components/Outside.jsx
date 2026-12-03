import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { skyTexture, buildingTexture } from '../textures.js'

/**
 * Lingkungan luar kantor: langit gradasi, jalan raya dengan mobil berjalan,
 * trotoar + pohon + lampu jalan, dan gedung-gedung kota bertekstur jendela.
 * Kantor berada di z >= -7; semua elemen luar di z < -7 (atau jauh di samping).
 */

/* ---------- langit ---------- */
function Sky() {
  const tex = useMemo(() => skyTexture(), [])
  return (
    <mesh>
      <sphereGeometry args={[70, 24, 16]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} />
    </mesh>
  )
}

/* ---------- gedung kota ---------- */
function buatDaftarGedung() {
  let s = 424243
  const rnd = () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
  const list = []
  // baris dekat (di seberang jalan)
  for (let x = -38; x <= 38; x += 6.4 + rnd() * 2.4) {
    list.push({ x: x + rnd() * 1.6, z: -20.5 - rnd() * 2.5, w: 4.6 + rnd() * 2.2, h: 6 + rnd() * 9, d: 4, v: list.length % 3 })
  }
  // baris jauh (siluet kota)
  for (let x = -42; x <= 42; x += 8 + rnd() * 3) {
    list.push({ x: x + rnd() * 2, z: -30 - rnd() * 4, w: 6 + rnd() * 3, h: 11 + rnd() * 12, d: 5, v: (list.length + 1) % 3 })
  }
  // samping kiri & kanan (jauh di belakang garis jalan: jalan berakhir di z=-13.4)
  for (const z of [-19, -26, -33]) {
    list.push({ x: -26 - rnd() * 3, z, w: 5.5, h: 8 + rnd() * 8, d: 5, v: list.length % 3 })
    list.push({ x: 26 + rnd() * 3, z: z - 1, w: 5.5, h: 8 + rnd() * 8, d: 5, v: (list.length + 1) % 3 })
  }
  return list
}

function Buildings() {
  const items = useMemo(() => {
    const bases = ['#5f7082', '#6e5c48', '#4e6076']
    const facades = bases.map((b, i) => buildingTexture(b, i + 3, 0.5))
    const topMat = new THREE.MeshStandardMaterial({ color: '#66707c', roughness: 1 })
    return buatDaftarGedung().map((g) => {
      const tex = facades[g.v].clone()
      tex.needsUpdate = true
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping
      tex.repeat.set(Math.max(1, Math.round(g.w / 3.4)), Math.max(1, Math.round(g.h / 3.4)))
      const side = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 })
      return { ...g, mats: [side, side, topMat, topMat, side, side] }
    })
  }, [])
  return (
    <group>
      {items.map((g, i) => (
        <mesh key={i} position={[g.x, g.h / 2, g.z]} material={g.mats}>
          <boxGeometry args={[g.w, g.h, g.d]} />
        </mesh>
      ))}
    </group>
  )
}

/* ---------- pohon & lampu jalan ---------- */
function Tree({ position, s = 1 }) {
  return (
    <group position={position} scale={s}>
      <mesh position={[0, 0.75, 0]}>
        <cylinderGeometry args={[0.07, 0.1, 1.5, 7]} />
        <meshStandardMaterial color="#6d4c33" roughness={1} />
      </mesh>
      <mesh position={[0, 1.95, 0]}>
        <sphereGeometry args={[0.95, 10, 8]} />
        <meshStandardMaterial color="#5f8152" roughness={1} />
      </mesh>
      <mesh position={[0.55, 1.55, 0.25]}>
        <sphereGeometry args={[0.62, 9, 7]} />
        <meshStandardMaterial color="#6f915f" roughness={1} />
      </mesh>
      <mesh position={[-0.5, 1.65, -0.2]}>
        <sphereGeometry args={[0.55, 9, 7]} />
        <meshStandardMaterial color="#55744a" roughness={1} />
      </mesh>
    </group>
  )
}

function StreetLamp({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.7, 0]}>
        <cylinderGeometry args={[0.045, 0.06, 3.4, 8]} />
        <meshStandardMaterial color="#3c4147" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[0, 3.38, -0.35]} rotation={[0.5, 0, 0]}>
        <boxGeometry args={[0.07, 0.07, 0.8]} />
        <meshStandardMaterial color="#3c4147" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[0, 3.52, -0.68]}>
        <boxGeometry args={[0.3, 0.07, 0.16]} />
        <meshStandardMaterial color="#2f3338" emissive="#ffedb8" emissiveIntensity={1.5} />
      </mesh>
    </group>
  )
}

/* ---------- mobil berjalan ---------- */
const CARS = [
  { lane: -9.8, dir: 1, speed: 4.4, offset: -24, color: '#c94f42' },
  { lane: -9.8, dir: 1, speed: 3.5, offset: 6, color: '#e8e6df' },
  { lane: -12.2, dir: -1, speed: 5.0, offset: 18, color: '#3f6fb5' },
  { lane: -12.2, dir: -1, speed: 3.9, offset: -14, color: '#9099a0' },
  { lane: -9.8, dir: 1, speed: 5.4, offset: 30, color: '#3c4147' },
]

function Car({ cfg, innerRef }) {
  return (
    <group ref={innerRef} position={[cfg.offset, 0, cfg.lane]} rotation={[0, cfg.dir === 1 ? 0 : Math.PI, 0]}>
      {/* bodi (menghadap +x) */}
      <mesh position={[0, 0.38, 0]}>
        <boxGeometry args={[1.9, 0.44, 0.86]} />
        <meshStandardMaterial color={cfg.color} roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[-0.08, 0.72, 0]}>
        <boxGeometry args={[1.0, 0.34, 0.78]} />
        <meshStandardMaterial color="#22303e" roughness={0.15} metalness={0.3} />
      </mesh>
      {/* roda */}
      {[
        [0.62, 0.44], [0.62, -0.44], [-0.62, 0.44], [-0.62, -0.44],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.17, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.17, 0.17, 0.09, 12]} />
          <meshStandardMaterial color="#1d1f22" roughness={0.9} />
        </mesh>
      ))}
      {/* lampu depan & belakang */}
      <mesh position={[0.96, 0.42, 0.24]}>
        <boxGeometry args={[0.04, 0.1, 0.2]} />
        <meshBasicMaterial color="#fff3c4" />
      </mesh>
      <mesh position={[0.96, 0.42, -0.24]}>
        <boxGeometry args={[0.04, 0.1, 0.2]} />
        <meshBasicMaterial color="#fff3c4" />
      </mesh>
      <mesh position={[-0.96, 0.42, 0.24]}>
        <boxGeometry args={[0.04, 0.1, 0.18]} />
        <meshBasicMaterial color="#d64541" />
      </mesh>
      <mesh position={[-0.96, 0.42, -0.24]}>
        <boxGeometry args={[0.04, 0.1, 0.18]} />
        <meshBasicMaterial color="#d64541" />
      </mesh>
    </group>
  )
}

function Cars({ playing }) {
  const refs = useRef([])
  useFrame((_, dt) => {
    if (!playing) return
    const step = Math.min(dt, 0.05)
    refs.current.forEach((g, i) => {
      if (!g) return
      const c = CARS[i]
      let x = g.position.x + c.dir * c.speed * step
      if (x > 44) x = -44
      if (x < -44) x = 44
      g.position.x = x
    })
  })
  return (
    <group>
      {CARS.map((c, i) => (
        <Car key={i} cfg={c} innerRef={(el) => (refs.current[i] = el)} />
      ))}
    </group>
  )
}

/* ---------- awan ---------- */
const CLOUDS = [
  { pos: [-26, 19, -40], s: 1.7, v: 0.32 },
  { pos: [-6, 22, -48], s: 2.3, v: 0.24 },
  { pos: [14, 18, -36], s: 1.35, v: 0.38 },
  { pos: [30, 21, -44], s: 1.9, v: 0.28 },
  { pos: [-40, 17.5, -32], s: 1.15, v: 0.42 },
  { pos: [4, 24, -55], s: 2.7, v: 0.2 },
]

function Clouds({ playing }) {
  const refs = useRef([])
  useFrame((_, dt) => {
    if (!playing) return
    const step = Math.min(dt, 0.05)
    refs.current.forEach((g, i) => {
      if (!g) return
      let x = g.position.x + CLOUDS[i].v * step
      if (x > 58) x = -58
      g.position.x = x
    })
  })
  return (
    <group>
      {CLOUDS.map((c, i) => (
        <group key={i} ref={(el) => (refs.current[i] = el)} position={c.pos} scale={c.s}>
          {[
            [0, 0, 0, 1.5],
            [1.3, -0.12, 0.2, 1.05],
            [-1.25, -0.1, -0.15, 0.95],
            [0.4, 0.28, -0.3, 0.9],
          ].map(([x, y, z, r], j) => (
            <mesh key={j} position={[x, y, z]} scale={[1, 0.45, 1]}>
              <sphereGeometry args={[r, 12, 9]} />
              <meshStandardMaterial color="#93a5c0" roughness={1} emissive="#4d6076" emissiveIntensity={0.4} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

/* ---------- rakitan dunia luar ---------- */
export default function OutsideWorld({ playing = true }) {
  return (
    <group>
      <Sky />
      {/* tanah dasar kota */}
      <mesh position={[0, -0.03, -20]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[180, 130]} />
        <meshStandardMaterial color="#5d564c" roughness={1} />
      </mesh>
      {/* trotoar di depan kantor */}
      <mesh position={[0, 0.004, -7.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[90, 1.6]} />
        <meshStandardMaterial color="#8d8271" roughness={1} />
      </mesh>
      {/* jalan raya dua arah */}
      <mesh position={[0, 0.002, -11]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[90, 4.8]} />
        <meshStandardMaterial color="#2f3338" roughness={1} />
      </mesh>
      {/* garis tengah jalan (putus-putus) */}
      {Array.from({ length: 30 }, (_, i) => -43.5 + i * 3).map((x) => (
        <mesh key={x} position={[x, 0.012, -11]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.6, 0.14]} />
          <meshBasicMaterial color="#e9e4cd" />
        </mesh>
      ))}
      {/* jalur hijau di seberang jalan */}
      <mesh position={[0, 0.004, -14.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[90, 2.8]} />
        <meshStandardMaterial color="#47603c" roughness={1} />
      </mesh>

      <Buildings />
      <Cars playing={playing} />
      <Clouds playing={playing} />

      {/* pohon di trotoar + jalur hijau */}
      {[-18, -13.5, -9, -4.5, 0, 4.5, 9, 13.5, 18].map((x) => (
        <Tree key={'t' + x} position={[x, 0, -8.1]} s={0.9} />
      ))}
      {[-16, -7, 3, 12, 20].map((x) => (
        <Tree key={'g' + x} position={[x, 0, -14.9]} s={1.15} />
      ))}
      {/* lampu jalan */}
      {[-16, -7, 2, 11, 20].map((x) => (
        <StreetLamp key={'l' + x} position={[x, 0, -8.45]} />
      ))}
    </group>
  )
}
