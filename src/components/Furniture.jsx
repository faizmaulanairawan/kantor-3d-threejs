import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { screenTexture, ultraTexture } from '../textures.js'

const MAT = {
  deskTop: '#b08954',
  deskLeg: '#4a423a',
  black: '#22262b',
  darkPlastic: '#2e3238',
  screenFrame: '#14181d',
  paper: '#f5f2ea',
}

/** Hook kecil: warna material berputar pelangi (RGB gaming) */
function useRGB(ref, speed = 0.2, offset = 0) {
  useFrame(({ clock }) => {
    if (ref.current) ref.current.color.setHSL((clock.elapsedTime * speed + offset) % 1, 0.85, 0.6)
  })
}

/** Strip lampu RGB menyala berputar warna */
export function RGBStrip({ position, size = [1.7, 0.03, 0.02], offset = 0 }) {
  const m = useRef()
  useRGB(m, 0.12, offset)
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshBasicMaterial ref={m} toneMapped={false} />
    </mesh>
  )
}

/** Kipas casing PC RGB */
function RGBFan({ position, offset = 0 }) {
  const m = useRef()
  useRGB(m, 0.25, offset)
  return (
    <group position={position}>
      <mesh>
        <ringGeometry args={[0.036, 0.058, 20]} />
        <meshBasicMaterial ref={m} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, 0.002]}>
        <circleGeometry args={[0.02, 12]} />
        <meshBasicMaterial color="#0c0e11" />
      </mesh>
    </group>
  )
}

/** Kursi gaming ala racing: sandaran tinggi, bantal leher & pinggang, aksen warna */
export function GamingChair({ position = [0, 0, 0], rotationY = 0, accent = '#e63946' }) {
  const spokes = useMemo(() => [0, 1, 2, 3, 4].map((i) => (i / 5) * Math.PI * 2), [])
  const kulit = '#17191d'
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {spokes.map((a, i) => (
        <group key={i} rotation={[0, a, 0]}>
          <mesh position={[0.26, 0.07, 0]} castShadow>
            <boxGeometry args={[0.52, 0.045, 0.07]} />
            <meshStandardMaterial color="#101216" roughness={0.4} />
          </mesh>
          <mesh position={[0.5, 0.045, 0]} castShadow>
            <sphereGeometry args={[0.05, 10, 10]} />
            <meshStandardMaterial color="#3a3f47" roughness={0.4} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.28, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 0.42, 10]} />
        <meshStandardMaterial color="#3c4148" metalness={0.8} roughness={0.25} />
      </mesh>
      {/* dudukan + bantalan samping */}
      <RoundedBox args={[0.56, 0.1, 0.56]} radius={0.04} smoothness={4} position={[0, 0.5, 0]} castShadow>
        <meshStandardMaterial color={kulit} roughness={0.7} />
      </RoundedBox>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.29, 0.56, -0.02]} rotation={[0, 0, s * -0.18]} castShadow>
          <boxGeometry args={[0.09, 0.12, 0.5]} />
          <meshStandardMaterial color="#3a3f47" roughness={0.7} />
        </mesh>
      ))}
      {/* sandaran racing tinggi */}
      <group position={[0, 0.55, 0.3]} rotation={[-0.09, 0, 0]}>
        <RoundedBox args={[0.54, 0.8, 0.1]} radius={0.045} smoothness={4} position={[0, 0.4, 0]} castShadow>
          <meshStandardMaterial color={kulit} roughness={0.7} />
        </RoundedBox>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.28, 0.44, -0.01]} rotation={[0, s * 0.15, 0]} castShadow>
            <boxGeometry args={[0.09, 0.64, 0.13]} />
            <meshStandardMaterial color="#3a3f47" roughness={0.7} />
          </mesh>
        ))}
        {/* garis aksen di punggung */}
        {[-0.13, 0.13].map((x) => (
          <mesh key={x} position={[x, 0.52, -0.055]}>
            <boxGeometry args={[0.05, 0.8, 0.012]} />
            <meshStandardMaterial color="#3a3f47" roughness={0.5} />
          </mesh>
        ))}
        {/* bantal leher + bantal pinggang */}
        <mesh position={[0, 0.88, -0.07]} castShadow>
          <boxGeometry args={[0.26, 0.13, 0.09]} />
          <meshStandardMaterial color="#3a3f47" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.22, -0.07]} castShadow>
          <boxGeometry args={[0.3, 0.16, 0.08]} />
          <meshStandardMaterial color="#23262c" roughness={0.85} />
        </mesh>
      </group>
      {/* sandaran lengan */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.33, 0.68, 0.05]} castShadow>
            <boxGeometry args={[0.05, 0.2, 0.05]} />
            <meshStandardMaterial color="#101216" />
          </mesh>
          <mesh position={[s * 0.33, 0.8, 0]} castShadow>
            <boxGeometry args={[0.08, 0.045, 0.36]} />
            <meshStandardMaterial color="#101216" />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Kursi kantor ergonomis: sandaran tinggi, sandaran kepala, lengan, dasar bintang 5 roda */
