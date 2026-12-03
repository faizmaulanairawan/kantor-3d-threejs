import { useMemo } from 'react'
import { ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { woodTexture, whiteboardTexture, posterTexture } from '../textures.js'
import { Workstation, Plant, FilingCabinet, PrinterStation, Sofa, HangingLamp, Bookshelf, WaterDispenser, CoffeeStation, WallTV, BeanBag, Chandelier, Aquarium, TrophyShelf, LuxuryArmchair, GlassCoffeeTable, GoldFloorLamp } from './Furniture.jsx'
import { SeatedAgent, WalkingAgent, StandingAgent } from './Agents.jsx'
import OutsideWorld from './Outside.jsx'
import { WORKSTATIONS, WALKERS, STANDERS } from '../data.js'

const WALL = '#33363b'

function BackWallWithWindows() {
  const pillars = [-9.75, -6.7, -3.35, 0, 3.35, 6.7, 9.75]
  return (
    <group>
      {/* band handap + luhur */}
      <mesh position={[0, 0.4, -7]} receiveShadow castShadow>
        <boxGeometry args={[20, 0.8, 0.25]} />
        <meshStandardMaterial color={WALL} roughness={0.95} />
      </mesh>
      <mesh position={[0, 3.65, -7]} receiveShadow castShadow>
        <boxGeometry args={[20, 1.1, 0.25]} />
        <meshStandardMaterial color={WALL} roughness={0.95} />
      </mesh>
      {pillars.map((x) => (
        <mesh key={x} position={[x, 1.95, -7]} castShadow>
          <boxGeometry args={[0.5, 2.3, 0.25]} />
          <meshStandardMaterial color={WALL} roughness={0.95} />
        </mesh>
      ))}
      {/* kaca jandela */}
      {[-8.2, -5, -1.65, 1.65, 5, 8.2].map((x) => (
        <mesh key={x} position={[x, 1.95, -7]}>
          <planeGeometry args={[2.85, 2.3]} />
          <meshStandardMaterial color="#a9cade" transparent opacity={0.28} roughness={0.08} metalness={0.2} side={THREE.DoubleSide} />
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
      <mesh position={[-10, 2.1, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.25, 4.2, 14]} />
        <meshStandardMaterial color="#2e3138" roughness={0.95} />
      </mesh>
      {/* papan tulis */}
      <group position={[-9.85, 2.1, -3.4]} rotation={[0, Math.PI / 2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[3, 1.9, 0.06]} />
          <meshStandardMaterial color="#8a8f96" metalness={0.4} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[2.85, 1.75]} />
          <meshBasicMaterial map={wb} toneMapped={false} />
        </mesh>
      </group>
      {/* poster */}
      <group position={[-9.85, 2.2, 1.8]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[0.95, 1.26]} />
          <meshBasicMaterial map={poster} toneMapped={false} />
        </mesh>
      </group>
      {/* jam dinding */}
      <group position={[-9.85, 3.1, 4.6]} rotation={[0, Math.PI / 2, 0]}>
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

function MeetingCorner() {
  return (
    <group position={[-6.8, 0, 4.4]}>
      <mesh position={[0, 0.73, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.15, 1.15, 0.06, 28]} />
        <meshStandardMaterial color="#8a6844" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.72, 10]} />
        <meshStandardMaterial color="#3c3833" metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.42, 0.46, 0.05, 20]} />
        <meshStandardMaterial color="#3c3833" />
      </mesh>
      {/* laptop di meja rapat */}
      <group position={[0.3, 0.76, 0.2]} rotation={[0, -0.5, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.36, 0.02, 0.25]} />
          <meshStandardMaterial color="#22262b" />
        </mesh>
        <mesh position={[0, 0.11, -0.12]} rotation={[-0.35, 0, 0]} castShadow>
          <boxGeometry args={[0.36, 0.24, 0.015]} />
          <meshStandardMaterial color="#3d4756" emissive="#274b73" emissiveIntensity={0.7} />
        </mesh>
      </group>
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + 0.4
        return (
          <group key={i} position={[Math.cos(a) * 1.55, 0, Math.sin(a) * 1.55]}>
            <mesh position={[0, 0.46, 0]} castShadow>
              <cylinderGeometry args={[0.26, 0.26, 0.07, 16]} />
              <meshStandardMaterial color="#4a5d75" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.44, 8]} />
              <meshStandardMaterial color="#3c3833" metalness={0.4} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

export default function OfficeScene({ playing, hoveredId, selectedId, agentStates = {}, onHover, onSelect }) {
  const wood = useMemo(() => woodTexture(), [])
  return (
    <>
      <color attach="background" args={['#14161a']} />
      <fog attach="fog" args={['#39434f', 34, 85]} />

      {/* cahaya studio terang ala render diorama */}
      <hemisphereLight args={['#e6edf5', '#7a6248', 0.8]} />
      <ambientLight intensity={0.3} />
      <directionalLight
        position={[7, 12, 6]}
        intensity={1.7}
        color="#ffe3c0"
        castShadow
        shadow-mapSize={[2048, 2048]}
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

      {/* pondasi/alas model diorama */}
      <mesh position={[0, -0.102, 0]}>
        <boxGeometry args={[20.4, 0.18, 14.4]} />
        <meshStandardMaterial color="#141519" roughness={0.9} />
      </mesh>
      {/* lantai kayu + karpet */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 14]} />
        <meshStandardMaterial map={wood} roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.006, -2.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18.4, 5.2]} />
        <meshStandardMaterial color="#4c6259" roughness={1} />
      </mesh>
      <mesh position={[0, 0.006, 4.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18.4, 3.4]} />
        <meshStandardMaterial color="#71624f" roughness={1} />
      </mesh>

      <BackWallWithWindows />
      <LeftWallDecor />
      {/* lingkungan luar: langit, jalan + mobil, pohon, gedung kota */}
      <OutsideWorld playing={playing} />

      {/* balok langit-langit + lampu gantung */}
      {[-4, 0, 4].map((z) => (
        <mesh key={z} position={[0, 4.25, z]} castShadow>
          <boxGeometry args={[20, 0.18, 0.3]} />
          <meshStandardMaterial color="#6e5136" roughness={0.7} />
        </mesh>
      ))}
      {[-5.6, 0, 5.6].map((x) =>
        [-4, -0.5].map((z) => <HangingLamp key={`${x}-${z}`} position={[x, 3.15, z]} />),
      )}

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
        >
          {w.hasAgent && (
            <SeatedAgent
              data={w}
              playing={playing}
              working={agentStates[w.id] === 'working'}
              done={agentStates[w.id] === 'done'}
              onHover={onHover}
              onSelect={onSelect}
            />
          )}
        </Workstation>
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
      <MeetingCorner />
      <Chandelier position={[0, 3.45, 1.2]} />
      {/* area santai disusun rapih: sofa nyanghareup ka dua kursi kulit, meja kaca di tengah */}
      <Sofa position={[9.05, 0, 4.9]} rotationY={-Math.PI / 2} />
      {/* karpet mewah di area santai */}
      <mesh position={[7.5, 0.012, 4.9]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.2, 3.6]} />
        <meshStandardMaterial color="#6e2434" roughness={1} />
      </mesh>
      <GlassCoffeeTable position={[7.6, 0, 4.9]} rotationY={0} />
      <LuxuryArmchair position={[6.1, 0, 4.15]} rotationY={Math.PI / 2} />
      <LuxuryArmchair position={[6.1, 0, 5.65]} rotationY={Math.PI / 2} />
      <GoldFloorLamp position={[9.45, 0, 3.35]} />
      <Aquarium position={[-3.4, 0, 6.3]} rotationY={0.06} />
      <TrophyShelf position={[9.5, 0, 0.9]} rotationY={-Math.PI / 2} />
      <BeanBag position={[6.9, 0, 6.5]} color="#588157" />
      <BeanBag position={[4.15, 0, 5.8]} color="#33658a" />
      <FilingCabinet position={[-9.55, 0, 3.4]} rotationY={Math.PI / 2} />
      <FilingCabinet position={[-9.55, 0, 4.45]} rotationY={Math.PI / 2} />
      <PrinterStation position={[-9.45, 0, 0.6]} rotationY={Math.PI / 2} />
      <Bookshelf position={[9.5, 0, -4.4]} rotationY={-Math.PI / 2} />
      <WallTV position={[9.86, 2.2, -0.9]} rotationY={-Math.PI / 2} />
      <CoffeeStation position={[5.2, 0, 6.45]} rotationY={Math.PI} />
      <WaterDispenser position={[-9.35, 0, 6.15]} rotationY={0.45} />
      <Plant position={[-9.2, 0, -6.2]} />
      <Plant position={[9.3, 0, -6.2]} scale={1.15} />
      <Plant position={[9.4, 0, 6.55]} scale={0.9} />
      <Plant position={[-4.6, 0, 6.2]} scale={0.85} />
      <Plant position={[3.4, 0, -6.3]} scale={0.8} />
      <Plant position={[9.35, 0, 2.5]} scale={0.95} />
      <Plant position={[-9.3, 0, -1.9]} scale={0.9} />

      <ContactShadows position={[0, 0.02, 0]} scale={24} far={3.2} blur={2.6} opacity={0.28} resolution={512} />
    </>
  )
}
