import * as THREE from 'three'
import { buildForms } from './forms'
import { vertexShader, fragmentShader } from './shaders'

const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}
const lerp = (a, b, t) => a + (b - a) * t
const ease = (t) => t * t * (3 - 2 * t)
const TAU = Math.PI * 2

/**
 * The 3D stage: one cloud of particles that takes a different form per scene.
 *
 * The cloud moves on its own (turning, breathing, drifting). Scrolling only
 * chooses which scene is wanted; the morph to that scene's form then plays as
 * a timed, eased animation instead of being scrubbed by the scroll position.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {object} opts
 * @param {Array}  opts.scenes  scene config from content.js, in page order
 * @param {(y:number)=>{k:number,t:number}} opts.blend  scroll offset to the nearest scene pair
 * @param {boolean} opts.reduced  prefers-reduced-motion
 */
export function createStage(canvas, { scenes, blend, reduced }) {
  // Colours are authored as display values and written straight to the
  // framebuffer, so keep three's colour management out of the way.
  THREE.ColorManagement.enabled = false

  let renderer
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance',
    })
  } catch {
    canvas.style.display = 'none'
    return { count: 0, destroy() {} }
  }
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace
  const DPR = Math.min(window.devicePixelRatio || 1, 2)
  renderer.setPixelRatio(DPR)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100)
  camera.position.z = 4.6

  const N = window.innerWidth > 900 ? 30000 : 14000
  const forms = buildForms(N)
  const palette = scenes.map((s) => ({ a: hexToRgb(s.a), b: hexToRgb(s.b) }))

  // ---- particle cloud ----
  const geometry = new THREE.BufferGeometry()
  const aFrom = new THREE.BufferAttribute(new Float32Array(N * 3), 3)
  const aTo = new THREE.BufferAttribute(new Float32Array(N * 3), 3)
  const rand = new Float32Array(N)
  for (let i = 0; i < N; i++) rand[i] = Math.random()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3))
  geometry.setAttribute('aFrom', aFrom)
  geometry.setAttribute('aTo', aTo)
  geometry.setAttribute('aRand', new THREE.BufferAttribute(rand, 1))

  const uniforms = {
    uMix: { value: 0 },
    uTime: { value: 0 },
    uSize: { value: 0.019 },
    uPx: { value: 1 },
    uOp: { value: 1 },
    uFocus: { value: 4.6 },
    uVel: { value: 0 },
    uWave: { value: 0 },
    uRadial: { value: 0 },
    uMouse: { value: new THREE.Vector3(99, 99, 99) },
    uColA: { value: new THREE.Vector3() },
    uColB: { value: new THREE.Vector3() },
  }
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
  })
  const cloud = new THREE.Points(geometry, material)
  cloud.frustumCulled = false
  const group = new THREE.Group()
  group.add(cloud)
  scene.add(group)

  // ---- far dust, for depth ----
  const DUST = 1400
  const dustPos = new Float32Array(DUST * 3)
  for (let i = 0; i < DUST; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 26
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 16
    dustPos[i * 3 + 2] = -3 - Math.random() * 14
  }
  const dustGeometry = new THREE.BufferGeometry()
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
  const dustMaterial = new THREE.PointsMaterial({
    color: 0xbfd0ff,
    size: 0.035,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const dust = new THREE.Points(dustGeometry, dustMaterial)
  scene.add(dust)

  // Upload a new pair of forms only when the pair changes.
  let pair = ['', '']
  const setPair = (from, to) => {
    if (pair[0] === from && pair[1] === to) return
    pair = [from, to]
    aFrom.array.set(forms[from])
    aTo.array.set(forms[to])
    aFrom.needsUpdate = true
    aTo.needsUpdate = true
  }

  let wide = true
  let aspect = 1
  const resize = () => {
    const w = window.innerWidth
    const h = window.innerHeight
    renderer.setSize(w, h, false)
    aspect = w / h
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    wide = w > 900
    uniforms.uPx.value = (h * DPR) / (2 * Math.tan((camera.fov * Math.PI) / 360))
    if (reduced) requestAnimationFrame(frame)
  }

  const mouse = { x: 0, y: 0 }
  const smoothMouse = { x: 0, y: 0 }
  let moved = false
  const onPointer = (e) => {
    mouse.x = e.clientX / window.innerWidth - 0.5
    mouse.y = e.clientY / window.innerHeight - 0.5
    moved = true
  }

  const ray = new THREE.Vector3()
  const hit = new THREE.Vector3()
  const mouseTarget = new THREE.Vector3(99, 99, 99)

  // ---- morph state ----
  // The cloud is always somewhere between two forms: `from` and `to`, with
  // `morph` 0..1 between them. Scrolling never drives `morph` directly; it only
  // picks the target scene, and the morph then plays out on its own clock.
  const SCATTER = -1 // the loose dust the cloud assembles from on load
  const formOf = (i) => (i === SCATTER ? 'scatter' : scenes[i].form)
  const INTRO_SECONDS = 3.4
  const MORPH_SECONDS = 2.3
  let from = SCATTER
  let to = 0
  let morph = reduced ? 1 : 0
  let forward = true

  // Placement, colour and motion ease toward the target scene's values.
  const first = scenes[0]
  const now0 = {
    side: first.side,
    scale: first.scale,
    op: first.op,
    spin: first.spin || 0,
    roll: first.roll || 0,
    wave: first.wave || 0,
    a: [...palette[0].a],
    b: [...palette[0].b],
  }
  let yaw = 0 // rotation about the vertical axis
  let roll = 0 // rotation about a disc's own axis (signal, galaxy)
  const DISC_AXIS = new THREE.Vector3(0, Math.cos(1.03), Math.sin(1.03))
  // Ease an accumulated angle back to facing the camera once its scene stops spinning.
  const settle = (angle, k) => angle + (Math.round(angle / TAU) * TAU - angle) * k

  let lastY = window.scrollY
  let kick = 0
  let zoom = 0
  let last = performance.now()
  let running = true
  let raf = 0
  let disposed = false

  function frame(now) {
    if (disposed) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now

    const y = window.scrollY
    const velocity = y - lastY
    lastY = y
    kick += ((reduced ? 0 : Math.max(-1, Math.min(1, velocity * 0.004))) - kick) * 0.08

    // Which scene does the scroll position ask for?
    const { k, t } = blend(y)
    const target = t > 0.5 ? k + 1 : k

    if (reduced) {
      from = to = target
      morph = 1
    } else {
      let rate = 1 / (from === SCATTER ? INTRO_SECONDS : MORPH_SECONDS)
      if (target === to) forward = true
      else if (target === from) forward = false
      else rate *= 3 // heading somewhere else: finish this morph quickly, then retarget
      morph = Math.max(0, Math.min(1, morph + (forward ? rate : -rate) * dt))
      if (morph >= 1 && target !== to) {
        from = to
        to = target
        morph = 0
        forward = true
      } else if (morph <= 0 && !forward && target !== from) {
        to = target
        forward = true
      }
    }
    setPair(formOf(from), formOf(to))
    // Scenes marked `sweep: 'radial'` morph as a ripple from the centre outward.
    const radial = (i) => i !== SCATTER && scenes[i].sweep === 'radial'
    uniforms.uRadial.value = radial(from) || radial(to) ? 1 : 0
    const e = ease(morph)
    uniforms.uMix.value = e

    // Ease everything else toward the target scene.
    const goal = scenes[target]
    const goalColor = palette[target]
    const f = reduced ? 1 : 1 - Math.exp(-dt * 2.4)
    now0.side = lerp(now0.side, goal.side, f)
    now0.scale = lerp(now0.scale, goal.scale, f)
    now0.op = lerp(now0.op, goal.op, f)
    now0.spin = lerp(now0.spin, goal.spin || 0, f)
    now0.roll = lerp(now0.roll, goal.roll || 0, f)
    now0.wave = lerp(now0.wave, goal.wave || 0, f)
    uniforms.uWave.value = now0.wave
    for (let i = 0; i < 3; i++) {
      now0.a[i] = lerp(now0.a[i], goalColor.a[i], f)
      now0.b[i] = lerp(now0.b[i], goalColor.b[i], f)
    }
    uniforms.uColA.value.set(now0.a[0], now0.a[1], now0.a[2])
    uniforms.uColB.value.set(now0.b[0], now0.b[1], now0.b[2])
    // On narrow screens the form always sits behind the copy, so keep it dim.
    uniforms.uOp.value = wide ? now0.op : Math.min(now0.op, 0.45)
    if (!reduced) uniforms.uTime.value += dt
    const time = uniforms.uTime.value

    smoothMouse.x += (mouse.x - smoothMouse.x) * 0.05
    smoothMouse.y += (mouse.y - smoothMouse.y) * 0.05

    // The form's own motion: it turns, breathes and sways whether or not the
    // page is moving. Forms that must face the camera ease back to it.
    if (!reduced) {
      yaw += now0.spin * dt
      roll += now0.roll * dt
      if (!goal.spin) yaw = settle(yaw, Math.min(1, dt * 1.6))
      if (!goal.roll) roll = settle(roll, Math.min(1, dt * 1.6))
    }
    const turning = from === SCATTER ? 0 : Math.sin(e * Math.PI) // extra half-turn while morphing

    // Place the form on the side of the screen the copy is not on.
    const reach = Math.min(1.45, aspect * 0.78)
    const breathe = 1 + Math.sin(time * 0.8) * 0.018
    group.position.set(
      wide ? now0.side * reach : 0,
      (wide ? 0 : 0.55) + Math.sin(time * 0.5) * 0.05,
      0,
    )
    group.scale.setScalar(now0.scale * (wide ? 1 : 0.78) * breathe)
    group.rotation.y = yaw + Math.sin(time * 0.22) * 0.32 + smoothMouse.x * 0.9 + kick * 0.6 + turning * 1.1
    group.rotation.x = Math.sin(time * 0.17) * 0.12 + smoothMouse.y * 0.5
    cloud.quaternion.setFromAxisAngle(DISC_AXIS, roll)
    dust.rotation.y = time * 0.012 + smoothMouse.x * 0.05
    dust.rotation.x = Math.sin(time * 0.05) * 0.04

    // Camera: slight handheld drift, pulls back when the scroll is fast.
    zoom += ((reduced ? 0 : Math.min(1, Math.abs(velocity) * 0.012)) - zoom) * 0.06
    uniforms.uVel.value = zoom
    camera.position.set(
      Math.sin(time * 0.31) * 0.05 + smoothMouse.x * 0.22,
      Math.cos(time * 0.27) * 0.04 - smoothMouse.y * 0.14,
      4.6 + zoom * 0.7,
    )
    camera.lookAt(0, 0, 0)
    uniforms.uFocus.value = camera.position.z

    // Project the cursor onto the plane of the form, in the form's own space.
    if (moved && wide) {
      ray.set(mouse.x * 2, -mouse.y * 2, 0.5).unproject(camera).sub(camera.position).normalize()
      hit.copy(camera.position).addScaledVector(ray, -camera.position.z / ray.z)
      group.updateMatrixWorld()
      cloud.worldToLocal(hit)
      mouseTarget.copy(hit)
    }
    uniforms.uMouse.value.lerp(mouseTarget, 0.12)

    renderer.render(scene, camera)

    if (running && !reduced) raf = requestAnimationFrame(frame)
  }

  const start = () => {
    cancelAnimationFrame(raf)
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }
  const onVisibility = () => {
    running = !document.hidden
    if (running && !reduced) start()
  }
  // With reduced motion there is no loop: redraw only when the page moves.
  const onScroll = () => {
    if (reduced) requestAnimationFrame(frame)
  }

  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', onPointer)
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)
  resize()
  start()

  return {
    count: N,
    destroy() {
      disposed = true
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVisibility)
      geometry.dispose()
      material.dispose()
      dustGeometry.dispose()
      dustMaterial.dispose()
      renderer.dispose()
    },
  }
}