export function ErgonomicChair({ position = [0, 0, 0], rotationY = 0, color = '#34506b', headrest = true }) {
  const spokes = useMemo(() => [0, 1, 2, 3, 4].map((i) => (i / 5) * Math.PI * 2), [])
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* dasar bintang 5 + roda */}
      {spokes.map((a, i) => (
        <group key={i} rotation={[0, a, 0]}>
          <mesh position={[0.26, 0.07, 0]} castShadow>
            <boxGeometry args={[0.52, 0.045, 0.07]} />
            <meshStandardMaterial color={MAT.darkPlastic} roughness={0.5} />
          </mesh>
          <mesh position={[0.5, 0.045, 0]} castShadow>
            <sphereGeometry args={[0.05, 10, 10]} />
            <meshStandardMaterial color="#17191c" roughness={0.4} />
          </mesh>
        </group>
      ))}
      {/* tiang hidrolik */}
      <mesh position={[0, 0.28, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 0.42, 10]} />
        <meshStandardMaterial color="#9aa1a8" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* dudukan */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[0.56, 0.09, 0.54]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      {/* sandaran punggung tinggi */}
      <mesh position={[0, 0.98, 0.3]} rotation={[-0.1, 0, 0]} castShadow>
        <boxGeometry args={[0.52, 0.78, 0.09]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      {headrest && (
        <mesh position={[0, 1.48, 0.34]} rotation={[-0.1, 0, 0]} castShadow>
          <boxGeometry args={[0.3, 0.16, 0.08]} />
          <meshStandardMaterial color={MAT.darkPlastic} roughness={0.7} />
        </mesh>
      )}
      {/* sandaran lengan */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.32, 0.68, 0.05]} castShadow>
            <boxGeometry args={[0.05, 0.2, 0.05]} />
            <meshStandardMaterial color={MAT.darkPlastic} />
          </mesh>
          <mesh position={[s * 0.32, 0.79, 0]} castShadow>
            <boxGeometry args={[0.07, 0.04, 0.34]} />
            <meshStandardMaterial color={MAT.darkPlastic} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/**
 * Monitor gaming ultrawide MELENGKUNG (curved).
 * Layar dibuat dari potongan silinder: bagian tengah paling dekat ke pemakai,
 * tepi-tepinya melengkung ke belakang — seperti monitor curved sungguhan.
 */
function Monitor({ position, rotationY = 0, variant = 'code' }) {
  const tex = useMemo(() => {
    const t = ultraTexture(variant === 'dash')
    // layar ditempo ti sisi jero silinder -> balikkeun tékstur sangkan teu mirrored
    t.wrapS = THREE.RepeatWrapping
    t.repeat.x = -1
    return t
  }, [variant])
  const R = 1.35 // radius kelengkungan
  const ARC = 1.02 // sudut busur layar (rad)
  const D = 0.16 // jerona bagian tengah layar ti asal monitor
  const CZ = R - D // puseur silinder aya di hareupeun panel (di sisi nu nongton)
  const MULAI = Math.PI - ARC / 2 // busur di sisi jauh silinder -> melengkung MEMBUNGKUS pemakai (cekung)
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* kaki lebar + leher monitor gaming */}
      <RoundedBox args={[0.56, 0.035, 0.3]} radius={0.015} smoothness={4} position={[0, 0.02, -0.04]} castShadow>
        <meshStandardMaterial color="#0c0e11" roughness={0.3} metalness={0.3} />
      </RoundedBox>
      <RoundedBox args={[0.09, 0.36, 0.06]} radius={0.02} smoothness={4} position={[0, 0.17, -0.19]} rotation={[0.18, 0, 0]} castShadow>
        <meshStandardMaterial color="#0c0e11" roughness={0.3} metalness={0.3} />
      </RoundedBox>
      {/* panel melengkung */}
      <group position={[0, 0.52, 0]}>
        {/* rangka belakang */}
        <mesh position={[0, 0, CZ]} castShadow>
          <cylinderGeometry args={[R + 0.022, R + 0.022, 0.6, 36, 1, true, MULAI - 0.03, ARC + 0.06]} />
          <meshStandardMaterial color={MAT.screenFrame} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
        {/* layar menyala (sisi jero silinder nu nyanghareup ka pemakai) */}
        <mesh position={[0, 0, CZ]}>
          <cylinderGeometry args={[R, R, 0.54, 36, 1, true, MULAI, ARC]} />
          <meshBasicMaterial map={tex} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
        {/* strip cahaya di tepi bawah layar */}
        <mesh position={[0, -0.285, CZ]}>
          <cylinderGeometry args={[R + 0.006, R + 0.006, 0.018, 36, 1, true, MULAI, ARC]} />
          <meshBasicMaterial color="#ff5f9e" toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * Satu stasiun kerja: meja + komputer + kursi.
 * Lokal: monitor di sisi -z, kursi di sisi +z (agen duduk menghadap -z).
 */
