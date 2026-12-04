import { useMemo } from 'react'
import { ContactShadows, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { woodTexture, whiteboardTexture, posterTexture, logoTexture, plateTexture, corkTexture } from '../textures.js'
import { Workstation, Plant, FilingCabinet, PrinterStation, Sofa, HangingLamp, Bookshelf, WaterDispenser, CoffeeStation, WallTV, LuxuryArmchair, GlassCoffeeTable, GoldFloorLamp, GamingChair } from './Furniture.jsx'
import { DeskAgent, WalkingAgent, StandingAgent } from './Agents.jsx'
import { WORKSTATIONS, WALKERS, STANDERS } from '../data.js'

const WALL = '#e7ddc8'

function BackWallWithWindows() {
  const pillars = [-11.25, -7.95, -4.75, -1.55, 1.55, 4.75, 7.95, 11.25]
  return (
    <group>
      {/* band handap + luhur */}
      <mesh position={[0, 0.4, -8]} receiveShadow castShadow>
        <boxGeometry args={[23, 0.8, 0.25]} />
        <meshStandardMaterial color={WALL} roughness={0.95} />
      </mesh>
      <mesh position={[0, 3.65, -8]} receiveShadow castShadow>
        <boxGeometry args={[23, 1.1, 0.25]} />
        <meshStandardMaterial color={WALL} roughness={0.95} />
      </mesh>
      {pillars.map((x) => (
        <mesh key={x} position={[x, 1.95, -8]} castShadow>
          <boxGeometry args={[0.5, 2.3, 0.25]} />
          <meshStandardMaterial color={WALL} roughness={0.95} />
        </mesh>
      ))}
      {/* kaca jandela poek (di luar latar studio poek) */}
      {[-9.55, -6.35, -3.15, 0, 3.15, 6.35, 9.55].map((x) => (
        <mesh key={x} position={[x, 1.95, -8]}>
          <planeGeometry args={[2.6, 2.3]} />
          <meshStandardMaterial color="#33507a" transparent opacity={0.5} roughness={0.08} metalness={0.2} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  )
}

function LeftWallDecor() {
  const wb = useMemo(() => whiteboardTexture(), [])
  const poster = useMemo(() => posterTexture(), [])
  return (
    <group>
      <mesh position={[-11.5, 2.1, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.25, 4.2, 16]} />
        <meshStandardMaterial color="#ddd2ba" roughness={0.95} />
      </mesh>
      {/* papan tulis */}
      <group position={[-11.35, 2.15, -4.3]} rotation={[0, Math.PI / 2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[2.2, 1.3, 0.06]} />
          <meshStandardMaterial color="#8a8f96" metalness={0.4} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[2.06, 1.16]} />
          <meshBasicMaterial map={wb} toneMapped={false} />
        </mesh>
      </group>
      {/* poster */}
      <group position={[-11.35, 2.2, 1.8]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[0.95, 1.26]} />
          <meshBasicMaterial map={poster} toneMapped={false} />
        </mesh>
      </group>
      {/* jam dinding */}
      <group position={[-11.35, 3.1, 0.2]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <circleGeometry args={[0.42, 28]} />
          <meshStandardMaterial color="#f7f4ec" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.005]}>
          <ringGeometry args={[0.38, 0.43, 28]} />
          <meshBasicMaterial color="#33383e" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.09, 0.01]} rotation={[0, 0, -0.7]}>
          <boxGeometry args={[0.035, 0.24, 0.01]} />
          <meshBasicMaterial color="#22252a" />
        </mesh>
        <mesh position={[0.07, -0.02, 0.01]} rotation={[0, 0, 1.9]}>
          <boxGeometry args={[0.028, 0.32, 0.01]} />
          <meshBasicMaterial color="#a33b20" />
        </mesh>
      </group>
    </group>
  )
}

/** Korsi rapat basajan: dudukan + sandaran hideung */
function MeetingChair({ position, rotationY = 0 }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.46, 0]} castShadow>
        <boxGeometry args={[0.46, 0.05, 0.44]} />
        <meshStandardMaterial color="#26262b" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.76, -0.21]} castShadow>
        <boxGeometry args={[0.46, 0.55, 0.05]} />
        <meshStandardMaterial color="#26262b" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.44, 8]} />
        <meshStandardMaterial color="#3c3833" metalness={0.5} roughness={0.4} />
      </mesh>
    </group>
  )
}

