/* oxlint-disable react/immutability, react/purity -- imperative Three.js scene: per-frame buffer/texture mutations and procedural randomness inside useMemo are intentional */
import { Line } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

const BASE_COLOR = '#0B0D12'
const CYAN = '#22D3EE'
const RED = '#EF4444'

const ROAD_SPEED = 7.5
const ROAD_LENGTH = 100
const ROAD_CENTER_Z = -36
const ROAD_WIDTH = 13
const TEXTURE_REPEAT_Y = 24

const CRATER_Z = -0.9
const CRATER_RADIUS = 1.2
const CRATER_DEPTH = 0.84

const BOX_W = 2.7
const BOX_H = 1.4
const BOX_D = 2.7

const PARTICLE_COUNT = 300

/* -------------------------------------------------------------------------- */
/* Camera rig — smooth mouse parallax                                         */
/* -------------------------------------------------------------------------- */

function CameraRig() {
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = -((event.clientY / window.innerHeight) * 2 - 1)
    }
    const onLeave = () => {
      pointer.current.x = 0
      pointer.current.y = 0
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const camera = state.camera
    const width = state.size.width
    const px = pointer.current.x
    const py = pointer.current.y

    // Three framings so the crater and its bounding box always stay clear of
    // the hero card: centred above it on phones, pushed to the right half on
    // tablets and wide screens.
    let baseX: number
    let baseY: number
    let baseZ: number
    let lookX: number
    let lookY: number
    if (width < 768) {
      baseX = 0
      baseY = 3.6
      baseZ = 11.5
      lookX = 0
      lookY = -3.3
    } else if (width < 1280) {
      baseX = -1.1
      baseY = 2.35
      baseZ = 7.5
      lookX = -2.75
      lookY = 0.42
    } else {
      baseX = -0.7
      baseY = 2.35
      baseZ = 7.5
      lookX = -1.7
      lookY = 0.42
    }

    camera.position.x = THREE.MathUtils.damp(camera.position.x, baseX + px * 0.85, 2.6, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, baseY + py * 0.38, 2.6, dt)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, baseZ, 2.6, dt)

    camera.lookAt(lookX + px * 0.14, lookY, -2.2)
  })

  return null
}

/* -------------------------------------------------------------------------- */
/* Road — asphalt + scrolling lane lines                                      */
/* -------------------------------------------------------------------------- */

function useAsphaltTexture() {
  return useMemo(() => {
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!ctx) return new THREE.CanvasTexture(canvas)

    ctx.fillStyle = '#181c26'
    ctx.fillRect(0, 0, size, size)

    // Aggregate speckles
    for (let i = 0; i < 5200; i++) {
      const x = Math.random() * size
      const y = Math.random() * size
      const light = Math.random() > 0.58
      const shade = light ? 255 : 0
      const alpha = light ? 0.03 + Math.random() * 0.07 : 0.08 + Math.random() * 0.22
      ctx.fillStyle = `rgba(${shade},${shade},${shade},${alpha})`
      const s = 0.6 + Math.random() * 1.6
      ctx.fillRect(x, y, s, s)
    }

    // Faint tar seams / micro cracks
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'
    ctx.lineWidth = 1
    for (let i = 0; i < 5; i++) {
      ctx.beginPath()
      let x = Math.random() * size
      let y = Math.random() * size
      ctx.moveTo(x, y)
      for (let k = 0; k < 4; k++) {
        x += (Math.random() - 0.5) * 60
        y += 20 + Math.random() * 30
        ctx.lineTo(x, y)
      }
      ctx.stroke()
    }

    const texture = new THREE.CanvasTexture(canvas)
    texture.wrapS = THREE.RepeatWrapping
    texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(4, TEXTURE_REPEAT_Y)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
    return texture
  }, [])
}

interface LaneLineProps {
  x: number
  color: string
  width: number
  length: number
  period: number
  phase?: number
}