export function Workstation({
  data, position, rotationY = 0, variant = 'code',
  hovered, selected, onHover, onSelect, children,
}) {
  const active = selected || hovered
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* sorotan lantai saat hover/pilih */}
      {active && (
        <mesh position={[0, 0.015, 0.15]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.05, 1.22, 40]} />
          <meshBasicMaterial color={selected ? '#ffb454' : '#7fd4ff'} transparent opacity={0.9} side={THREE.DoubleSide} />
        </mesh>
      )}
      <group
        onPointerOver={(e) => { e.stopPropagation(); onHover(data.id) }}
        onPointerOut={() => onHover(null)}
        onClick={(e) => { e.stopPropagation(); onSelect(data) }}
      >
        {/* meja koneng caang ala video diorama + strip RGB di tepi depan */}
        <RoundedBox args={[1.9, 0.07, 0.95]} radius={0.02} smoothness={4} position={[0, 0.74, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#dcbd8f" roughness={0.5} />
        </RoundedBox>
        {[-0.88, 0.88].map((x) => (
          <mesh key={x} position={[x, 0.37, 0]} castShadow>
            <boxGeometry args={[0.07, 0.74, 0.8]} />
            <meshStandardMaterial color={MAT.deskLeg} roughness={0.6} />
          </mesh>
        ))}
        {/* unit laci */}
        <RoundedBox args={[0.5, 0.56, 0.7]} radius={0.02} smoothness={4} position={[-0.62, 0.42, 0]} castShadow>
          <meshStandardMaterial color="#efe8da" roughness={0.7} />
        </RoundedBox>
        {[0.58, 0.42].map((y) => (
          <mesh key={y} position={[-0.62, y, 0.36]}>
            <boxGeometry args={[0.3, 0.025, 0.02]} />
            <meshStandardMaterial color="#c9ccd1" metalness={0.6} roughness={0.35} />
          </mesh>
        ))}
        {/* komputer gaming: satu monitor ultrawide melengkung, keyboard RGB, mouse, tower PC kipas RGB */}
        <Monitor position={[0, 0.78, -0.3]} variant={variant} />
        {/* mousepad besar */}
        <mesh position={[0.08, 0.782, 0.1]}>
          <boxGeometry args={[1.05, 0.012, 0.42]} />
          <meshStandardMaterial color="#101216" roughness={0.6} />
        </mesh>
        {/* keyboard RGB */}
        <mesh position={[-0.12, 0.79, 0.08]} castShadow>
          <boxGeometry args={[0.62, 0.03, 0.22]} />
          <meshStandardMaterial color="#0c0e11" roughness={0.4} />
        </mesh>
        {[-0.36, -0.24, -0.12, 0, 0.12].map((x, ci) =>
          [-0.03, 0.04, 0.11].map((z, ri) => (
            <mesh key={`${x}-${z}`} position={[x, 0.81, z]}>
              <boxGeometry args={[0.09, 0.014, 0.05]} />
              <meshStandardMaterial color="#262a31" roughness={0.6} />
            </mesh>
          )),
        )}
        {/* mouse gaming menyala */}
        <group position={[0.48, 0.8, 0.1]}>
          <mesh castShadow>
            <boxGeometry args={[0.09, 0.035, 0.14]} />
            <meshStandardMaterial color="#0c0e11" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.019, 0]}>
            <boxGeometry args={[0.014, 0.004, 0.1]} />
            <meshStandardMaterial color="#262a31" roughness={0.5} />
          </mesh>
        </group>
        {/* tower PC gaming: kaca + 3 kipas RGB */}
        <group position={[0.78, 0, 0.1]}>
          <RoundedBox args={[0.24, 0.72, 0.55]} radius={0.03} smoothness={4} position={[0, 0.36, 0]} castShadow>
            <meshStandardMaterial color="#14161a" roughness={0.25} metalness={0.4} />
          </RoundedBox>
          <mesh position={[0, 0.36, 0.283]}>
            <planeGeometry args={[0.17, 0.6]} />
            <meshStandardMaterial color="#1d2126" roughness={0.6} />
          </mesh>
        </group>
        {/* kertas + cangkir */}
        <mesh position={[-0.55, 0.785, 0.15]} rotation={[-Math.PI / 2, 0, 0.3]}>
          <planeGeometry args={[0.24, 0.32]} />
          <meshStandardMaterial color={MAT.paper} />
        </mesh>
        {/* lampu meja */}
        <group position={[-0.8, 0.78, -0.3]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.07, 0.09, 0.03, 12]} />
            <meshStandardMaterial color={MAT.black} roughness={0.4} />
          </mesh>
          <mesh position={[0.05, 0.16, 0]} rotation={[0, 0, -0.5]} castShadow>
            <cylinderGeometry args={[0.016, 0.016, 0.34, 8]} />
            <meshStandardMaterial color={MAT.black} roughness={0.4} />
          </mesh>
          <mesh position={[0.14, 0.32, 0]} rotation={[0, 0, 0.9]} castShadow>
            <coneGeometry args={[0.075, 0.12, 14, 1, true]} />
            <meshStandardMaterial color="#c85a2e" roughness={0.5} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.17, 0.29, 0]}>
            <sphereGeometry args={[0.028, 10, 10]} />
            <meshBasicMaterial color="#ffd9a0" toneMapped={false} />
          </mesh>
        </group>
        {/* tumpukan buku di meja */}
        <group position={[0.68, 0.78, -0.32]} rotation={[0, 0.25, 0]}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0, 0.025 + i * 0.045, 0]} rotation={[0, i * 0.18, 0]} castShadow>
              <boxGeometry args={[0.3 - i * 0.04, 0.042, 0.22 - i * 0.02]} />
              <meshStandardMaterial color={['#7c4a2d', '#3d6390', '#5d7a52'][i]} roughness={0.8} />
            </mesh>
          ))}
        </group>
        <mesh position={[0.25, 0.83, -0.05]} castShadow>
          <cylinderGeometry args={[0.045, 0.04, 0.11, 12]} />
          <meshStandardMaterial color="#c8552e" roughness={0.5} />
        </mesh>
        {/* telepon meja + baki dokumén */}
        <group position={[0.58, 0.78, 0.3]} rotation={[0, -0.35, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.17, 0.03, 0.23]} />
            <meshStandardMaterial color="#1d2126" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.035, -0.02]} rotation={[-0.5, 0, 0]} castShadow>
            <boxGeometry args={[0.15, 0.05, 0.16]} />
            <meshStandardMaterial color="#262b31" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.064, -0.048]} rotation={[-0.5, 0, 0]}>
            <planeGeometry args={[0.09, 0.07]} />
            <meshBasicMaterial color="#9fd4ff" toneMapped={false} />
          </mesh>
        </group>
        <group position={[-0.42, 0.78, -0.36]}>
          {[0, 1].map((i) => (
            <mesh key={i} position={[0, 0.02 + i * 0.055, 0]} castShadow>
              <boxGeometry args={[0.27, 0.015, 0.21]} />
              <meshStandardMaterial color="#3c4148" roughness={0.5} metalness={0.3} />
            </mesh>
          ))}
          <mesh position={[0, 0.105, 0]} rotation={[0, 0.15, 0]}>
            <boxGeometry args={[0.2, 0.008, 0.27]} />
            <meshStandardMaterial color={MAT.paper} />
          </mesh>
        </group>
        {/* kursi kantor ergonomis */}
        <GamingChair position={[0, 0, 0.78]} accent={data.chairColor} />
      </group>
      {children}
    </group>
  )
}