/** Meja rapat panjang koneng di jero rohangan kaca */
function MeetingCorner() {
  return (
    <group position={[-8.6, 0, 5.6]}>
      <RoundedBox args={[2.7, 0.07, 1.25]} radius={0.02} smoothness={4} position={[0, 0.73, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#dcbd8f" roughness={0.5} />
      </RoundedBox>
      {[-1.15, 1.15].map((x) => (
        <mesh key={x} position={[x, 0.35, 0]} castShadow>
          <boxGeometry args={[0.08, 0.7, 1.0]} />
          <meshStandardMaterial color="#17181c" roughness={0.5} />
        </mesh>
      ))}
      {/* laptop di meja rapat */}
      <group position={[0.3, 0.77, 0.2]} rotation={[0, -0.5, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.36, 0.02, 0.25]} />
          <meshStandardMaterial color="#22262b" />
        </mesh>
        <mesh position={[0, 0.11, -0.12]} rotation={[-0.35, 0, 0]} castShadow>
          <boxGeometry args={[0.36, 0.24, 0.015]} />
          <meshStandardMaterial color="#3d4756" emissive="#274b73" emissiveIntensity={0.7} />
        </mesh>
      </group>
      {[-0.85, 0, 0.85].map((x) => (
        <MeetingChair key={`n-${x}`} position={[x, 0, -0.95]} />
      ))}
      {[-0.85, 0, 0.85].map((x) => (
        <MeetingChair key={`s-${x}`} position={[x, 0, 0.95]} rotationY={Math.PI} />
      ))}
    </group>
  )
}

/**
 * Rohang rapat kaca: panel kaca + rangka hideung di juru hareup-kenca.
 * Tapak: x -9.85..-4.9, z 2.35..6.85 (kulon = tembok rohangan sorangan).
 * Aya lolongkrang panto di sisi wetan (z 4.25..5.35) kalawan tihang koneng.
 */
function GlassRoom() {
  const H = 2.7
  const FRAME = '#17181c'
  const YELLOW = '#f2b41f'
  const glass = (args, pos) => (
    <mesh position={pos}>
      <boxGeometry args={args} />
      <meshStandardMaterial color="#bcd8e2" transparent opacity={0.16} roughness={0.06} metalness={0.1} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  )
  const post = (x, z, color = FRAME) => (
    <mesh key={`${x}-${z}-${color}`} position={[x, H / 2, z]} castShadow>
      <boxGeometry args={[0.07, H, 0.07]} />
      <meshStandardMaterial color={color} roughness={0.4} metalness={0.3} />
    </mesh>
  )
  const railX = (z) => (
    <mesh key={`rx-${z}`} position={[-8.625, H + 0.02, z]} castShadow>
      <boxGeometry args={[5.52, 0.09, 0.08]} />
      <meshStandardMaterial color={FRAME} roughness={0.4} metalness={0.3} />
    </mesh>
  )
  return (
    <group>
      {/* kaca kaler (z=2.35) + kidul (z=6.85) */}
      {glass([5.45, H, 0.03], [-8.625, H / 2, 3.35])}
      {glass([5.45, H, 0.03], [-8.625, H / 2, 7.85])}
      {railX(3.35)}
      {railX(7.85)}
      {/* kaca wetan (x=-4.9): dua ruas + lolongkrang panto */}
      {glass([0.03, H, 2.25], [-5.9, H / 2, 4.475])}
      {glass([0.03, H, 1.15], [-5.9, H / 2, 7.275])}
      <mesh position={[-5.9, H + 0.02, 5.6]} castShadow>
        <boxGeometry args={[0.08, 0.09, 4.57]} />
        <meshStandardMaterial color={FRAME} roughness={0.4} metalness={0.3} />
      </mesh>
      {/* rel handap */}
      <mesh position={[-8.625, 0.03, 3.35]}>
        <boxGeometry args={[5.52, 0.06, 0.06]} />
        <meshStandardMaterial color={FRAME} roughness={0.4} />
      </mesh>
      <mesh position={[-8.625, 0.03, 7.85]}>
        <boxGeometry args={[5.52, 0.06, 0.06]} />
        <meshStandardMaterial color={FRAME} roughness={0.4} />
      </mesh>
      <mesh position={[-5.9, 0.03, 4.475]}>
        <boxGeometry args={[0.06, 0.06, 2.25]} />
        <meshStandardMaterial color={FRAME} roughness={0.4} />
      </mesh>
      <mesh position={[-5.9, 0.03, 7.275]}>
        <boxGeometry args={[0.06, 0.06, 1.15]} />
        <meshStandardMaterial color={FRAME} roughness={0.4} />
      </mesh>
      {/* tihang-tihang juru jeung tengah */}
      {post(-11.35, 3.35)}
      {post(-11.35, 7.85)}
      {post(-8.625, 3.35)}
      {post(-8.625, 7.85)}
      {post(-5.9, 3.35)}
      {post(-5.9, 7.85)}
      {/* tihang panto koneng */}
      {post(-5.9, 5.6)}
      {post(-5.9, 6.7)}
    </group>
  )
}


/** Pemandangan peuting di luar jandela tukang: taneuh, tangkal pinus, bulan */
function NightOutside() {
  const pines = [
    [-12.5, -11, 4.6], [-9.5, -13, 5.6], [-6.8, -10.5, 3.8], [-4.2, -12.5, 5.0],
    [-1.5, -10, 3.4], [1.2, -13.5, 5.8], [3.8, -10.8, 4.2], [6.5, -12.8, 5.2],
    [9.2, -10.4, 3.9], [12.3, -12.2, 5.0], [-11, -15, 6.4], [0.5, -16, 6.8], [8, -15.5, 6.2],
  ]
  return (
    <group>
      {/* taneuh peuting di luar rohangan */}
      <mesh position={[0, -0.05, -21]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[90, 25]} />
        <meshStandardMaterial color="#13202c" roughness={1} />
      </mesh>
      {pines.map(([x, z, h], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, h * 0.16, 0]}>
            <cylinderGeometry args={[0.09, 0.14, h * 0.32, 6]} />
            <meshStandardMaterial color="#2a2019" roughness={1} />
          </mesh>
          {[0.4, 0.6, 0.8].map((f, j) => (
            <mesh key={j} position={[0, h * f, 0]}>
              <coneGeometry args={[h * (0.3 - j * 0.065), h * 0.36, 8]} />
              <meshStandardMaterial color={j === 1 ? '#24402f' : '#1d3527'} roughness={1} />
            </mesh>
          ))}
        </group>
      ))}
      {/* bulan + halo na */}
      <mesh position={[-6.5, 5.6, -22.1]}>
        <circleGeometry args={[1.5, 32]} />
        <meshBasicMaterial color="#f6ecd2" transparent opacity={0.13} />
      </mesh>
      <mesh position={[-6.5, 5.6, -22]}>
        <circleGeometry args={[0.85, 32]} />
        <meshBasicMaterial color="#f6ecd2" />
      </mesh>
    </group>
  )
}


