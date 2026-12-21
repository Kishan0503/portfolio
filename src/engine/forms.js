/**
 * Particle forms. Each generator fills a Float32Array of N xyz positions for
 * one shape the cloud can take. All forms share the same particle count so the
 * stage can blend any one into any other.
 *
 * A seeded generator keeps every form identical between visits.
 */

const TAU = Math.PI * 2
const NN_LAYERS = [4, 6, 8, 6, 4]

export function buildForms(N) {
  let seed = 11
  const R = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  // Roughly normal distribution, cheap.
  const G = () => (R() + R() + R() + R() - 2) * 0.7

  const make = (fn) => {
    const out = new Float32Array(N * 3)
    const p = [0, 0, 0]
    for (let i = 0; i < N; i++) {
      fn(i, p)
      out[i * 3] = p[0]
      out[i * 3 + 1] = p[1]
      out[i * 3 + 2] = p[2]
    }
    return out
  }

  const rotX = (p, ang) => {
    const c = Math.cos(ang)
    const s = Math.sin(ang)
    const y = p[1] * c - p[2] * s
    const z = p[1] * s + p[2] * c
    p[1] = y
    p[2] = z
  }

  // A point on the surface of a cube, biased toward its edges so the cube
  // reads as a wireframe.
  const cubePoint = (p, cx, cy, cz, h) => {
    const face = Math.floor(R() * 6)
    let u = R() * 2 - 1
    let v = R() * 2 - 1
    if (R() < 0.6) {
      if (R() < 0.5) u = u < 0 ? -1 : 1
      else v = v < 0 ? -1 : 1
    }
    const axis = face >> 1
    const sign = face & 1 ? 1 : -1
    const q = [0, 0, 0]
    q[axis] = sign
    q[(axis + 1) % 3] = u
    q[(axis + 2) % 3] = v
    p[0] = cx + q[0] * h
    p[1] = cy + q[1] * h
    p[2] = cz + q[2] * h
  }

  const nnNode = (layer, j, p) => {
    p[0] = -1.15 + layer * 0.575
    p[1] = (j - (NN_LAYERS[layer] - 1) / 2) * 0.3
    p[2] = Math.sin(layer * 2.1 + j * 1.7) * 0.22
  }

  const F = {}

  // Loose dust the cloud assembles from on load.
  F.scatter = make((i, p) => {
    const r = 2 + R() * 4
    const t = R() * TAU
    const z = R() * 2 - 1
    const s = Math.sqrt(1 - z * z)
    p[0] = r * s * Math.cos(t)
    p[1] = r * s * Math.sin(t)
    p[2] = r * z - 1
  })

  // Sphere shell with latitude bands and a dense inner core.
  F.core = make((i, p) => {
    if (R() < 0.16) {
      const r0 = 0.34 * Math.cbrt(R())
      const t0 = R() * TAU
      const z0 = R() * 2 - 1
      const s0 = Math.sqrt(1 - z0 * z0)
      p[0] = r0 * s0 * Math.cos(t0)
      p[1] = r0 * z0
      p[2] = r0 * s0 * Math.sin(t0)
      return
    }
    let y = 1 - (i / (N - 1)) * 2
    let r = Math.sqrt(1 - y * y)
    const t = i * 2.399963
    const rad = 1 + G() * 0.012
    if (R() < 0.22) {
      y = Math.round(y * 7) / 7
      r = Math.sqrt(Math.max(0, 1 - y * y))
    }
    p[0] = Math.cos(t) * r * rad
    p[1] = y * rad
    p[2] = Math.sin(t) * r * rad
  })

  // Double helix with rungs, leaning slightly.
  F.helix = make((i, p) => {
    let t = R() * 2 - 1
    let ang = t * Math.PI * 3.2
    const r = 0.48
    if (R() < 0.68) {
      const strand = R() < 0.5 ? 0 : Math.PI
      p[0] = Math.cos(ang + strand) * r + G() * 0.03
      p[1] = t * 1.35 + G() * 0.02
      p[2] = Math.sin(ang + strand) * r + G() * 0.03
    } else {
      t = Math.round(t * 13) / 13
      ang = t * Math.PI * 3.2
      const u = R() * 2 - 1
      p[0] = Math.cos(ang) * r * u + G() * 0.012
      p[1] = t * 1.35 + G() * 0.012
      p[2] = Math.sin(ang) * r * u + G() * 0.012
    }
    const c = Math.cos(0.35)
    const s = Math.sin(0.35)
    const x = p[0] * c - p[1] * s
    const y = p[0] * s + p[1] * c
    p[0] = x
    p[1] = y
  })

  // Five-layer neural network: glowing nodes joined by thin connections.
  F['neural net'] = make((i, p) => {
    if (R() < 0.5) {
      const layer = Math.floor(R() * 5)
      const j = Math.floor(R() * NN_LAYERS[layer])
      nnNode(layer, j, p)
      const rr = 0.055 * Math.cbrt(R())
      const t = R() * TAU
      const z = R() * 2 - 1
      const s = Math.sqrt(1 - z * z)
      p[0] += rr * s * Math.cos(t)
      p[1] += rr * s * Math.sin(t)
      p[2] += rr * z
    } else {
      const layer = Math.floor(R() * 4)
      const j = Math.floor(R() * NN_LAYERS[layer])
      const q = [0, 0, 0]
      const u = R()
      nnNode(layer, j, p)
      nnNode(layer + 1, Math.floor(R() * NN_LAYERS[layer + 1]), q)
      p[0] += (q[0] - p[0]) * u + G() * 0.004
      p[1] += (q[1] - p[1]) * u + G() * 0.004
      p[2] += (q[2] - p[2]) * u + G() * 0.004
    }
  })

  // A stream passing through four gates.
  F.pipeline = make((i, p) => {
    if (R() < 0.56) {
      const x = (R() * 2 - 1) * 1.5
      const rr = Math.abs(G()) * 0.07
      const a = R() * TAU
      p[0] = x
      p[1] = Math.sin(x * 2.1) * 0.2 + Math.cos(a) * rr
      p[2] = Math.cos(x * 1.6) * 0.14 + Math.sin(a) * rr
    } else {
      const gate = Math.floor(R() * 4)
      const gx = -1.08 + gate * 0.72
      const a = R() * TAU
      const rad = 0.44 + G() * 0.012 + (R() < 0.3 ? -0.08 : 0)
      p[0] = gx + G() * 0.012
      p[1] = Math.sin(gx * 2.1) * 0.2 + Math.cos(a) * rad
      p[2] = Math.cos(gx * 1.6) * 0.14 + Math.sin(a) * rad
    }
  })

  // A terrain of grid lines that climbs from left to right, tilted toward the
  // viewer. The stage adds a rolling swell to it (see uWave in shaders.js).
  F['wave field'] = make((i, p) => {
    let x = (R() * 2 - 1) * 1.9
    let z = (R() * 2 - 1) * 1.25
    const k = R()
    if (k < 0.46) z = (Math.round(((z / 1.25) * 0.5 + 0.5) * 20) / 20 - 0.5) * 2.5
    else if (k < 0.84) x = (Math.round(((x / 1.9) * 0.5 + 0.5) * 30) / 30 - 0.5) * 3.8
    p[0] = x
    p[1] = x * 0.16 + Math.sin(x * 1.7 + z * 1.1) * 0.07 + G() * 0.005 - 0.1
    p[2] = z
    rotX(p, 0.61)
  })

  // One core cube with twelve service cubes around it, joined by spokes.
  F['service cluster'] = make((i, p) => {
    const k = R()
    if (k < 0.3) {
      cubePoint(p, 0, 0, 0, 0.3)
    } else if (k < 0.86) {
      const c = Math.floor(R() * 12)
      const a = (c / 12) * TAU
      cubePoint(p, Math.cos(a) * 1.08, Math.sin(c * 2.4) * 0.16, Math.sin(a) * 1.08, 0.105)
    } else {
      const c = Math.floor(R() * 12)
      const a = (c / 12) * TAU
      const u = 0.3 + R() * 0.62
      p[0] = Math.cos(a) * 1.08 * u
      p[1] = Math.sin(c * 2.4) * 0.16 * u
      p[2] = Math.sin(a) * 1.08 * u
    }
    rotX(p, 0.42)
  })

  // Three interlocked rings.
  F['linked rings'] = make((i, p) => {
    const c = Math.floor(R() * 3)
    const a = R() * TAU
    const b = R() * TAU
    const tube = 0.03 + Math.abs(G()) * 0.012
    const rr = 0.6 + Math.cos(b) * tube
    p[0] = Math.cos(a) * rr
    p[1] = Math.sin(a) * rr
    p[2] = Math.sin(b) * tube
    if (c === 1) rotX(p, Math.PI / 2)
    p[0] += (c - 1) * 0.82
  })

  // Rippling disc.
  F.signal = make((i, p) => {
    let r = Math.sqrt(R()) * 1.25
    const a = R() * TAU
    if (R() < 0.45) r = Math.round(r * 9) / 9
    p[0] = Math.cos(a) * r
    p[2] = Math.sin(a) * r
    p[1] = Math.sin(r * 13) * 0.09 * (1.3 - r) + G() * 0.006
    rotX(p, 1.05)
  })

  // Three-armed spiral galaxy.
  F.galaxy = make((i, p) => {
    let r = Math.pow(R(), 0.62) * 1.6
    const arm = Math.floor(R() * 3)
    let a = (arm * TAU) / 3 + r * 3.3 + G() * (0.22 + 0.1 * r)
    if (R() < 0.12) {
      r = Math.abs(G()) * 0.2
      a = R() * TAU
    }
    p[0] = Math.cos(a) * r
    p[2] = Math.sin(a) * r
    p[1] = G() * 0.05 * (1.7 - r)
    rotX(p, 1.02)
  })

  return F
}