/** Tanaman hias */
export function Plant({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.17, 0.44, 12]} />
        <meshStandardMaterial color="#a4552f" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.03, 0.045, 0.3, 8]} />
        <meshStandardMaterial color="#5d4226" />
      </mesh>
      {[[0, 0.95, 0, 0.34], [0.22, 0.8, 0.1, 0.24], [-0.2, 0.82, -0.08, 0.26], [0.05, 0.78, -0.2, 0.2]].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <icosahedronGeometry args={[r, 1]} />
          <meshStandardMaterial color={i % 2 ? '#3e7d3a' : '#4c9147'} roughness={0.9} flatShading />
        </mesh>
      ))}
    </group>
  )
}

/** Lemari arsip */
export function FilingCabinet({ position, rotationY = 0 }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedBox args={[0.9, 1.7, 0.5]} radius={0.02} smoothness={4} position={[0, 0.85, 0]} castShadow>
        <meshStandardMaterial color="#7d8894" metalness={0.35} roughness={0.45} />
      </RoundedBox>
      {[1.42, 1.02, 0.62, 0.22].map((y) => (
        <group key={y}>
          <mesh position={[0, y, 0.26]}>
            <boxGeometry args={[0.7, 0.3, 0.01]} />
            <meshStandardMaterial color="#6d7885" metalness={0.35} roughness={0.45} />
          </mesh>
          <mesh position={[0, y, 0.27]}>
            <boxGeometry args={[0.26, 0.03, 0.02]} />
            <meshStandardMaterial color="#d4d8dc" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Printer di atas meja kecil */
export function PrinterStation({ position, rotationY = 0 }) {
  const paperRef = useRef()
  useFrame(({ clock }) => {
    if (paperRef.current) paperRef.current.position.y = 0.86 + Math.sin(clock.elapsedTime * 1.4) * 0.006
  })
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedBox args={[0.8, 0.7, 0.55]} radius={0.02} smoothness={4} position={[0, 0.35, 0]} castShadow>
        <meshStandardMaterial color="#3a3a40" roughness={0.7} />
      </RoundedBox>
      <RoundedBox args={[0.62, 0.22, 0.48]} radius={0.03} smoothness={4} position={[0, 0.82, 0]} castShadow>
        <meshStandardMaterial color="#31363d" roughness={0.4} />
      </RoundedBox>
      <mesh ref={paperRef} position={[0, 0.86, 0.3]} rotation={[0.5, 0, 0]}>
        <boxGeometry args={[0.3, 0.01, 0.24]} />
        <meshStandardMaterial color="#f5f2ea" />
      </mesh>
      <mesh position={[0.2, 0.95, 0.245]}>
        <circleGeometry args={[0.02, 10]} />
        <meshBasicMaterial color="#53ff9e" toneMapped={false} />
      </mesh>
    </group>
  )
}

/** Sofa sudut santai */
export function Sofa({ position, rotationY = 0 }) {
  const c = '#3f3f46'
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedBox args={[1.9, 0.42, 0.8]} radius={0.06} smoothness={4} position={[0, 0.32, 0]} castShadow>
        <meshStandardMaterial color={c} roughness={0.95} />
      </RoundedBox>
      <RoundedBox args={[1.9, 0.6, 0.22]} radius={0.06} smoothness={4} position={[0, 0.72, -0.32]} castShadow>
        <meshStandardMaterial color={c} roughness={0.95} />
      </RoundedBox>
      {[-0.82, 0.82].map((x) => (
        <RoundedBox key={x} args={[0.24, 0.55, 0.8]} radius={0.05} smoothness={4} position={[x, 0.58, 0]} castShadow>
          <meshStandardMaterial color="#35353c" roughness={0.95} />
        </RoundedBox>
      ))}
      {[-0.42, 0.42].map((x) => (
        <RoundedBox key={x} args={[0.72, 0.14, 0.62]} radius={0.05} smoothness={4} position={[x, 0.56, 0.02]} castShadow>
          <meshStandardMaterial color="#4c4c55" roughness={0.95} />
        </RoundedBox>
      ))}
    </group>
  )
}

/** Rak buku besar */
export function Bookshelf({ position, rotationY = 0 }) {
  const bookColors = ['#a4552f', '#2b6cb0', '#4c7a45', '#b83280', '#d69e2e', '#5b4a8a', '#2c7a7b', '#8a3b2e']
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedBox args={[1.7, 2.1, 0.36]} radius={0.02} smoothness={4} position={[0, 1.05, 0]} castShadow>
        <meshStandardMaterial color="#2e2e33" roughness={0.7} />
      </RoundedBox>
      {[0.45, 1.0, 1.55].map((y, r) => (
        <group key={y}>
          <mesh position={[0, y - 0.16, 0.05]}>
            <boxGeometry args={[1.56, 0.04, 0.3]} />
            <meshStandardMaterial color="#232327" roughness={0.7} />
          </mesh>
          {[-0.62, -0.38, -0.14, 0.12, 0.38, 0.62].map((x, i) => (
            <mesh key={x} position={[x, y + 0.02, 0.05]} rotation={[0, 0, (i % 3 === 2 ? -0.1 : 0)]} castShadow>
              <boxGeometry args={[0.17, 0.34 - ((i + r) % 3) * 0.05, 0.2]} />
              <meshStandardMaterial color={bookColors[(i + r * 3) % bookColors.length]} roughness={0.85} />
            </mesh>
          ))}
        </group>
      ))}
      {/* tanaman kecil di atas rak */}
      <mesh position={[0.5, 2.22, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.07, 0.16, 10]} />
        <meshStandardMaterial color="#a4552f" roughness={0.8} />
      </mesh>
      <mesh position={[0.5, 2.42, 0]} castShadow>
        <icosahedronGeometry args={[0.14, 1]} />
        <meshStandardMaterial color="#4c9147" roughness={0.9} flatShading />
      </mesh>
    </group>
  )
}

/** Dispenser air galon */
export function WaterDispenser({ position, rotationY = 0 }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedBox args={[0.36, 1, 0.36]} radius={0.03} smoothness={4} position={[0, 0.5, 0]} castShadow>
        <meshStandardMaterial color="#dfe3e6" roughness={0.4} />
      </RoundedBox>
      <mesh position={[0, 0.78, 0.19]}>
        <boxGeometry args={[0.26, 0.16, 0.02]} />
        <meshStandardMaterial color="#3a4048" roughness={0.4} />
      </mesh>
      {[-0.06, 0.06].map((x) => (
        <mesh key={x} position={[x, 0.82, 0.2]}>
          <cylinderGeometry args={[0.018, 0.018, 0.03, 8]} />
          <meshBasicMaterial color={x < 0 ? '#3a86ff' : '#e63946'} />
        </mesh>
      ))}
      <mesh position={[0, 1.22, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.16, 0.44, 14]} />
        <meshStandardMaterial color="#7ec3e8" transparent opacity={0.75} roughness={0.15} />
      </mesh>
      {/* tumpukan gelas plastik */}
      <mesh position={[0.3, 0.25, 0.1]} castShadow>
        <cylinderGeometry args={[0.045, 0.035, 0.3, 10]} />
        <meshStandardMaterial color="#eef2f4" transparent opacity={0.8} roughness={0.3} />
      </mesh>
    </group>
  )
}