/**
 * Rohangan direktur kaca: tapak x -9.85..-4.9, z -6.85..-1.5.
 * Panto di témbok wetan (x=-4.9) lolongkrang z -3.6..-2.6, tihang kuningan.
 */
function GlassOffice() {
  const H = 2.7
  const FRAME = '#17181c'
  const BRASS = '#c9a227'
  const glass = (args, pos) => (
    <mesh position={pos}>
      <boxGeometry args={args} />
      <meshStandardMaterial color="#bcd8e2" transparent opacity={0.16} roughness={0.06} metalness={0.1} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  )
  const post = (x, z, color = FRAME) => (
    <mesh key={`${x}-${z}-${color}`} position={[x, H / 2, z]} castShadow>
      <boxGeometry args={[0.07, H, 0.07]} />
      <meshStandardMaterial color={color} roughness={0.4} metalness={0.3} />
    </mesh>
  )
  return (
    <group>
      {/* kaca kidul (z=-1.5) */}
      {glass([5.45, H, 0.03], [-8.625, H / 2, -2.2])}
      <mesh position={[-8.625, H + 0.02, -2.2]} castShadow>
        <boxGeometry args={[5.52, 0.09, 0.08]} />
        <meshStandardMaterial color={FRAME} roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[-8.625, 0.03, -2.2]}>
        <boxGeometry args={[5.52, 0.06, 0.06]} />
        <meshStandardMaterial color={FRAME} roughness={0.4} />
      </mesh>
      {/* kaca wetan (x=-4.9): dua ruas + lolongkrang panto */}
      {glass([0.03, H, 3.25], [-5.9, H / 2, -6.225])}
      {glass([0.03, H, 1.3], [-5.9, H / 2, -2.85])}
      <mesh position={[-5.9, H + 0.02, -5.025]} castShadow>
        <boxGeometry args={[0.08, 0.09, 5.72]} />
        <meshStandardMaterial color={FRAME} roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[-5.9, 0.03, -6.225]}>
        <boxGeometry args={[0.06, 0.06, 3.25]} />
        <meshStandardMaterial color={FRAME} roughness={0.4} />
      </mesh>
      <mesh position={[-5.9, 0.03, -2.85]}>
        <boxGeometry args={[0.06, 0.06, 1.3]} />
        <meshStandardMaterial color={FRAME} roughness={0.4} />
      </mesh>
      {post(-11.35, -2.2)}
      {post(-8.625, -2.2)}
      {post(-5.9, -2.2)}
      {post(-5.9, -7.85)}
      {post(-5.9, -4.6, BRASS)}
      {post(-5.9, -3.5, BRASS)}
    </group>
  )
}

