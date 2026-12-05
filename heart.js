import * as THREE from 'three'

export const PALETTE = [0xff5c8a, 0xe11d48, 0xffd1e3, 0xb794f6, 0xff8fb1]

function makeHeartGeometry() {
  const s = new THREE.Shape()
  s.moveTo(0.25, 0.25)
  s.bezierCurveTo(0.25, 0.25, 0.2, 0, 0, 0)
  s.bezierCurveTo(-0.3, 0, -0.3, 0.35, -0.3, 0.35)
  s.bezierCurveTo(-0.3, 0.55, -0.1, 0.77, 0.25, 0.95)
  s.bezierCurveTo(0.6, 0.77, 0.8, 0.55, 0.8, 0.35)
  s.bezierCurveTo(0.8, 0.35, 0.8, 0, 0.5, 0)
  s.bezierCurveTo(0.35, 0, 0.25, 0.25, 0.25, 0.25)
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.25,
    bevelEnabled: true,
    bevelSize: 0.06,
    bevelThickness: 0.08,
    bevelSegments: 4,
    curveSegments: 16,
  })
  g.translate(-0.25, -0.5, -0.12)
  return g
}

export const HEART = makeHeartGeometry()