/** Sudut kopi: meja kecil + mesin kopi */
export function CoffeeStation({ position, rotationY = 0 }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedBox args={[1.3, 0.9, 0.55]} radius={0.02} smoothness={4} position={[0, 0.45, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#2e2e33" roughness={0.7} />
      </RoundedBox>
      <RoundedBox args={[1.36, 0.05, 0.6]} radius={0.015} smoothness={4} position={[0, 0.92, 0]} castShadow>
        <meshStandardMaterial color="#f2b41f" roughness={0.5} />
      </RoundedBox>
      {/* mesin kopi */}
      <group position={[-0.32, 0.95, -0.05]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <boxGeometry args={[0.42, 0.44, 0.4]} />
          <meshStandardMaterial color="#26221f" roughness={0.35} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.36, 0.21]}>
          <boxGeometry args={[0.3, 0.1, 0.02]} />
          <meshBasicMaterial color="#53b6ff" toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.1, 0.16]} castShadow>
          <cylinderGeometry args={[0.05, 0.042, 0.09, 12]} />
          <meshStandardMaterial color="#f3ede2" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.47, 0]}>
          <sphereGeometry args={[0.03, 8, 8]} />
          <meshBasicMaterial color="#53ff9e" toneMapped={false} />
        </mesh>
      </group>
      {/* toples gula + cangkir-cangkir */}
      <mesh position={[0.28, 1.03, 0.05]} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 0.17, 12]} />
        <meshStandardMaterial color="#e8dcc4" transparent opacity={0.85} roughness={0.3} />
      </mesh>
      {[0.5, 0.62].map((x, i) => (
        <mesh key={x} position={[x, 0.99, -0.08 + i * 0.14]} castShadow>
          <cylinderGeometry args={[0.042, 0.037, 0.09, 12]} />
          <meshStandardMaterial color={i ? '#2b6cb0' : '#c8552e'} roughness={0.5} />
        </mesh>
      ))}
    </group>
  )
}