function LaneLine({ x, color, width, length, period, phase = 0 }: LaneLineProps) {
  const group = useRef<THREE.Group>(null)

  const zPositions = useMemo(() => {
    const list: number[] = []
    for (let z = -92 + phase; z < 16; z += period) list.push(z)
    return list
  }, [phase, period])

  useFrame((_, delta) => {
    const g = group.current
    if (!g) return
    const dt = Math.min(delta, 0.05)
    g.position.z = (g.position.z + ROAD_SPEED * dt) % period
  })

  return (
    <group ref={group}>
      {zPositions.map((z) => (
        <mesh key={z} position={[x, 0.012, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width, length]} />
          <meshBasicMaterial
            color={color}
            toneMapped={false}
            transparent
            opacity={0.82}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  )
}

function Road() {
  const asphalt = useAsphaltTexture()
  const tileLength = ROAD_LENGTH / TEXTURE_REPEAT_Y

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    // UV +v points away from the camera, so increasing offset scrolls the
    // surface toward the viewer.
    asphalt.offset.y = (asphalt.offset.y + (ROAD_SPEED * dt) / tileLength) % 1
  })

  return (
    <group>
      {/* Dark ground / shoulders beyond the asphalt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, ROAD_CENTER_Z]}>
        <planeGeometry args={[90, 150]} />
        <meshBasicMaterial color="#05070b" />
      </mesh>

      {/* Asphalt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, ROAD_CENTER_Z]}>
        <planeGeometry args={[ROAD_WIDTH, ROAD_LENGTH]} />
        <meshStandardMaterial
          map={asphalt}
          color="#b9c4d6"
          roughness={0.82}
          metalness={0.12}
        />
      </mesh>

      {/* Double yellow centre line */}
      <LaneLine x={-2.92} color="#f4c14f" width={0.11} length={3.2} period={6} />
      <LaneLine x={-2.68} color="#f4c14f" width={0.11} length={3.2} period={6} />

      {/* White dashed lane divider */}
      <LaneLine x={2.8} color="#eef3fb" width={0.14} length={2.7} period={6.2} phase={1.6} />

      {/* White edge lines */}
      <LaneLine x={5.55} color="#eef3fb" width={0.16} length={5.4} period={6} phase={0.6} />
      <LaneLine x={-5.55} color="#eef3fb" width={0.16} length={5.4} period={6} phase={3.2} />
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/* Pothole crater — dented mesh with an inner cyan/red glow                   */
/* -------------------------------------------------------------------------- */

const CRATER_VERTEX = /* glsl */ `
  varying float vDepth;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vDepth = -position.y;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const CRATER_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying float vDepth;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - abs(dot(normalize(vWorldNormal), viewDir)), 1.6);

    float pulse = 0.8 + 0.2 * sin(uTime * 2.3 + vDepth * 6.0);
    float bowl = smoothstep(0.02, 0.62, vDepth);
    float hot = smoothstep(0.4, 0.74, vDepth);

    vec3 cyan = vec3(0.133, 0.827, 0.933);
    vec3 red = vec3(0.937, 0.267, 0.267);
    vec3 glow = mix(cyan, red, hot * 0.88);

    vec3 base = vec3(0.022, 0.028, 0.042);
    vec3 color = base + glow * bowl * 0.95 * pulse + cyan * fresnel * 0.42;
    color += vec3(0.07, 0.10, 0.14) * (1.0 - bowl) * 0.5;

    gl_FragColor = vec4(color, 1.0);
  }
`

function createCraterGeometry(): THREE.BufferGeometry {
  const rings = 22
  const segments = 72
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (let i = 0; i <= rings; i++) {
    const u = i / rings
    for (let j = 0; j <= segments; j++) {
      const theta = (j / segments) * Math.PI * 2
      // Irregular, slightly ragged rim
      const rim = 1 + 0.08 * Math.sin(theta * 3 + 0.6) + 0.05 * Math.sin(theta * 5 + 1.7)
      const r = CRATER_RADIUS * rim * u
      const x = Math.cos(theta) * r
      const z = Math.sin(theta) * r

      // Bowl profile: steep walls, rounded bottom
      const bowl = Math.pow(1 - u * u, 2)
      // Rocky unevenness inside the crater
      const bump = 0.03 * Math.sin(theta * 4 + u * 9) * Math.sin(u * Math.PI)
      const y = -CRATER_DEPTH * bowl + (i === rings ? 0 : bump)

      positions.push(x, y, z)
      uvs.push(0.5 + x / (CRATER_RADIUS * 2), 0.5 + z / (CRATER_RADIUS * 2))
    }
  }

  const cols = segments + 1
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < segments; j++) {
      const a = i * cols + j
      const b = a + cols
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function Crater() {
  const geometry = useMemo(() => createCraterGeometry(), [])
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: CRATER_VERTEX,
        fragmentShader: CRATER_FRAGMENT,
        side: THREE.DoubleSide,
      }),
    [],
  )
  const ring = useRef<THREE.Mesh>(null)
  const ringMaterial = useRef<THREE.MeshBasicMaterial>(null)
  const redLight = useRef<THREE.PointLight>(null)
  const cyanLight = useRef<THREE.PointLight>(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    material.uniforms.uTime.value = t
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4)

    if (ringMaterial.current) ringMaterial.current.opacity = 0.16 + pulse * 0.22
    if (ring.current) {
      const s = 1 + pulse * 0.035
      ring.current.scale.set(s, s, 1)
    }
    if (redLight.current) redLight.current.intensity = 11 + pulse * 7
    if (cyanLight.current) cyanLight.current.intensity = 7 + (1 - pulse) * 5
  })

  return (
    <group position={[0, 0, CRATER_Z]}>
      {/* Dented mesh */}
      <mesh geometry={geometry} position={[0, 0.03, 0]}>
        <primitive object={material} attach="material" />
      </mesh>

      {/* Soft halo ring on the asphalt around the rim */}
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.036, 0]}>
        <ringGeometry args={[1.3, 1.54, 72]} />
        <meshBasicMaterial
          ref={ringMaterial}
          color={CYAN}
          transparent
          opacity={0.4}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* Thin glow hugging the crater wall */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, 0]}>
        <ringGeometry args={[1.02, 1.18, 72]} />
        <meshBasicMaterial
          color={CYAN}
          transparent
          opacity={0.16}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* Local glow lights spilling onto the road */}
      <pointLight ref={redLight} position={[0, 0.16, 0]} color="#ff4b4b" intensity={12} distance={7} decay={2} />
      <pointLight ref={cyanLight} position={[0, 1.05, 0.2]} color={CYAN} intensity={8} distance={9} decay={2} />
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/* Scanning bounding box + floating label                                     */
/* -------------------------------------------------------------------------- */

