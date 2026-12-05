import { memo, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { HEART, PALETTE } from './heart'

const rnd = (a, b) => a + Math.random() * (b - a)
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2)
const clamp01 = (v) => THREE.MathUtils.clamp(v, 0, 1)

/* ---------- Floating 3D hearts in the background ---------- */
const FloatingHearts = memo(function FloatingHearts({ count = 18 }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        c: PALETTE[i % PALETTE.length],
        s: rnd(0.2, 0.55),
        x: rnd(-6, 6),
        y: rnd(-5, 5),
        z: rnd(-7, -1),
        sc: rnd(0.35, 0.9),
        p: rnd(0, 6),
        r: rnd(0.4, 1.4),
      })),
    [count],
  )
  const refs = useRef([])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    refs.current.forEach((m, i) => {
      if (!m) return
      const u = items[i]
      m.position.y += u.s * dt
      if (m.position.y > 5.5) m.position.y = -5.5
      m.position.x = u.x + Math.sin(t * 0.6 + u.p) * 0.4
      m.rotation.y += u.r * dt
      m.rotation.z = Math.sin(t + u.p) * 0.2
    })
  })

  return items.map((u, i) => (
    <mesh key={i} ref={(el) => (refs.current[i] = el)} geometry={HEART} position={[u.x, u.y, u.z]} scale={u.sc}>
      <meshStandardMaterial color={u.c} emissive={u.c} emissiveIntensity={0.25} roughness={0.3} metalness={0.15} />
    </mesh>
  ))
})

/* ---------- Falling rose petals ---------- */
const Petals = memo(function Petals({ count = 36 }) {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(0.14, 10, 8)
    g.scale(1, 0.12, 0.7)
    return g
  }, [])
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        c: i % 3 ? 0xff8fb1 : 0xe11d48,
        s: rnd(0.25, 0.65),
        x: rnd(-6, 6),
        y: rnd(-5, 5),
        z: rnd(-5, 2),
        p: rnd(0, 6),
        r: rnd(0.8, 2.8),
      })),
    [count],
  )
  const refs = useRef([])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    refs.current.forEach((m, i) => {
      if (!m) return
      const u = items[i]
      m.position.y -= u.s * dt
      if (m.position.y < -5.5) m.position.y = 5.5
      m.position.x = u.x + Math.sin(t * 0.5 + u.p) * 0.8
      m.rotation.x += u.r * dt
      m.rotation.z += u.r * dt * 0.7
    })
  })

  return items.map((u, i) => (
    <mesh key={i} ref={(el) => (refs.current[i] = el)} geometry={geo} position={[u.x, u.y, u.z]}>
      <meshStandardMaterial color={u.c} roughness={0.5} side={THREE.DoubleSide} />
    </mesh>
  ))
})

/* ---------- Glowing sparkle particles ---------- */
const Sparkles = memo(function Sparkles({ count = 220 }) {
  const { pos, tex } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = rnd(-8, 8)
      pos[i * 3 + 1] = rnd(-5, 5)
      pos[i * 3 + 2] = rnd(-4, 3)
    }
    const cv = document.createElement('canvas')
    cv.width = cv.height = 32
    const cx = cv.getContext('2d')
    const g = cx.createRadialGradient(16, 16, 0, 16, 16, 16)
    g.addColorStop(0, '#fff')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    cx.fillStyle = g
    cx.fillRect(0, 0, 32, 32)
    return { pos, tex: new THREE.CanvasTexture(cv) }
  }, [count])
  const ref = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    ref.current.rotation.y = t * 0.02
    ref.current.material.opacity = 0.7 + Math.sin(t * 2) * 0.15
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={pos} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.14} map={tex} transparent opacity={0.85} depthWrite={false} color="#fff0f6" />
    </points>
  )
})