/** TV besar di dinding untuk presentasi */
export function WallTV({ position, rotationY = 0 }) {
  const tex = useMemo(() => screenTexture('dash'), [])
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh castShadow>
        <boxGeometry args={[2.2, 1.3, 0.07]} />
        <meshStandardMaterial color="#14181d" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[2.05, 1.15]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  )
}

/** Bean bag santai */
export function BeanBag({ position, color = '#b85c38' }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.22, 0]} scale={[1, 0.62, 1]} castShadow>
        <sphereGeometry args={[0.42, 16, 12]} />
        <meshStandardMaterial color={color} roughness={0.95} />
      </mesh>
    </group>
  )
}

/** Lampu gantung kristal mewah (chandelier) */
export function Chandelier({ position }) {
  const drops = useMemo(() => Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2), [])
  return (
    <group position={position}>
      <mesh position={[0, 0.75, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.9, 8]} />
        <meshStandardMaterial color="#8a6d2f" metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.55, 0.035, 10, 36]} />
        <meshStandardMaterial color="#c9a227" metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.1, 0]} castShadow>
        <sphereGeometry args={[0.09, 14, 12]} />
        <meshStandardMaterial color="#c9a227" metalness={0.9} roughness={0.25} />
      </mesh>
      {drops.map((a, i) => (
        <group key={i} position={[Math.cos(a) * 0.55, 0.32, Math.sin(a) * 0.55]}>
          <mesh position={[0, 0.09, 0]}>
            <sphereGeometry args={[0.035, 10, 10]} />
            <meshBasicMaterial color="#ffd9a0" toneMapped={false} />
          </mesh>
          <mesh position={[0, -0.12, 0]}>
            <coneGeometry args={[0.028, 0.11, 6]} />
            <meshStandardMaterial color="#eaf6ff" transparent opacity={0.75} roughness={0.05} metalness={0.1} />
          </mesh>
        </group>
      ))}
      <pointLight position={[0, -0.15, 0]} intensity={16} distance={13} color="#ffdf9e" />
    </group>
  )
}