function buildBoxEdges(w: number, h: number, d: number): [number, number, number][] {
  const x = w / 2
  const y = h / 2
  const z = d / 2
  const corners: [number, number, number][] = [
    [-x, -y, -z],
    [x, -y, -z],
    [x, y, -z],
    [-x, y, -z],
    [-x, -y, z],
    [x, -y, z],
    [x, y, z],
    [-x, y, z],
  ]
  const pairs: [number, number][] = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 4],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ]
  const points: [number, number, number][] = []
  for (const [a, b] of pairs) {
    points.push(corners[a], corners[b])
  }
  return points
}

function useScannerLabelTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 144
    const ctx = canvas.getContext('2d')
    if (!ctx) return new THREE.CanvasTexture(canvas)

    const font = '600 40px "Inter", "Segoe UI", system-ui, sans-serif'
    const tag = 'HIGH'
    const detail = ' · 12 cm deep'

    ctx.font = font
    const tagWidth = ctx.measureText(tag).width
    const detailWidth = ctx.measureText(detail).width
    const dotSpace = 32
    const padX = 38
    const pillW = dotSpace + tagWidth + detailWidth + padX * 2
    const pillH = 88
    const x0 = (canvas.width - pillW) / 2
    const y0 = (canvas.height - pillH) / 2

    ctx.beginPath()
    ctx.roundRect(x0, y0, pillW, pillH, pillH / 2)
    ctx.fillStyle = 'rgba(9, 12, 18, 0.88)'
    ctx.fill()
    ctx.lineWidth = 3
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.65)'
    ctx.stroke()

    const centerY = canvas.height / 2

    // Red "high severity" dot with a soft glow
    ctx.save()
    ctx.shadowColor = 'rgba(239, 68, 68, 0.95)'
    ctx.shadowBlur = 18
    ctx.beginPath()
    ctx.arc(x0 + padX + 10, centerY, 10, 0, Math.PI * 2)
    ctx.fillStyle = RED
    ctx.fill()
    ctx.restore()

    ctx.textBaseline = 'middle'
    ctx.font = font
    let x = x0 + padX + dotSpace
    ctx.fillStyle = '#F87171'
    ctx.fillText(tag, x, centerY + 2)
    x += tagWidth
    ctx.fillStyle = '#E8EEF8'
    ctx.fillText(detail, x, centerY + 2)

    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
    return texture
  }, [])
}

