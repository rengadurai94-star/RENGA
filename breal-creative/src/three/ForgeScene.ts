import {
  ACESFilmicToneMapping, AdditiveBlending, BoxGeometry, CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight, DynamicDrawUsage, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry,
  MathUtils, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShapePath, TubeGeometry,
  Vector2, Vector3, WebGLRenderer, DoubleSide, type Material, type BufferGeometry,
} from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { GLYPHS } from '../brand/logo-paths'

const GOLD = new Color('#ffb21c')
const FOV = 26
const DISTANCE = 13
const SPARKS = 220
const LETTER_HEIGHT = 1.95

/** Smoothing bleeds the bevel into the flat front and back, so pin those normals to Z. */
function flattenFaces(geometry: BufferGeometry) {
  const position = geometry.getAttribute('position')
  const normal = geometry.getAttribute('normal')
  for (let i = 0; i < position.count; i += 3) {
    const depth = position.getZ(i)
    if (Math.abs(position.getZ(i + 1) - depth) + Math.abs(position.getZ(i + 2) - depth) > 1e-4) continue
    for (let v = i; v < i + 3; v++) normal.setXYZ(v, 0, 0, Math.sign(depth))
  }
  return geometry
}

type Spark = { position: Vector3; velocity: Vector3; life: number; span: number }

/**
 * The hero object: a black steel press that stamps the logo's "B." out of gold.
 * strike() drops the ram; everything else eases back to rest on its own.
 */
export class ForgeScene {
  private renderer: WebGLRenderer
  private scene = new Scene()
  private camera = new PerspectiveCamera(FOV, 1, 0.1, 60)
  private rig = new Group()
  private ram = new Group()
  private letter = new Group()
  private gold: MeshPhysicalMaterial
  private sparks: InstancedMesh
  private pool: Spark[] = []
  private dummy = new Object3D()
  private frame = 0
  private last = 0
  private clock = 0
  private strikeAt = -1
  private landed = true
  private heat = 0
  private shake = 0
  private squash = { value: 0, speed: 0 }
  private pointer = new Vector2()
  private aim = new Vector2()
  private scroll = 0
  private narrow = false
  private onImpact: () => void
  private still: boolean
  private ratio = Math.min(window.devicePixelRatio, 1.75)
  private slowness = 0

  constructor(canvas: HTMLCanvasElement, options: { onImpact: () => void; still: boolean }) {
    this.onImpact = options.onImpact
    this.still = options.still
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(this.ratio)
    this.renderer.toneMapping = ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.05
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = PCFShadowMap
    this.lightStudio()

    this.gold = new MeshPhysicalMaterial({ color: GOLD, metalness: 1, roughness: 0.2, emissive: new Color('#ff9d0a'), emissiveIntensity: 0, clearcoat: 0.35, clearcoatRoughness: 0.12 })
    this.buildLetter()
    this.buildPress()
    this.sparks = this.buildSparks()
    this.scene.add(this.rig)
    this.camera.position.set(0, 0.15, DISTANCE)
    this.camera.lookAt(0, 0, 0)
  }