/** Eusi rohangan direktur: meja eksekutif, korsi tamu, sofa, lomari buku */
function DirectorRoom() {
  return (
    <group>
      <group position={[-8.6, 0, -5.3]}>
        <RoundedBox args={[1.9, 0.06, 0.85]} radius={0.02} smoothness={4} position={[0, 0.74, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#6b4a2f" roughness={0.45} />
        </RoundedBox>
        {[-0.9, 0.9].map((x) => (
          <mesh key={x} position={[x, 0.37, 0]} castShadow>
            <boxGeometry args={[0.07, 0.72, 0.8]} />
            <meshStandardMaterial color="#54382a" roughness={0.6} />
          </mesh>
        ))}
        <group position={[0.25, 0.77, 0.1]} rotation={[0, 0.4, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.36, 0.02, 0.25]} />
            <meshStandardMaterial color="#22262b" />
          </mesh>
          <mesh position={[0, 0.11, -0.12]} rotation={[-0.35, 0, 0]} castShadow>
            <boxGeometry args={[0.36, 0.24, 0.015]} />
            <meshStandardMaterial color="#3d4756" emissive="#274b73" emissiveIntensity={0.7} />
          </mesh>
        </group>
        <mesh position={[-0.55, 0.79, 0.15]} rotation={[0, 0.2, 0]} castShadow>
          <boxGeometry args={[0.24, 0.03, 0.3]} />
          <meshStandardMaterial color="#7c4034" roughness={0.7} />
        </mesh>
      </group>
      <GamingChair position={[-8.6, 0, -6.2]} rotationY={Math.PI} accent="#3a3f47" />
      <MeetingChair position={[-9.15, 0, -4.35]} rotationY={Math.PI} />
      <MeetingChair position={[-8.05, 0, -4.35]} rotationY={Math.PI} />
      <Sofa position={[-10.6, 0, -3.2]} rotationY={Math.PI / 2} />
      <GoldFloorLamp position={[-9.85, 0, -7.35]} />
      <Bookshelf position={[-10.95, 0, -6.3]} rotationY={Math.PI / 2} />
    </group>
  )
}

/** Lomari loker karyawan di témbok katuhu */
function Lockers() {
  return (
    <group position={[11.2, 0, -3.5]}>
      <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.45, 1.9, 6.4]} />
        <meshStandardMaterial color="#57534c" roughness={0.5} metalness={0.35} />
      </mesh>
      {[-2.66, -1.78, -0.9, -0.02, 0.86, 1.74, 2.62].map((z) => (
        <group key={z} position={[-0.235, 0, z]}>
          <mesh castShadow>
            <boxGeometry args={[0.03, 1.78, 0.8]} />
            <meshStandardMaterial color="#4e4a44" roughness={0.45} metalness={0.35} />
          </mesh>
          <mesh position={[-0.03, 0.1, 0.28]}>
            <boxGeometry args={[0.02, 0.16, 0.03]} />
            <meshStandardMaterial color="#2e3440" roughness={0.4} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[0.012, 0.3, 0.5]} />
            <meshStandardMaterial color="#403c36" roughness={0.5} metalness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Pantry: konter dapur, kulkas, meja luhur + bangku */
function Pantry() {
  return (
    <group>
      <group position={[8.6, 0, 7.6]}>
        <RoundedBox args={[3.6, 0.92, 0.7]} radius={0.03} smoothness={4} position={[0, 0.46, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#e8e1d2" roughness={0.8} />
        </RoundedBox>
        <RoundedBox args={[3.75, 0.05, 0.85]} radius={0.02} smoothness={4} position={[0, 0.95, 0]} castShadow>
          <meshStandardMaterial color="#c9a26d" roughness={0.5} />
        </RoundedBox>
        {/* mesin kopi mini + teko + mangkok buah di konter */}
        <group position={[-1.25, 0.98, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.46, 0.36]} />
            <meshStandardMaterial color="#2b2f36" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.1, 0.19]}>
            <boxGeometry args={[0.3, 0.18, 0.01]} />
            <meshBasicMaterial color="#86aec9" toneMapped={false} />
          </mesh>
        </group>
        <mesh position={[-0.5, 1.08, 0.05]} castShadow>
          <cylinderGeometry args={[0.07, 0.09, 0.2, 12]} />
          <meshStandardMaterial color="#a8a299" metalness={0.6} roughness={0.3} />
        </mesh>
        <group position={[0.6, 0.98, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.19, 0.1, 0.07, 14]} />
            <meshStandardMaterial color="#8a5a34" roughness={0.7} />
          </mesh>
          {[[0, 0.1, 0], [0.11, 0.09, 0.05], [-0.1, 0.09, -0.04]].map(([x, y, z], i) => (
            <mesh key={i} position={[x, y, z]} castShadow>
              <sphereGeometry args={[0.055, 10, 8]} />
              <meshStandardMaterial color={i === 1 ? '#cf8a3e' : '#a34a34'} roughness={0.6} />
            </mesh>
          ))}
        </group>
        <mesh position={[1.35, 1.03, 0]} castShadow>
          <boxGeometry args={[0.3, 0.1, 0.24]} />
          <meshStandardMaterial color="#f5f2ea" roughness={0.9} />
        </mesh>
      </group>
      {/* kulkas di juru katuhu hareup */}
      <group position={[11.0, 0, 5.75]} rotation={[0, -Math.PI / 2, 0]}>
        <RoundedBox args={[0.85, 1.9, 0.7]} radius={0.03} smoothness={4} position={[0, 0.95, 0]} castShadow>
          <meshStandardMaterial color="#a8a299" metalness={0.3} roughness={0.5} />
        </RoundedBox>
        <mesh position={[0.36, 1.25, 0.36]}>
          <boxGeometry args={[0.03, 0.5, 0.04]} />
          <meshStandardMaterial color="#6e6a63" metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
      {/* meja luhur + 3 bangku */}
      <group position={[8.6, 0, 5.9]}>
        <mesh position={[0, 1.04, 0]} castShadow>
          <cylinderGeometry args={[0.58, 0.58, 0.045, 22]} />
          <meshStandardMaterial color="#c9a26d" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.52, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 1.0, 10]} />
          <meshStandardMaterial color="#3c4148" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.025, 0]}>
          <cylinderGeometry args={[0.3, 0.32, 0.05, 18]} />
          <meshStandardMaterial color="#3c4148" metalness={0.5} roughness={0.4} />
        </mesh>
        {[0.5, 2.6, 4.7].map((a) => (
          <group key={a} position={[Math.cos(a) * 0.88, 0, Math.sin(a) * 0.88]}>
            <mesh position={[0, 0.68, 0]} castShadow>
              <cylinderGeometry args={[0.19, 0.19, 0.05, 14]} />
              <meshStandardMaterial color="#54382a" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.34, 0]}>
              <cylinderGeometry args={[0.03, 0.03, 0.66, 8]} />
              <meshStandardMaterial color="#3c4148" metalness={0.5} roughness={0.4} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

/** Kotak pepelakan pamisah antar baris meja */
function Planter({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.21, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.7, 0.42, 0.4]} />
        <meshStandardMaterial color="#8d8578" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.62, 0.2, 0.33]} />
        <meshStandardMaterial color="#5d7a52" roughness={1} />
      </mesh>
      {[-0.58, 0, 0.58].map((x) => (
        <mesh key={x} position={[x, 0.67, 0]} castShadow>
          <sphereGeometry args={[0.16, 10, 8]} />
          <meshStandardMaterial color="#6b8a5e" roughness={1} />
        </mesh>
      ))}
    </group>
  )
}