/** Satu ikan akuarium yang berenang bolak-balik */
function Fish({ color, speed, phase, y, radius = 0.5 }) {
  const g = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed + phase
    if (g.current) {
      g.current.position.set(Math.sin(t) * radius, y + Math.sin(t * 2.3) * 0.03, Math.cos(t * 0.7 + phase) * 0.12)
      g.current.rotation.y = Math.cos(t) >= 0 ? Math.PI / 2 : -Math.PI / 2
    }
  })
  return (
    <group ref={g}>
      <mesh scale={[0.55, 0.7, 1.5]}>
        <sphereGeometry args={[0.075, 12, 10]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0, -0.13]} rotation={[0, 0, 0]}>
        <coneGeometry args={[0.05, 0.09, 8]} />
        <meshStandardMaterial color={color} roughness={0.35} />
      </mesh>
    </group>
  )
}

/** Akuarium besar mewah dengan ikan berenang */
export function Aquarium({ position, rotationY = 0 }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedBox args={[1.8, 0.76, 0.62]} radius={0.02} smoothness={4} position={[0, 0.38, 0]} castShadow>
        <meshStandardMaterial color="#20242a" roughness={0.25} metalness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0.79, 0]}>
        <boxGeometry args={[1.86, 0.05, 0.68]} />
        <meshStandardMaterial color="#c9a227" metalness={0.85} roughness={0.3} />
      </mesh>
      {/* air + kaca */}
      <mesh position={[0, 1.18, 0]}>
        <boxGeometry args={[1.66, 0.68, 0.52]} />
        <meshStandardMaterial color="#2f7fc4" transparent opacity={0.32} roughness={0.05} />
      </mesh>
      <mesh position={[0, 0.9, 0]}>
        <boxGeometry args={[1.62, 0.07, 0.48]} />
        <meshStandardMaterial color="#d9c9a3" roughness={0.9} />
      </mesh>
      {/* tanaman air + batu */}
      {[-0.6, 0.15, 0.62].map((x, i) => (
        <mesh key={x} position={[x, 1.05, i % 2 ? 0.12 : -0.1]}>
          <coneGeometry args={[0.06, 0.34, 7]} />
          <meshStandardMaterial color="#2e8b57" roughness={0.8} />
        </mesh>
      ))}
      <Fish color="#ff8c42" speed={0.55} phase={0} y={1.22} />
      <Fish color="#4cc9f0" speed={0.42} phase={2.4} y={1.08} radius={0.58} />
      <Fish color="#ffd166" speed={0.66} phase={4.2} y={1.3} radius={0.45} />
      {/* lampu akuarium */}
      <mesh position={[0, 1.56, 0]} castShadow>
        <boxGeometry args={[1.2, 0.05, 0.3]} />
        <meshStandardMaterial color="#14181d" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.53, 0]}>
        <boxGeometry args={[1.1, 0.015, 0.2]} />
        <meshBasicMaterial color="#bfe8ff" toneMapped={false} />
      </mesh>
    </group>
  )
}