  /** Softboxes on black, baked to an environment map: this is what the metal reflects. */
  private lightStudio() {
    const studio = new Scene()
    const card = (w: number, h: number, at: [number, number, number], power: number, tint = '#ffffff') => {
      const mesh = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(tint).multiplyScalar(power), side: DoubleSide }))
      mesh.position.set(...at)
      mesh.lookAt(0, 0, 0)
      studio.add(mesh)
    }
    card(3, 11, [-9, 2, 4], 9)
    card(1.2, 12, [9, 1, 3], 14)
    card(9, 3, [0, 10, 2], 6)
    card(5, 1.4, [3, -7, 6], 1.6, '#ffc43d')
    card(22, 20, [-2, 1, 13], 0.86)
    card(2.2, 14, [-6.5, 2, 11], 2.6)
    card(14, 5, [0, 1, -11], 0.7, '#ffc43d')
    const pmrem = new PMREMGenerator(this.renderer)
    this.scene.environment = pmrem.fromScene(studio, 0.025).texture
    pmrem.dispose()

    const key = new DirectionalLight('#ffffff', 2.4)
    key.position.set(-4, 7, 6)
    key.castShadow = true
    key.shadow.mapSize.set(1024, 1024)
    key.shadow.radius = 6
    key.shadow.bias = -0.0008
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 })
    this.scene.add(key)
  }

  private add(parent: Group, geometry: BufferGeometry, material: Material, y = 0) {
    const mesh = new Mesh(geometry, material)
    mesh.position.y = y
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }

  private buildLetter() {
    const glyphs = GLYPHS.filter((g) => g.row === 0)
    const [x0, y0] = glyphs[0].box
    const x1 = glyphs[1].box[2]
    const y1 = glyphs[0].box[3]
    const scale = LETTER_HEIGHT / (y1 - y0)
    const markup = `<svg xmlns="http://www.w3.org/2000/svg">${glyphs.map((g) => `<path fill-rule="evenodd" d="${g.d}"/>`).join('')}</svg>`
    const paths: ShapePath[] = new SVGLoader().parse(markup).paths
    for (const path of paths) {
      for (const shape of path.toShapes()) {
        const geometry = new ExtrudeGeometry(shape, { depth: 38, bevelEnabled: true, bevelThickness: 3, bevelSize: 2.2, bevelOffset: -2.2, bevelSegments: 5, curveSegments: 28 })
        geometry.translate(-(x0 + x1) / 2, -y1, -19)
        geometry.scale(scale, -scale, scale)
        // mirroring in Y flips the winding: flip it back so faces point outward
        const index = geometry.getAttribute('position')
        for (let i = 0; i < index.count; i += 3) {
          for (const name of ['position', 'normal', 'uv']) {
            const a = geometry.getAttribute(name)
            for (let c = 0; c < a.itemSize; c++) {
              const b = a.getComponent(i + 1, c)
              a.setComponent(i + 1, c, a.getComponent(i + 2, c))
              a.setComponent(i + 2, c, b)
            }
          }
        }
        this.add(this.letter, flattenFaces(toCreasedNormals(geometry, Math.PI / 5)), this.gold)
      }
    }
    this.rig.add(this.letter)
  }

  private buildPress() {
    const steel = new MeshStandardMaterial({ color: '#17171a', metalness: 1, roughness: 0.34 })
    const chrome = new MeshStandardMaterial({ color: '#5c5c61', metalness: 1, roughness: 0.16 })
    const rubber = new MeshStandardMaterial({ color: '#0c0c0d', metalness: 0.2, roughness: 0.6 })
    const turned = (points: [number, number][]) => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), 96)

    // ram: a turned head on a chrome piston, hanging from above the frame
    this.add(this.ram, turned([[0, 0], [1.18, 0], [1.26, 0.07], [1.26, 0.34], [1.2, 0.4], [1.2, 0.46], [1.26, 0.52], [1.26, 0.66], [1.16, 0.76], [0.78, 0.82], [0.72, 0.94], [0.72, 1.2], [0.62, 1.28], [0, 1.28]]), steel)
    this.add(this.ram, turned([[1.19, 0.4], [1.225, 0.405], [1.225, 0.455], [1.19, 0.46]]), this.gold)
    this.add(this.ram, new CylinderGeometry(0.46, 0.46, 7, 64), chrome, 4.7)
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 + 0.2
      const bolt = this.add(this.ram, new CylinderGeometry(0.065, 0.065, 0.09, 6), chrome, 0.83)
      bolt.position.set(Math.cos(angle) * 0.96, 0.82, Math.sin(angle) * 0.96)
    }
    for (const side of [-1, 1]) {
      const hose = new CatmullRomCurve3([new Vector3(side * 0.68, 1.06, 0.1), new Vector3(side * 1.35, 1.2, 0.25), new Vector3(side * 1.75, 2.1, 0.1), new Vector3(side * 1.2, 3.3, -0.2), new Vector3(side * 1.6, 6, -0.4)])
      this.add(this.ram, new TubeGeometry(hose, 90, 0.105, 14), rubber)
      for (let i = 1; i < 46; i++) {
        const at = hose.getPointAt(i / 62)
        const ring = this.add(this.ram, new CylinderGeometry(0.135, 0.135, 0.035, 20), rubber)
        ring.position.copy(at)
        ring.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), hose.getTangentAt(i / 62))
      }
    }
    this.rig.add(this.ram)

    // die: the block the letter stands on
    const die = new Group()
    this.add(die, turned([[0, -1.5], [1.84, -1.5], [1.84, -0.5], [1.78, -0.42], [1.46, -0.36], [1.46, -0.3], [1.56, -0.24], [1.56, -0.06], [1.5, 0], [0, 0]]), steel)
    this.add(die, turned([[1.45, -0.36], [1.49, -0.355], [1.49, -0.305], [1.45, -0.3]]), this.gold)
    this.rig.add(die)
  }

  private buildSparks() {
    const material = new MeshBasicMaterial({ color: new Color('#ffc43d').multiplyScalar(2.4), blending: AdditiveBlending, transparent: true, depthWrite: false })
    const mesh = new InstancedMesh(new BoxGeometry(0.016, 0.016, 1), material, SPARKS)
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    mesh.frustumCulled = false
    this.dummy.scale.setScalar(0)
    this.dummy.updateMatrix()
    for (let i = 0; i < SPARKS; i++) {
      mesh.setMatrixAt(i, this.dummy.matrix)
      this.pool.push({ position: new Vector3(), velocity: new Vector3(), life: 0, span: 1 })
    }
    this.rig.add(mesh)
    return mesh
  }

  resize(width: number, height: number) {
    this.renderer.setSize(width, height, false)
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    const worldWidth = 2 * DISTANCE * Math.tan(MathUtils.degToRad(FOV / 2)) * this.camera.aspect
    this.narrow = width < 1024
    const portrait = width < height
    this.rig.position.x = portrait ? 0 : worldWidth * 0.2
    this.rig.position.y = portrait ? -0.78 : -0.42
    this.rig.scale.setScalar(portrait ? Math.min(0.88, worldWidth / 3.5) : 1.04)
    if (!this.frame) this.render(0)
  }

  point(x: number, y: number) {
    this.aim.set(x, y)
  }

  setScroll(progress: number) {
    this.scroll = progress
  }

  strike() {
    if (!this.landed) return
    this.landed = false
    this.strikeAt = this.clock
  }

  start() {
    if (this.frame) return
    this.last = performance.now()
    const loop = (now: number) => {
      this.frame = requestAnimationFrame(loop)
      const elapsed = (now - this.last) / 1000
      const delta = Math.min(elapsed, 0.1)
      this.last = now
      this.adapt(elapsed)
      this.render(delta)
    }
    this.frame = requestAnimationFrame(loop)
  }

  /** Trades resolution for frame rate when a device cannot keep up. */
  private adapt(elapsed: number) {
    this.slowness += ((elapsed > 0.03 && elapsed < 1 ? 1 : 0) - this.slowness) * 0.06
    if (this.slowness < 0.7 || this.ratio <= 0.75) return
    this.ratio = Math.max(0.75, this.ratio * 0.75)
    this.renderer.setPixelRatio(this.ratio)
    this.slowness = 0
  }

  stop() {
    cancelAnimationFrame(this.frame)
    this.frame = 0
  }

  private impact() {
    this.heat = 1
    this.shake = 1
    this.squash.speed = 7.5
    for (const spark of this.pool) {
      const angle = Math.random() * Math.PI * 2
      const speed = 2.5 + Math.random() * 7
      spark.position.set(Math.cos(angle) * 0.7, LETTER_HEIGHT * (Math.random() < 0.7 ? 0.86 : 0.05), Math.sin(angle) * 0.45)
      spark.velocity.set(Math.cos(angle) * speed, 0.6 + Math.random() * 3.6, Math.sin(angle) * speed * 0.7)
      spark.span = 0.45 + Math.random() * 0.85
      spark.life = spark.span
    }
    this.onImpact()
  }

  /** Ram height above the letter through one strike. */
  private ramGap() {
    const rest = 0.25 + (this.still ? 0 : Math.sin(this.clock * 0.9) * 0.035)
    if (this.strikeAt < 0) return 3.4 // parked out of frame until the first strike
    const t = this.clock - this.strikeAt
    const drop = 0.2
    const hold = 0.16
    if (t < drop) return MathUtils.lerp(this.heat > 0 || this.strikeAt > 1.2 ? rest : 3.4, 0, Math.pow(t / drop, 3))
    if (!this.landed) {
      this.landed = true
      this.impact()
    }
    if (t < drop + hold) return 0
    return MathUtils.lerp(0, rest, 1 - Math.pow(1 - Math.min((t - drop - hold) / 1.5, 1), 4))
  }

  private render(delta: number) {
    this.clock += delta
    this.pointer.lerp(this.aim, 1 - Math.exp(-delta * 4.5))

    // spring for the squash, slow decay for the heat
    // (fixed steps keep the spring steady when frames are slow)
    const steps = Math.max(1, Math.ceil(delta * 120))
    for (let i = 0; i < steps; i++) {
      this.squash.speed += ((-260 * this.squash.value - 13 * this.squash.speed) * delta) / steps
      this.squash.value += (this.squash.speed * delta) / steps
    }
    this.heat *= Math.exp(-delta * 1.35)
    this.shake *= Math.exp(-delta * 7)

    const gap = this.ramGap()
    const press = MathUtils.clamp(this.squash.value, -0.25, 0.4)
    this.letter.scale.set(1 + press * 0.35, 1 - press * 0.55, 1 + press * 0.5)
    this.letter.rotation.y = this.pointer.x * 0.5 - 0.24 + (this.still ? 0 : Math.sin(this.clock * 0.45) * 0.1) + this.scroll * 2.6
    this.gold.emissiveIntensity = this.heat * 0.85
    this.ram.position.y = LETTER_HEIGHT * this.letter.scale.y + 0.02 + gap + this.scroll * 3.2
    this.ram.rotation.y = this.pointer.x * 0.12

    this.rig.rotation.x = 0.1 - this.pointer.y * 0.05
    this.rig.rotation.y = this.pointer.x * 0.08
    const wobble = this.shake * 0.09
    this.camera.position.set(Math.sin(this.clock * 71) * wobble, 0.15 + Math.cos(this.clock * 83) * wobble - this.scroll * 1.1, DISTANCE - this.scroll * (this.narrow ? 1 : 2.4))

    this.updateSparks(delta)
    this.renderer.render(this.scene, this.camera)
  }

  private updateSparks(delta: number) {
    if (!this.pool.some((s) => s.life > 0)) return void (this.sparks.visible = false)
    this.sparks.visible = true
    const { dummy } = this
    const ahead = new Vector3()
    this.pool.forEach((spark, i) => {
      spark.life -= delta
      const left = Math.max(spark.life / spark.span, 0)
      spark.velocity.y -= 9.5 * delta
      spark.velocity.multiplyScalar(Math.exp(-delta * 1.1))
      spark.position.addScaledVector(spark.velocity, delta)
      if (spark.position.y < 0.02 && Math.hypot(spark.position.x, spark.position.z) < 1.5) {
        spark.position.y = 0.02
        spark.velocity.y = Math.abs(spark.velocity.y) * 0.45
      }
      dummy.position.copy(spark.position)
      dummy.lookAt(ahead.copy(spark.position).add(spark.velocity).applyMatrix4(this.rig.matrixWorld))
      dummy.scale.set(left, left, spark.velocity.length() * 0.055 * left)
      dummy.updateMatrix()
      this.sparks.setMatrixAt(i, dummy.matrix)
    })
    this.sparks.instanceMatrix.needsUpdate = true
  }

  dispose() {
    this.stop()
    this.scene.traverse((object) => {
      if (!(object instanceof Mesh)) return
      object.geometry.dispose()
      for (const material of [object.material].flat()) material.dispose()
    })
    this.scene.environment?.dispose()
    this.renderer.dispose()
  }
}