/** Pojok gym: karpet karét, treadmill, sepeda statis, rak dumbel, matras yoga */
function GymZone() {
  return (
    <group>
      <mesh position={[9.3, 0.006, 3.3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.2, 3.6]} />
        <meshStandardMaterial color="#43454a" roughness={1} />
      </mesh>
      {/* treadmill */}
      <group position={[10.75, 0, 2.3]}>
        <mesh position={[0, 0.1, 0]} castShadow>
          <boxGeometry args={[0.66, 0.16, 1.7]} />
          <meshStandardMaterial color="#2e3138" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.19, 0.1]} receiveShadow>
          <boxGeometry args={[0.5, 0.02, 1.35]} />
          <meshStandardMaterial color="#17191d" roughness={0.9} />
        </mesh>
        {[-0.3, 0.3].map((x) => (
          <mesh key={x} position={[x, 0.6, -0.78]} castShadow>
            <boxGeometry args={[0.05, 0.95, 0.05]} />
            <meshStandardMaterial color="#3c4148" metalness={0.5} roughness={0.4} />
          </mesh>
        ))}
        <group position={[0, 1.12, -0.8]} rotation={[-0.3, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.66, 0.34, 0.06]} />
            <meshStandardMaterial color="#22262b" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.02, -0.035]}>
            <planeGeometry args={[0.4, 0.2]} />
            <meshBasicMaterial color="#7fb2d9" toneMapped={false} />
          </mesh>
        </group>
      </group>
      {/* sepeda statis */}
      <group position={[10.85, 0, 4.3]} rotation={[0, -0.5, 0]}>
        <mesh position={[0, 0.3, 0.35]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.3, 0.06, 20]} />
          <meshStandardMaterial color="#2e3138" roughness={0.5} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.45, -0.1]} castShadow>
          <boxGeometry args={[0.08, 0.5, 0.08]} />
          <meshStandardMaterial color="#3c4148" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.78, -0.32]} castShadow>
          <boxGeometry args={[0.3, 0.06, 0.22]} />
          <meshStandardMaterial color="#17191d" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.62, 0.28]} rotation={[0.5, 0, 0]} castShadow>
          <boxGeometry args={[0.06, 0.55, 0.06]} />
          <meshStandardMaterial color="#3c4148" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.95, 0.38]} castShadow>
          <boxGeometry args={[0.44, 0.05, 0.05]} />
          <meshStandardMaterial color="#17191d" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.03, 0]} castShadow>
          <boxGeometry args={[0.5, 0.05, 0.9]} />
          <meshStandardMaterial color="#22262b" roughness={0.6} />
        </mesh>
      </group>
      {/* rak dumbel */}
      <group position={[7.7, 0, 1.95]}>
        <mesh position={[0, 0.25, 0]} castShadow>
          <boxGeometry args={[0.4, 0.5, 1.15]} />
          <meshStandardMaterial color="#2e3138" roughness={0.6} />
        </mesh>
        {[[-0.38, '#7c4034'], [0, '#3d6390'], [0.38, '#57534c']].map(([z, c]) => (
          <group key={z} position={[0, 0.58, z]}>
            {[-0.14, 0.14].map((x) => (
              <mesh key={x} position={[x, 0, 0]} castShadow>
                <boxGeometry args={[0.13, 0.13, 0.13]} />
                <meshStandardMaterial color={c} roughness={0.5} metalness={0.3} />
              </mesh>
            ))}
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.02, 0.02, 0.3, 8]} />
              <meshStandardMaterial color="#17191d" metalness={0.6} roughness={0.35} />
            </mesh>
          </group>
        ))}
      </group>
      {/* matras yoga + bola gym + matras gulung */}
      <mesh position={[8.3, 0.012, 3.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[0.75, 2.3]} />
        <meshStandardMaterial color="#7a5c8f" roughness={1} />
      </mesh>
      <mesh position={[9.2, 0.33, 4.6]} castShadow>
        <sphereGeometry args={[0.33, 18, 14]} />
        <meshStandardMaterial color="#b0512f" roughness={0.55} />
      </mesh>
      {[0, 0.22].map((dx, i) => (
        <mesh key={i} position={[7.55 + dx, 0.55, 4.85]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 1.1, 12]} />
          <meshStandardMaterial color={i ? '#3d6390' : '#5d7a52'} roughness={0.9} />
        </mesh>
      ))}
    </group>
  )
}