/* ---------- The gift box: scale in -> lid opens -> moves up and shrinks ---------- */
function GiftBox({ boxRef, run, cb }) {
  const lid = useRef()
  const light = useRef()
  const st = useRef({ t: 0, on: false, lid: false, done: false })

  useEffect(() => {
    if (!run) return
    Object.assign(st.current, { t: 0, on: true, lid: false, done: false })
    const g = boxRef.current
    g.visible = true
    g.position.set(0, -0.7, 0)
    g.scale.setScalar(0.001)
    lid.current.rotation.x = 0
    light.current.intensity = 0
  }, [run, boxRef])

  useFrame((_, dt) => {
    const s = st.current
    if (!s.on) return
    s.t += Math.min(dt, 0.05)
    const t = s.t
    const g = boxRef.current
    const a = ease(clamp01(t / 1.1)) // appear
    const b = ease(clamp01((t - 1.6) / 1)) // lid opens
    const c = ease(clamp01((t - 2.6) / 1.3)) // move up + shrink

    g.scale.setScalar(0.001 + a - 0.45 * c)
    g.position.y = -0.7 + 1.9 * c
    g.rotation.y = t < 2.6 ? -0.8 * (1 - a) : Math.sin((t - 2.6) * 0.8) * 0.25
    lid.current.rotation.x = -1.9 * b
    light.current.intensity = 4 * b

    if (t >= 2.6 && !s.lid) {
      s.lid = true
      cb.current.onLidOpen?.()
    }
    if (t >= 3.9 && !s.done) {
      s.done = true
      cb.current.onDone?.()
    }
  })

  const red = <meshStandardMaterial color="#e11d48" roughness={0.35} metalness={0.1} />
  const ribbon = <meshStandardMaterial color="#fff0f5" roughness={0.4} />

  return (
    <group ref={boxRef} visible={false}>
      <mesh castShadow position={[0, 0.55, 0]}>
        <boxGeometry args={[1.6, 1.1, 1.6]} />
        {red}
      </mesh>
      <mesh castShadow position={[0, 0.55, 0]}>
        <boxGeometry args={[0.3, 1.12, 1.62]} />
        {ribbon}
      </mesh>
      <mesh castShadow position={[0, 0.55, 0]}>
        <boxGeometry args={[1.62, 1.12, 0.3]} />
        {ribbon}
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[7, 7]} />
        <shadowMaterial opacity={0.25} />
      </mesh>

      {/* lid pivots around its back edge */}
      <group ref={lid} position={[0, 1.1, -0.9]}>
        <mesh castShadow position={[0, 0.15, 0.9]}>
          <boxGeometry args={[1.8, 0.3, 1.8]} />
          {red}
        </mesh>
        <mesh position={[0, 0.15, 0.9]}>
          <boxGeometry args={[0.32, 0.31, 1.82]} />
          {ribbon}
        </mesh>
        <mesh position={[0, 0.15, 0.9]}>
          <boxGeometry args={[1.82, 0.31, 0.32]} />
          {ribbon}
        </mesh>
        <mesh position={[-0.22, 0.45, 0.9]} rotation={[0, 0, 0.9]}>
          <torusGeometry args={[0.24, 0.07, 12, 28]} />
          {ribbon}
        </mesh>
        <mesh position={[0.22, 0.45, 0.9]} rotation={[0, 0, -0.9]}>
          <torusGeometry args={[0.24, 0.07, 12, 28]} />
          {ribbon}
        </mesh>
        <mesh position={[0, 0.4, 0.9]}>
          <sphereGeometry args={[0.12, 16, 12]} />
          {ribbon}
        </mesh>
      </group>

      <pointLight ref={light} color="#ff9ec4" intensity={0} distance={7} position={[0, 0.9, 0]} />
    </group>
  )
}

/* ---------- Heart bursts coming out of the box (pooled meshes) ---------- */
function Bursts({ boxRef, burst, emitting }) {
  const N = 120
  const refs = useRef([])
  const data = useRef(Array.from({ length: N }, () => ({ life: 0, v: new THREE.Vector3() })))
  const next = useRef(0)
  const emitAt = useRef(0)
  const origin = useMemo(() => new THREE.Vector3(), [])

  const spawn = (n) => {
    const g = boxRef.current
    if (!g) return
    g.updateMatrixWorld(true)
    origin.set(0, 1.3, 0)
    g.localToWorld(origin)
    for (let k = 0; k < n; k++) {
      const i = next.current++ % N
      const m = refs.current[i]
      const d = data.current[i]
      d.life = rnd(2.2, 3.7)
      d.v.set(rnd(-1.5, 1.5), rnd(1.8, 4.6), rnd(-0.4, 1.6))
      m.visible = true
      m.position.copy(origin)
      m.scale.setScalar(rnd(0.12, 0.32))
      m.rotation.set(0, 0, rnd(-0.3, 0.3))
      m.material.color.setHex(PALETTE[k % PALETTE.length])
    }
  }

  useEffect(() => {
    if (burst.n) spawn(burst.n)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [burst.id])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    if (emitting && state.clock.elapsedTime > emitAt.current) {
      spawn(3)
      emitAt.current = state.clock.elapsedTime + 0.9
    }
    refs.current.forEach((m, i) => {
      const d = data.current[i]
      if (d.life <= 0) {
        m.visible = false
        return
      }
      d.life -= dt
      d.v.y -= 1.2 * dt
      m.position.addScaledVector(d.v, dt)
      m.rotation.y += dt * 2
      m.material.opacity = Math.min(1, d.life / 0.8)
    })
  })

  return Array.from({ length: N }, (_, i) => (
    <mesh key={i} ref={(el) => (refs.current[i] = el)} geometry={HEART} visible={false}>
      <meshBasicMaterial transparent />
    </mesh>
  ))
}

/* ---------- Camera: pointer parallax + responsive distance ---------- */
function Rig() {
  const { camera, size, pointer } = useThree()
  useFrame(() => {
    camera.position.z = size.width / size.height < 0.75 ? 8.4 : 6
    camera.position.x += (pointer.x * 0.8 - camera.position.x) * 0.04
    camera.lookAt(0, 0.4, 0)
  })
  return null
}

export default function Scene({ run, burst, emitting, onLidOpen, onDone }) {
  const boxRef = useRef()
  const cb = useRef({})
  cb.current = { onLidOpen, onDone }

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ fov: 50, position: [0, 0.6, 6] }}
      gl={{ alpha: true, antialias: true }}
      style={{ position: 'fixed', inset: 0 }}
    >
      <ambientLight color="#ffd6e8" intensity={0.75} />
      <directionalLight
        castShadow
        position={[3, 6, 5]}
        intensity={0.9}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
      />
      <pointLight color="#ff5c8a" intensity={0.9} distance={18} position={[-4, 2, 3]} />
      <pointLight color="#b794f6" intensity={0.8} distance={18} position={[4, -1, 3]} />

      <FloatingHearts />
      <Petals />
      <Sparkles />
      <GiftBox boxRef={boxRef} run={run} cb={cb} />
      <Bursts boxRef={boxRef} burst={burst} emitting={emitting} />
      <Rig />
    </Canvas>
  )
}