/** Lemari pajang trofi emas */
export function TrophyShelf({ position, rotationY = 0 }) {
  const Trophy = ({ x, y, s = 1 }) => (
    <group position={[x, y, 0]} scale={s}>
      <mesh position={[0, 0.03, 0]} castShadow>
        <boxGeometry args={[0.14, 0.05, 0.14]} />
        <meshStandardMaterial color="#3a2c14" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.02, 0.035, 0.12, 10]} />
        <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.26, 0]} castShadow>
        <sphereGeometry args={[0.085, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
        <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.22} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedBox args={[1.5, 1.9, 0.38]} radius={0.02} smoothness={4} position={[0, 0.95, 0]} castShadow>
        <meshStandardMaterial color="#2a2118" roughness={0.35} />
      </RoundedBox>
      {[0.5, 1.05, 1.6].map((y) => (
        <mesh key={y} position={[0, y, 0.08]}>
          <boxGeometry args={[1.36, 0.035, 0.3]} />
          <meshStandardMaterial color="#9fd4ff" transparent opacity={0.3} roughness={0.05} />
        </mesh>
      ))}
      <Trophy x={-0.42} y={0.52} />
      <Trophy x={0.05} y={0.52} s={0.8} />
      <Trophy x={0.48} y={0.52} s={0.9} />
      <Trophy x={-0.2} y={1.07} s={1.15} />
      <Trophy x={0.3} y={1.07} s={0.85} />
      {/* kristal menyala di rak atas */}
      <mesh position={[0, 1.78, 0.05]} castShadow>
        <icosahedronGeometry args={[0.11, 0]} />
        <meshStandardMaterial color="#57e6c9" emissive="#1d7a68" emissiveIntensity={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[-0.45, 1.7, 0.05]}>
        <cylinderGeometry args={[0.09, 0.11, 0.06, 14]} />
        <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  )
}

/** Kursi santai kulit mewah */
export function LuxuryArmchair({ position, rotationY = 0 }) {
  const kulit = '#33333a'
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedBox args={[0.74, 0.3, 0.68]} radius={0.05} smoothness={4} position={[0, 0.4, 0]} castShadow>
        <meshStandardMaterial color={kulit} roughness={0.55} />
      </RoundedBox>
      <RoundedBox args={[0.6, 0.1, 0.52]} radius={0.04} smoothness={4} position={[0, 0.52, 0.05]} castShadow>
        <meshStandardMaterial color="#3e3e46" roughness={0.5} />
      </RoundedBox>
      <RoundedBox args={[0.74, 0.72, 0.18]} radius={0.05} smoothness={4} position={[0, 0.82, -0.3]} rotation={[-0.12, 0, 0]} castShadow>
        <meshStandardMaterial color={kulit} roughness={0.55} />
      </RoundedBox>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.4, 0.62, 0]} castShadow>
            <boxGeometry args={[0.14, 0.42, 0.66]} />
            <meshStandardMaterial color="#2b2b31" roughness={0.55} />
          </mesh>
          <mesh position={[s * 0.3, 0.08, 0.2]} castShadow>
            <cylinderGeometry args={[0.025, 0.02, 0.16, 8]} />
            <meshStandardMaterial color="#c9a227" metalness={0.9} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Meja kopi kaca dengan rangka emas */
export function GlassCoffeeTable({ position, rotationY = 0 }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[1.05, 0.04, 0.58]} />
        <meshStandardMaterial color="#cfe4ea" transparent opacity={0.45} roughness={0.08} metalness={0.1} />
      </mesh>
      {[-0.46, 0.46].map((x) =>
        [-0.22, 0.22].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0.2, z]} castShadow>
            <cylinderGeometry args={[0.022, 0.022, 0.4, 8]} />
            <meshStandardMaterial color="#c9a227" metalness={0.9} roughness={0.28} />
          </mesh>
        )),
      )}
      {/* buku + cangkir di atas meja kaca */}
      <mesh position={[-0.2, 0.47, 0.05]} rotation={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[0.3, 0.045, 0.22]} />
        <meshStandardMaterial color="#7c2d3e" roughness={0.7} />
      </mesh>
      <mesh position={[0.28, 0.49, -0.08]} castShadow>
        <cylinderGeometry args={[0.045, 0.04, 0.1, 12]} />
        <meshStandardMaterial color="#d4af37" metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  )
}

/** Lampu lantai emas */
export function GoldFloorLamp({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.03, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.19, 0.05, 16]} />
        <meshStandardMaterial color="#c9a227" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.8, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 1.55, 8]} />
        <meshStandardMaterial color="#c9a227" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.66, 0]} castShadow>
        <coneGeometry args={[0.24, 0.3, 18, 1, true]} />
        <meshStandardMaterial color="#f3e3c8" roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 1.56, 0]}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshBasicMaterial color="#ffd9a0" toneMapped={false} />
      </mesh>
    </group>
  )
}

/** Lampu gantung */
export function HangingLamp({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 1.1, 6]} />
        <meshStandardMaterial color="#8a8f96" />
      </mesh>
      {/* panel LED kantor langsing */}
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[1.0, 0.05, 0.34]} />
        <meshStandardMaterial color="#dfe3e8" roughness={0.4} metalness={0.2} />
      </mesh>
      <mesh position={[0, -0.028, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.92, 0.27]} />
        <meshBasicMaterial color="#fff1cf" toneMapped={false} />
      </mesh>
    </group>
  )
}