/** Kredenza arsip di rohangan direktur: map nangtung + tanaman */
function Credenza() {
  return (
    <group position={[-7.4, 0, -7.5]}>
      <RoundedBox args={[2.3, 0.78, 0.46]} radius={0.02} smoothness={4} position={[0, 0.39, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#6e5a44" roughness={0.7} />
      </RoundedBox>
      {[-0.7, 0, 0.7].map((x) => (
        <mesh key={x} position={[x, 0.42, 0.24]}>
          <boxGeometry args={[0.5, 0.6, 0.01]} />
          <meshStandardMaterial color="#5d4b38" roughness={0.7} />
        </mesh>
      ))}
      {[-0.85, -0.62, -0.4].map((x, i) => (
        <mesh key={x} position={[x, 0.95, 0]} rotation={[0, 0, i === 1 ? 0.06 : -0.03]} castShadow>
          <boxGeometry args={[0.07, 0.34, 0.26]} />
          <meshStandardMaterial color={['#7c4034', '#3d6390', '#5d7a52'][i]} roughness={0.8} />
        </mesh>
      ))}
      <Plant position={[0.75, 0.78, 0]} scale={0.5} />
    </group>
  )
}

/** Papan pengumuman nangtung (bisa dipindah) deukeut loker */
function StandingBoard({ cork }) {
  return (
    <group position={[8.6, 0, -3.3]} rotation={[0, -0.45, 0]}>
      <mesh position={[0, 1.32, 0]} castShadow>
        <boxGeometry args={[1.5, 1.18, 0.05]} />
        <meshStandardMaterial color="#54382a" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.32, 0.032]}>
        <planeGeometry args={[1.38, 1.06]} />
        <meshBasicMaterial map={cork} toneMapped={false} />
      </mesh>
      {[-0.6, 0.6].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.36, 0]} castShadow>
            <boxGeometry args={[0.05, 0.72, 0.05]} />
            <meshStandardMaterial color="#3c4148" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.02, 0]} castShadow>
            <boxGeometry args={[0.3, 0.04, 0.2]} />
            <meshStandardMaterial color="#3c4148" metalness={0.5} roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Bangku panjang hareupeun loker */
function LockerBench() {
  return (
    <group position={[10.7, 0, 1.5]}>
      <mesh position={[0, 0.44, 0]} castShadow>
        <boxGeometry args={[0.42, 0.05, 1.7]} />
        <meshStandardMaterial color="#6e5a44" roughness={0.7} />
      </mesh>
      {[-0.7, 0.7].map((z) => (
        <mesh key={z} position={[0, 0.21, z]} castShadow>
          <boxGeometry args={[0.36, 0.42, 0.06]} />
          <meshStandardMaterial color="#3c4148" metalness={0.4} roughness={0.5} />
        </mesh>
      ))}
    </group>
  )
}

