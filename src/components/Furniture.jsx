import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { screenTexture } from '../textures.js'

const MAT = {
  deskTop: '#b08954',
  deskLeg: '#4a423a',
  black: '#22262b',
  darkPlastic: '#2e3238',
  screenFrame: '#14181d',
  paper: '#f5f2ea',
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

function Monitor({ position, rotationY = 0, variant = 'code', tilt = -0.06 }) {
  const tex = useMemo(() => screenTexture(variant), [variant])
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.16, 0.03]} castShadow>
        <boxGeometry args={[0.07, 0.32, 0.05]} />
        <meshStandardMaterial color={MAT.black} />
      </mesh>
      <mesh position={[0, 0.03, 0.06]}>
        <boxGeometry args={[0.3, 0.03, 0.18]} />
        <meshStandardMaterial color={MAT.black} />
      </mesh>
      <group position={[0, 0.48, 0]} rotation={[tilt, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.86, 0.52, 0.04]} />
          <meshStandardMaterial color={MAT.screenFrame} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.025]}>
          <planeGeometry args={[0.8, 0.46]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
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
        {/* meja */}
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.9, 0.07, 0.95]} />
          <meshStandardMaterial color={MAT.deskTop} roughness={0.6} />
        </mesh>
        {[-0.88, 0.88].map((x) => (
          <mesh key={x} position={[x, 0.37, 0]} castShadow>
            <boxGeometry args={[0.07, 0.74, 0.8]} />
            <meshStandardMaterial color={MAT.deskLeg} roughness={0.6} />
          </mesh>
        ))}
        {/* unit laci */}
        <mesh position={[-0.62, 0.42, 0]} castShadow>
          <boxGeometry args={[0.5, 0.56, 0.7]} />
          <meshStandardMaterial color="#6b5a48" roughness={0.7} />
        </mesh>
        {[0.58, 0.42].map((y) => (
          <mesh key={y} position={[-0.62, y, 0.36]}>
            <boxGeometry args={[0.3, 0.025, 0.02]} />
            <meshStandardMaterial color="#c9ccd1" metalness={0.6} roughness={0.35} />
          </mesh>
        ))}
        {/* komputer: monitor, keyboard, mouse, tower PC */}
        <Monitor position={[-0.25, 0.78, -0.28]} variant={variant} />
        <Monitor position={[0.52, 0.78, -0.24]} rotationY={-0.28} variant={variant === 'code' ? 'dash' : 'code'} />
        <mesh position={[-0.1, 0.79, 0.08]} castShadow>
          <boxGeometry args={[0.62, 0.03, 0.22]} />
          <meshStandardMaterial color={MAT.black} roughness={0.45} />
        </mesh>
        {[-0.32, -0.16, 0, 0.16].map((x) =>
          [-0.04, 0.03, 0.1].map((z) => (
            <mesh key={`${x}-${z}`} position={[x, 0.81, z]}>
              <boxGeometry args={[0.11, 0.012, 0.05]} />
              <meshStandardMaterial color="#3a4048" />
            </mesh>
          )),
        )}
        <mesh position={[0.48, 0.8, 0.1]} castShadow>
          <boxGeometry args={[0.09, 0.035, 0.14]} />
          <meshStandardMaterial color={MAT.black} roughness={0.35} />
        </mesh>
        <group position={[0.78, 0, 0.1]}>
          <mesh position={[0, 0.36, 0]} castShadow>
            <boxGeometry args={[0.24, 0.72, 0.55]} />
            <meshStandardMaterial color="#23272d" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.62, 0.285]}>
            <circleGeometry args={[0.028, 12]} />
            <meshBasicMaterial color="#53ff9e" toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.5, 0.285]}>
            <boxGeometry args={[0.14, 0.02, 0.01]} />
            <meshBasicMaterial color="#53b6ff" toneMapped={false} />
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
              <meshStandardMaterial color={['#7c4a2d', '#2b6cb0', '#4c7a45'][i]} roughness={0.8} />
            </mesh>
          ))}
        </group>
        <mesh position={[0.25, 0.83, -0.05]} castShadow>
          <cylinderGeometry args={[0.045, 0.04, 0.11, 12]} />
          <meshStandardMaterial color="#c8552e" roughness={0.5} />
        </mesh>
        {/* kursi ergonomis */}
        <ErgonomicChair position={[0, 0, 0.78]} color={data.chairColor} headrest={data.id % 2 === 0} />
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
      <mesh position={[0, 0.85, 0]} castShadow>
        <boxGeometry args={[0.9, 1.7, 0.5]} />
        <meshStandardMaterial color="#7d8894" metalness={0.35} roughness={0.45} />
      </mesh>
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
      <mesh position={[0, 0.35, 0]} castShadow>
        <boxGeometry args={[0.8, 0.7, 0.55]} />
        <meshStandardMaterial color="#5c4a36" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.82, 0]} castShadow>
        <boxGeometry args={[0.62, 0.22, 0.48]} />
        <meshStandardMaterial color="#31363d" roughness={0.4} />
      </mesh>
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
  const c = '#7a4a3a'
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.32, 0]} castShadow>
        <boxGeometry args={[1.9, 0.42, 0.8]} />
        <meshStandardMaterial color={c} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.72, -0.32]} castShadow>
        <boxGeometry args={[1.9, 0.6, 0.22]} />
        <meshStandardMaterial color={c} roughness={0.95} />
      </mesh>
      {[-0.82, 0.82].map((x) => (
        <mesh key={x} position={[x, 0.58, 0]} castShadow>
          <boxGeometry args={[0.24, 0.55, 0.8]} />
          <meshStandardMaterial color="#6d4232" roughness={0.95} />
        </mesh>
      ))}
      {[-0.42, 0.42].map((x) => (
        <mesh key={x} position={[x, 0.56, 0.02]} castShadow>
          <boxGeometry args={[0.72, 0.14, 0.62]} />
          <meshStandardMaterial color="#8a5741" roughness={0.95} />
        </mesh>
      ))}
    </group>
  )
}

/** Rak buku besar */
export function Bookshelf({ position, rotationY = 0 }) {
  const bookColors = ['#a4552f', '#2b6cb0', '#4c7a45', '#b83280', '#d69e2e', '#5b4a8a', '#2c7a7b', '#8a3b2e']
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.05, 0]} castShadow>
        <boxGeometry args={[1.7, 2.1, 0.36]} />
        <meshStandardMaterial color="#6e5136" roughness={0.7} />
      </mesh>
      {[0.45, 1.0, 1.55].map((y, r) => (
        <group key={y}>
          <mesh position={[0, y - 0.16, 0.05]}>
            <boxGeometry args={[1.56, 0.04, 0.3]} />
            <meshStandardMaterial color="#543e27" roughness={0.7} />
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
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[0.36, 1, 0.36]} />
        <meshStandardMaterial color="#dfe3e6" roughness={0.4} />
      </mesh>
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
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.3, 0.9, 0.55]} />
        <meshStandardMaterial color="#5c4a36" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.92, 0]} castShadow>
        <boxGeometry args={[1.36, 0.05, 0.6]} />
        <meshStandardMaterial color="#8a6844" roughness={0.55} />
      </mesh>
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

/** Lampu gantung */
export function HangingLamp({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 1.1, 6]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[0, 0, 0]} castShadow>
        <coneGeometry args={[0.3, 0.28, 20, 1, true]} />
        <meshStandardMaterial color="#2f353c" roughness={0.4} metalness={0.3} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.1, 0]}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <meshBasicMaterial color="#ffd9a0" toneMapped={false} />
      </mesh>
    </group>
  )
}