function ScannerBox() {
  const group = useRef<THREE.Group>(null)
  const scan = useRef<THREE.Mesh>(null)
  const labelTexture = useScannerLabelTexture()
  const edgePoints = useMemo(() => buildBoxEdges(BOX_W, BOX_H, BOX_D), [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const g = group.current
    if (g) {
      g.position.y = 1.02 + Math.sin(t * 0.85) * 0.22 + Math.sin(t * 0.33) * 0.05
      g.position.x = Math.sin(t * 0.45) * 0.06
      g.rotation.y = Math.sin(t * 0.3) * 0.04
    }
    if (scan.current) {
      const cycle = (t * 0.55) % 1
      scan.current.position.y = -BOX_H / 2 + 0.04 + cycle * (BOX_H - 0.08)
      const mat = scan.current.material as THREE.MeshBasicMaterial
      mat.opacity = 0.05 + Math.sin(cycle * Math.PI) * 0.16
    }
  })

  return (
    <group ref={group} position={[0, 1.02, CRATER_Z]}>
      {/* Wide soft glow around the box edges */}
      <Line
        points={edgePoints}
        segments
        color={CYAN}
        lineWidth={7}
        transparent
        opacity={0.16}
        depthWrite={false}
      />
      {/* Crisp glowing edges */}
      <Line points={edgePoints} segments color={CYAN} lineWidth={1.6} transparent opacity={0.95} />

      {/* Scan plane sweeping up and down inside the box */}
      <mesh ref={scan} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[BOX_W - 0.1, BOX_D - 0.1]} />
        <meshBasicMaterial
          color={CYAN}
          transparent
          opacity={0.12}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* Floating severity label */}
      <sprite position={[0, BOX_H / 2 + 0.48, 0]} scale={[2.6, 0.585, 1]}>
        <spriteMaterial map={labelTexture} transparent depthWrite={false} toneMapped={false} fog={false} />
      </sprite>
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/* Dust / light rain particles                                                */
/* -------------------------------------------------------------------------- */

function RainDust() {
  const points = useRef<THREE.Points>(null)

  // Soft radial sprite so particles read as glowing dust motes, not squares.
  const particleTexture = useMemo(() => {
    const size = 64
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    gradient.addColorStop(0, 'rgba(255,255,255,1)')
    gradient.addColorStop(0.35, 'rgba(190,240,255,0.7)')
    gradient.addColorStop(1, 'rgba(120,220,255,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }, [])

  const { positions, speeds, geometry } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3)
    const speeds = new Float32Array(PARTICLE_COUNT)
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 15
      positions[i * 3 + 1] = Math.random() * 6.4
      positions[i * 3 + 2] = -15 + Math.random() * 20
      speeds[i] = 0.45 + Math.random() * 1.15
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return { positions, speeds, geometry }
  }, [])

  useFrame((_, delta) => {
    const pts = points.current
    if (!pts) return
    const dt = Math.min(delta, 0.05)
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const ix = i * 3
      const iy = ix + 1
      positions[iy] -= speeds[i] * dt * 0.85
      positions[ix] += Math.sin((positions[iy] + i) * 0.6) * dt * 0.07
      if (positions[iy] < 0.05) {
        positions[iy] = 5.8 + Math.random() * 1.2
        positions[ix] = (Math.random() - 0.5) * 15
        positions[ix + 2] = -15 + Math.random() * 20
      }
    }
    const attr = geometry.getAttribute('position') as THREE.BufferAttribute
    attr.needsUpdate = true
  })

  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        map={particleTexture ?? undefined}
        color="#9fe9ff"
        size={0.11}
        sizeAttenuation
        transparent
        opacity={0.62}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

/* -------------------------------------------------------------------------- */
/* Scene                                                                      */
/* -------------------------------------------------------------------------- */

export default function RoadScene() {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ fov: 48, near: 0.1, far: 160, position: [0, 2.6, 8] }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <color attach="background" args={[BASE_COLOR]} />
        <fog attach="fog" args={[BASE_COLOR, 9.5, 38]} />

        <CameraRig />

        <ambientLight intensity={0.55} color="#a9c4e0" />
        <directionalLight position={[-6, 9, 4]} intensity={1.15} color="#d6ebff" />
        <directionalLight position={[5, 4, -6]} intensity={0.35} color="#3b82f6" />

        <Road />
        <Crater />
        <ScannerBox />
        <RainDust />
      </Canvas>
    </div>
  )
}