/** Tempat sampah kantor leutik */
function Bin({ position }) {
  return (
    <mesh position={[position[0], 0.19, position[2]]} castShadow>
      <cylinderGeometry args={[0.14, 0.11, 0.38, 12]} />
      <meshStandardMaterial color="#4c4741" roughness={0.6} metalness={0.2} />
    </mesh>
  )
}

/** Meja resepsi di hareup rohangan + pelat RESEPSI */
function Reception({ plate }) {
  return (
    <group position={[0.2, 0, 7.5]}>
      <RoundedBox args={[2.3, 1.02, 0.62]} radius={0.03} smoothness={4} position={[0, 0.51, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#ece5d5" roughness={0.8} />
      </RoundedBox>
      <RoundedBox args={[2.45, 0.05, 0.75]} radius={0.02} smoothness={4} position={[0, 1.05, 0]} castShadow>
        <meshStandardMaterial color="#c9a26d" roughness={0.5} />
      </RoundedBox>
      <mesh position={[0, 0.6, 0.325]}>
        <planeGeometry args={[0.95, 0.24]} />
        <meshBasicMaterial map={plate} toneMapped={false} />
      </mesh>
      <Plant position={[-0.88, 1.08, 0]} scale={0.42} />
      <mesh position={[0.75, 1.1, 0.05]} rotation={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[0.3, 0.04, 0.22]} />
        <meshStandardMaterial color="#f5f2ea" roughness={0.9} />
      </mesh>
      <mesh position={[0.78, 1.135, 0.03]} rotation={[0, -0.2, 0]} castShadow>
        <boxGeometry args={[0.26, 0.035, 0.19]} />
        <meshStandardMaterial color="#b8452e" roughness={0.8} />
      </mesh>
    </group>
  )
}

export default function OfficeScene({ lite = false, playing, hoveredId, selectedId, agentStates = {}, onHover, onSelect }) {
  const wood = useMemo(() => woodTexture(false), [])
  const logo = useMemo(() => logoTexture(), [])
  const plateRapat = useMemo(() => plateTexture('RUANG RAPAT'), [])
  const plateResepsi = useMemo(() => plateTexture('RESEPSI'), [])
  const plateDirektur = useMemo(() => plateTexture('RUANG DIREKTUR'), [])
  const cork = useMemo(() => corkTexture(), [])
  return (
    <>
      <color attach="background" args={['#18293f']} />
      <fog attach="fog" args={['#18293f', 34, 88]} />

      {/* cahaya studio terang ala render diorama */}
      <hemisphereLight args={['#fff4e0', '#8a6f4d', 0.95]} />
      <ambientLight intensity={0.45} />
      <directionalLight
        position={[7, 12, 6]}
        intensity={1.7}
        color="#ffe3c0"
        castShadow
        shadow-mapSize={lite ? [1024, 1024] : [2048, 2048]}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={13}
        shadow-camera-bottom={-13}
        shadow-camera-far={32}
        shadow-bias={-0.0004}
      />
      <pointLight position={[-4, 3.1, -2]} intensity={18} distance={13} color="#ffd9a0" />
      <pointLight position={[5, 3.1, 2]} intensity={16} distance={13} color="#ffe4bb" />
      <pointLight position={[0, 3.0, 4.6]} intensity={10} distance={11} color="#ffdcb0" />

      {/* taneuh studio poek di handapeun diorama */}
      <mesh position={[0, -0.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[300, 300]} />
        <meshStandardMaterial color="#0d1826" roughness={1} />
      </mesh>
      {/* pondasi/alas model diorama */}
      <mesh position={[0, -0.102, 0]}>
        <boxGeometry args={[23.4, 0.18, 16.4]} />
        <meshStandardMaterial color="#222b36" roughness={0.9} />
      </mesh>
      {/* lantai poek + karpet abu */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[23, 16]} />
        <meshStandardMaterial map={wood} roughness={0.75} />
      </mesh>
      {/* karpet ubin kantor di zona meja gawé */}
      <mesh position={[1.0, 0.004, -2.7]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[13.4, 8.8]} />
        <meshStandardMaterial color="#756e60" roughness={1} />
      </mesh>

      <NightOutside />
      <BackWallWithWindows />
      {/* logo pausahaan di band luhur témbok tukang */}
      <mesh position={[0, 3.65, -7.86]}>
        <planeGeometry args={[5.8, 1.0]} />
        <meshBasicMaterial map={logo} transparent toneMapped={false} />
      </mesh>
      {/* pelat RUANG RAPAT di luhur panto kaca */}
      <mesh position={[-5.86, 2.42, 6.15]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.15, 0.29]} />
        <meshBasicMaterial map={plateRapat} toneMapped={false} />
      </mesh>
      {/* pelat RUANG DIREKTUR di luhur pantona */}
      <mesh position={[-5.86, 2.42, -4.05]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.5, 0.29]} />
        <meshBasicMaterial map={plateDirektur} toneMapped={false} />
      </mesh>
      <LeftWallDecor />

      {/* balok langit-langit + lampu gantung */}
      {[-5.5, 0, 5.5].map((z) => (
        <mesh key={z} position={[0, 4.25, z]} castShadow>
          <boxGeometry args={[23, 0.18, 0.3]} />
          <meshStandardMaterial color="#d9cfb6" roughness={0.7} />
        </mesh>
      ))}
      {[-3.6, 0.6, 4.8].map((x) =>
        [-4.6, -0.9].map((z) => <HangingLamp key={`${x}-${z}`} position={[x, 3.15, z]} />),
      )}
      <HangingLamp position={[-8.6, 3.15, -5.2]} />
      <HangingLamp position={[8.6, 3.15, 5.9]} />

      {/* stasiun kerja + agen duduk */}
      {WORKSTATIONS.map((w, i) => (
        <Workstation
          key={w.id}
          data={w}
          position={w.position}
          variant={i % 2 ? 'dash' : 'code'}
          hovered={hoveredId === w.id}
          selected={selectedId === w.id}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}

      {/* agen meja: diuk mun aya tugas, leuleumpangan mun sayaga */}
      {WORKSTATIONS.map((w, i) => (
        w.hasAgent && (
          <DeskAgent
            key={`agen-${w.id}`}
            data={w}
            index={i}
            playing={playing}
            working={agentStates[w.id] === 'working'}
            done={agentStates[w.id] === 'done'}
            onHover={onHover}
            onSelect={onSelect}
          />
        )
      ))}

      {/* agen berjalan */}
      {WALKERS.map((w) => (
        <WalkingAgent
          key={w.id}
          data={w}
          playing={playing}
          hovered={hoveredId === w.id}
          selected={selectedId === w.id}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}

      {/* orang berdiri: presentasi, mengobrol, minum kopi */}
      {STANDERS.map((s) => (
        <StandingAgent
          key={s.id}
          data={s}
          playing={playing}
          hovered={hoveredId === s.id}
          selected={selectedId === s.id}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}

      {/* perabot tambahan */}
      {/* rohangan rapat kaca + meja rapat koneng + layar presentasi di jerona */}
      <GlassRoom />
      <MeetingCorner />
      <GlassOffice />
      <DirectorRoom />
      <WallTV position={[-11.34, 2.1, 5.6]} rotationY={Math.PI / 2} />
      {/* area santai disusun rapih: sofa nyanghareup ka dua kursi kulit, meja kaca di tengah */}
      <LuxuryArmchair position={[-4.3, 0, 5.95]} rotationY={0} />
      {/* karpet di area santai */}
      <mesh position={[-4.3, 0.012, 6.7]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.8, 2.5]} />
        <meshStandardMaterial color="#b08968" roughness={1} />
      </mesh>
      <GlassCoffeeTable position={[-4.3, 0, 6.7]} rotationY={0} />
      <LuxuryArmchair position={[-4.3, 0, 7.45]} rotationY={Math.PI} />
      <Reception plate={plateResepsi} />
      <Planter position={[-3.6, 0, -2.75]} />
      <Planter position={[0.6, 0, -2.75]} />
      <Planter position={[4.8, 0, -2.75]} />
      <FilingCabinet position={[5.6, 0, -7.55]} rotationY={0} />
      <FilingCabinet position={[6.6, 0, -7.55]} rotationY={0} />
      <FilingCabinet position={[9.8, 0, -7.55]} rotationY={0} />
      <FilingCabinet position={[10.8, 0, -7.55]} rotationY={0} />
      <PrinterStation position={[-10.9, 0, 0.55]} rotationY={Math.PI / 2} />
      <Lockers />
      <Pantry />
      <Credenza />
      <GymZone />
      <StandingBoard cork={cork} />
      <LockerBench />
      <Bin position={[6.6, 0, 6.7]} />
      <Bin position={[7.3, 0, -0.7]} />
      <Bin position={[1.8, 0, 7.0]} />
      <CoffeeStation position={[6.15, 0, 7.45]} rotationY={Math.PI} />
      <WaterDispenser position={[-10.85, 0, 7.15]} rotationY={0.45} />
      <Plant position={[-6.35, 0, -2.65]} scale={0.85} />
      <Plant position={[8.3, 0, -7.4]} scale={1.15} />
      <Plant position={[-10.95, 0, 2.35]} scale={0.9} />
      <Plant position={[-5.15, 0, 7.35]} scale={0.85} />
      <Plant position={[3.2, 0, -7.45]} scale={0.8} />
      <Plant position={[11.05, 0, 6.9]} scale={0.95} />

      {!lite && <ContactShadows position={[0, 0.02, 0]} scale={24} far={3.2} blur={2.6} opacity={0.28} resolution={512} />}
    </>
  )
}
