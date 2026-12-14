import * as THREE from 'three';
import { OrbitRig, FirstPerson } from './controls.js';
import { key, unkey } from './voxels.js';
import { blockColor } from './blocks.js';
import { procFaces } from './proctex.js';
import { geometryFor, isFullCube, modelKind, connectGroup, parseId } from './models.js';

function makeBlockTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 32, 32);
  g.fillStyle = 'rgba(0,0,0,0.06)';
  for (let i = 0; i < 40; i++) g.fillRect((Math.random() * 30) | 0, (Math.random() * 30) | 0, 2, 2);
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2; g.strokeRect(1, 1, 30, 30);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** turn the face textures by the block state: furnace fronts follow "facing", logs lie along "axis" */
function orientFaces(faces, id) {
  const { props } = parseId(id);
  let f = faces;
  if (props.axis === 'x') f = [f[2], f[3], f[0], f[1], f[4], f[5]];
  else if (props.axis === 'z') f = [f[0], f[1], f[4], f[5], f[2], f[3]];
  const at = { south: 4, north: 5, east: 0, west: 1 }[props.facing];
  if (at !== undefined && at !== 4 && f[4] !== f[0] && modelKind(id) === 'cube') { f = f.slice(); [f[4], f[at]] = [f[at], f[4]]; }
  return f;
}

export class Renderer {
  constructor(container, grid) {
    this.container = container;
    this.grid = grid;
    this.sliceY = Infinity;
    this.sliceOnly = false;
    this.meshes = [];   // {mesh, coords:Int32Array}
    this.dirty = true;

    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(r.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#1d2128');
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.2, 60000);
    this.camera.position.set(22, 30, 28);

    this.controls = new OrbitRig(this.camera, r.domElement, (x, y) => this.pickPoint(x, y));
    this.packs = null;  // TexturePacks, set by main
    this.procTextures = localStorage.getItem('schematica.procTex') !== '0';  // built-in drawn textures
    this.fp = new FirstPerson(this.camera, r.domElement,
      (x, y, z) => grid.map.has(key(x, y, z)) || y < this.fpFloor,
      saved => { this.controls.enabled = true; this.camera.position.copy(saved.pos); this.controls.update(); this.onFpExit?.(); });
    this.clock = new THREE.Clock();

    this.scene.add(new THREE.HemisphereLight('#ffffff', '#555566', 1.6));
    const sun = new THREE.DirectionalLight('#ffffff', 1.4); sun.position.set(0.6, 1, 0.35);
    this.scene.add(sun);

    this.texture = makeBlockTexture();
    this.geom = new THREE.BoxGeometry(1, 1, 1);
    this.blockGroup = new THREE.Group(); this.scene.add(this.blockGroup);

    // ground
    this.gridSize = 128;
    this.groundGroup = new THREE.Group(); this.scene.add(this.groundGroup);
    this.buildGround();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    // hover box
    const boxEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 1.02, 1.02));
    this.hover = new THREE.LineSegments(boxEdges, new THREE.LineBasicMaterial({ color: '#ffffff' }));
    this.hover.visible = false; this.scene.add(this.hover);
    this.hoverFace = new THREE.Mesh(new THREE.BoxGeometry(1.01, 1.01, 1.01),
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.15, depthWrite: false }));
    this.hoverFace.visible = false; this.scene.add(this.hoverFace);

    // selection
    this.selBox = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)),
      new THREE.LineBasicMaterial({ color: '#ffb02e' }));
    this.selFill = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial({ color: '#ffb02e', transparent: true, opacity: 0.08, depthWrite: false }));
    this.selBox.visible = this.selFill.visible = false;
    this.scene.add(this.selBox, this.selFill);

    // ghost preview
    this.ghost = null;
    this.ghostMat = new THREE.MeshLambertMaterial({ color: '#4fc3ff', transparent: true, opacity: 0.45, depthWrite: false });

    grid.onChange(() => { this.dirty = true; });
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(container);
    this.resize();
    const loop = () => { requestAnimationFrame(loop); this.render(); };
    loop();
  }

  buildGround() {
    this.groundGroup.clear();
    const n = this.gridSize;
    // one quad, lines drawn in the shader: 1-block lines fade out when they get denser than a few pixels,
    // chunk (16) and region (256) lines take over — the grid adapts to the zoom level like in CAD tools
    if (!this.gridMat) this.gridMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { c1: { value: new THREE.Vector3(0x3d / 255, 0x46 / 255, 0x55 / 255) }, c16: { value: new THREE.Vector3(0x5a / 255, 0x6a / 255, 0x80 / 255) }, c256: { value: new THREE.Vector3(0x7a / 255, 0x8c / 255, 0xa6 / 255) } },
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec3 vW; uniform vec3 c1, c16, c256;
        float gl(vec2 p, float s){ vec2 q = p / s; vec2 w = fwidth(q); vec2 g = abs(fract(q - 0.5) - 0.5) / max(w, vec2(1e-6)); return 1.0 - min(min(g.x, g.y), 1.0); }
        void main(){
          vec2 p = vW.xz;
          float px = max(length(vec2(dFdx(p.x), dFdy(p.x))), length(vec2(dFdx(p.y), dFdy(p.y)))); // blocks per pixel
          float a1 = gl(p, 1.0) * (1.0 - smoothstep(0.12, 0.33, px)) * 0.6;
          float a16 = gl(p, 16.0) * (1.0 - smoothstep(2.0, 5.0, px)) * 0.85;
          float a256 = gl(p, 256.0) * 0.9;
          vec3 col = c1; float a = a1;
          if (a16 > a) { col = c16; a = a16; }
          if (a256 > a) { col = c256; a = a256; }
          if (a < 0.02) discard;
          gl_FragColor = vec4(col, a);
        }`,
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(n, n), this.gridMat);
    plane.rotation.x = -Math.PI / 2; plane.position.y = 0.001; plane.renderOrder = -1;
    this.groundGroup.add(plane);
    const axes = new THREE.AxesHelper(6); axes.position.y = 0.01; this.groundGroup.add(axes);
  }
  setGridSize(n) { this.gridSize = Math.max(16, Math.round(n / 16) * 16); this.buildGround(); }
  /** grow (or shrink back) the ground grid so it always covers the model plus a margin */
  fitGrid(maxAbs) {
    const need = Math.max(128, Math.ceil((maxAbs + 24) / 32) * 64);
    if (need !== this.gridSize) { this.gridSize = need; this.buildGround(); }
  }

  resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }

  setSlice(y, only) {
    this.sliceY = y; this.sliceOnly = only; this.dirty = true;
    // when working on a single layer, the click plane and grid move to that layer
    this.groundY = only && isFinite(y) ? y : 0;
    this.groundPlane.constant = -this.groundY;
    this.groundGroup.position.y = this.groundY;
  }

  visible(y) { return this.sliceOnly ? y === this.sliceY : y <= this.sliceY; }

  rebuild() {
    this.dirty = false;
    for (const m of this.meshes) { m.mesh.dispose(); this.blockGroup.remove(m.mesh); }
    this.meshes = [];
    const map = this.grid.map;
    const byPal = new Map();
    const S = this.sliceY, only = this.sliceOnly;
    const pal = this.grid.palette;
    const full = pal.map(id => isFullCube(id)), group = pal.map(id => connectGroup(id));
    // only full cubes hide their neighbours (a stair or a fence next to a block leaves it visible)
    const solid = (x, y, z) => { if (!this.visible(y)) return false; const q = map.get(key(x, y, z)); return q !== undefined && full[q]; };
    const joins = (g, x, y, z) => { const q = map.get(key(x, y, z)); return q !== undefined && this.visible(y) && (full[q] || group[q] === g || (g === 'fence' && group[q] === 'fence')); };
    let maxAbs = 0;
    for (const [k, p] of map) {
      const [x, y, z] = unkey(k);
      const ax = x < 0 ? -x - 1 : x + 1, az = z < 0 ? -z - 1 : z + 1;
      if (ax > maxAbs) maxAbs = ax; if (az > maxAbs) maxAbs = az;
      if (!this.visible(y)) continue;
      if (!only && solid(x + 1, y, z) && solid(x - 1, y, z) && solid(x, y + 1, z) && solid(x, y - 1, z) && solid(x, y, z + 1) && solid(x, y, z - 1)) continue;
      // fences, walls and panes: one mesh per palette entry + set of connected sides
      let gk = p;
      const g = group[p];
      if (g) gk = p + '|' + ((joins(g, x, y, z - 1) ? 1 : 0) | (joins(g, x + 1, y, z) ? 2 : 0) | (joins(g, x, y, z + 1) ? 4 : 0) | (joins(g, x - 1, y, z) ? 8 : 0));
      let arr = byPal.get(gk); if (!arr) byPal.set(gk, arr = []);
      arr.push(x, y, z);
    }
    this.fitGrid(maxAbs);
    const mtx = new THREE.Matrix4();
    for (const [gk, arr] of byPal) {
      const n = arr.length / 3;
      const [p, mask] = String(gk).split('|').map(Number), id = pal[p];
      const mesh = new THREE.InstancedMesh(geometryFor(id, mask || 0) || this.geom, this.materialFor(id), n);
      for (let i = 0; i < n; i++) { mtx.makeTranslation(arr[i * 3] + 0.5, arr[i * 3 + 1] + 0.5, arr[i * 3 + 2] + 0.5); mesh.setMatrixAt(i, mtx); }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      this.blockGroup.add(mesh);
      this.meshes.push({ mesh, coords: Int32Array.from(arr) });
    }
  }

  /** material (or 6 face materials) for a block id; cached, rebuilt when packs change */
  materialFor(id) {
    if (!this.matCache) this.matCache = new Map();
    let m = this.matCache.get(id);
    if (m) return m;
    const faces = this.packs?.faces(id) || (this.procTextures ? procFaces(id) : null);
    if (faces) {
      const mk = t => new THREE.MeshLambertMaterial({
        map: t.texture, color: t.tint || '#ffffff',
        transparent: t.alpha === 'blend', alphaTest: t.alpha === 'cutout' ? 0.5 : 0, depthWrite: t.alpha !== 'blend',
      });
      const f = orientFaces(faces, id);
      const uniq = new Map(); m = f.map(t => { if (!uniq.has(t)) uniq.set(t, mk(t)); return uniq.get(t); });
      if (modelKind(id) !== 'cube') m.forEach(x => { x.side = THREE.DoubleSide; });
    } else m = new THREE.MeshLambertMaterial({ color: new THREE.Color(blockColor(id)), map: this.texture });
    this.matCache.set(id, m);
    return m;
  }
  clearMaterials() {
    for (const m of this.matCache?.values() || []) (Array.isArray(m) ? m : [m]).forEach(x => x.dispose());
    this.matCache = new Map(); this.dirty = true;
  }

  /** positions: flat Int32Array/Array [x,y,z,...]; mode 'add'|'sub'|'other' */
  setGhost(positions, color = '#4fc3ff') {
    if (this.ghost) { this.scene.remove(this.ghost); this.ghost.dispose(); this.ghost = null; }
    if (!positions || !positions.length) return;
    const n = positions.length / 3;
    this.ghostMat.color.set(color);
    const mesh = new THREE.InstancedMesh(this.geom, this.ghostMat, n);
    const mtx = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { mtx.makeTranslation(positions[i * 3] + 0.5, positions[i * 3 + 1] + 0.5, positions[i * 3 + 2] + 0.5); mesh.setMatrixAt(i, mtx); }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.renderOrder = 2;
    this.ghost = mesh; this.scene.add(mesh);
  }

  setSelection(box) {
    // block-mask selection (a picked figure): highlight the blocks themselves
    if (this.selMask) { this.scene.remove(this.selMask); this.selMask.dispose(); this.selMask = null; }
    if (box && box.mask && box.mask.size <= 400000) {
      if (!this.selMaskMat) this.selMaskMat = new THREE.MeshBasicMaterial({ color: '#ffb02e', transparent: true, opacity: 0.35, depthWrite: false });
      const mesh = new THREE.InstancedMesh(this.geom, this.selMaskMat, box.mask.size);
      const mtx = new THREE.Matrix4(); let i = 0;
      for (const k of box.mask) { const [x, y, z] = unkey(k); mtx.makeScale(1.06, 1.06, 1.06).setPosition(x + 0.5, y + 0.5, z + 0.5); mesh.setMatrixAt(i++, mtx); }
      mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere(); mesh.renderOrder = 3;
      this.selMask = mesh; this.scene.add(mesh);
    }
    // several areas (Ctrl+select): one outline + light fill per area
    if (!this.selParts) { this.selParts = new THREE.Group(); this.scene.add(this.selParts); }
    this.selParts.clear();
    if (box && box.parts) {
      this.selBox.visible = this.selFill.visible = false;
      for (const p of box.parts) {
        const sx = p.max[0] - p.min[0] + 1, sy = p.max[1] - p.min[1] + 1, sz = p.max[2] - p.min[2] + 1;
        for (const o of [new THREE.LineSegments(this.selBox.geometry, this.selBox.material), new THREE.Mesh(this.selFill.geometry, this.selFill.material)]) {
          o.scale.set(sx + 0.04, sy + 0.04, sz + 0.04);
          o.position.set(p.min[0] + sx / 2, p.min[1] + sy / 2, p.min[2] + sz / 2);
          this.selParts.add(o);
        }
      }
      this.selFill.material.opacity = 0.08;
      return;
    }
    if (!box) { this.selBox.visible = this.selFill.visible = false; return; }
    this.selFill.material.opacity = box.mask ? 0.0 : 0.08;
    const sx = box.max[0] - box.min[0] + 1, sy = box.max[1] - box.min[1] + 1, sz = box.max[2] - box.min[2] + 1;
    for (const o of [this.selBox, this.selFill]) {
      o.visible = true;
      o.scale.set(sx + 0.04, sy + 0.04, sz + 0.04);
      o.position.set(box.min[0] + sx / 2, box.min[1] + sy / 2, box.min[2] + sz / 2);
    }
  }

  setHover(pos, color = '#ffffff') {
    if (!pos) { this.hover.visible = this.hoverFace.visible = false; return; }
    this.hover.visible = this.hoverFace.visible = true;
    this.hover.material.color.set(color); this.hoverFace.material.color.set(color);
    this.hover.position.set(pos[0] + 0.5, pos[1] + 0.5, pos[2] + 0.5);
    this.hoverFace.position.copy(this.hover.position);
  }

  /** Returns {block:[x,y,z]|null, place:[x,y,z], normal:[nx,ny,nz]} or null */
  rayAt(clientX, clientY) {
    const ray = new THREE.Raycaster();
    if (clientX === null) { ray.setFromCamera(new THREE.Vector2(0, 0), this.camera); return ray; }  // screen centre
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, this.camera);
    return ray;
  }
  /** world point under the cursor (block surface or ground), for zoom/pan anchoring */
  pickPoint(clientX, clientY) {
    const ray = this.rayAt(clientX, clientY);
    let best = Infinity;
    for (const m of this.meshes) { const h = ray.intersectObject(m.mesh, false); if (h.length && h[0].distance < best) best = h[0].distance; }
    if (best < Infinity) return ray.ray.at(best, new THREE.Vector3());
    const p = new THREE.Vector3();
    // far ground hits (near the horizon) would make zoom / pan jump hundreds of blocks: ignore them
    const far = Math.max(250, 4 * this.camera.position.distanceTo(this.controls.target));
    if (ray.ray.intersectPlane(this.groundPlane, p) && p.distanceTo(this.camera.position) < far) return p;
    return null;
  }

  pick(clientX, clientY) {
    const ray = this.rayAt(clientX, clientY);
    let best = null;
    for (const m of this.meshes) {
      const hits = ray.intersectObject(m.mesh, false);
      if (hits.length && (!best || hits[0].distance < best.hit.distance)) best = { hit: hits[0], m };
    }
    if (best) {
      const i = best.hit.instanceId, c = best.m.coords;
      const b = [c[i * 3], c[i * 3 + 1], c[i * 3 + 2]];
      const n = best.hit.face.normal;
      const nn = [Math.round(n.x), Math.round(n.y), Math.round(n.z)];
      return { block: b, place: [b[0] + nn[0], b[1] + nn[1], b[2] + nn[2]], normal: nn, dist: best.hit.distance };
    }
    if (clientX === null) return null; // first-person: only blocks
    const p = new THREE.Vector3();
    if (ray.ray.intersectPlane(this.groundPlane, p)) {
      const x = Math.floor(p.x), z = Math.floor(p.z), gy = this.groundY || 0;
      return { block: null, place: [x, gy, z], normal: [0, 1, 0], ground: [x, gy - 1, z] };
    }
    return null;
  }

  /** fit the camera to bounds (default: the whole model); dir = optional view direction */
  frame(bounds, dir0) {
    const b = bounds || this.grid.bounds();
    if (!b) { this.controls.target.set(0, 0, 0); this.camera.position.set(22, 30, 28); this.controls.update(); return; }
    const c = new THREE.Vector3((b.min[0] + b.max[0] + 1) / 2, (b.min[1] + b.max[1] + 1) / 2, (b.min[2] + b.max[2] + 1) / 2);
    const size = Math.max(b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]) + 1;
    this.controls.target.copy(c);
    const dir = dir0 ? new THREE.Vector3(...dir0).normalize() : this.camera.position.clone().sub(this.controls.target).normalize();
    if (!isFinite(dir.x)) dir.set(1, 0.8, 1).normalize();
    this.camera.position.copy(c).addScaledVector(dir, size * 1.8 + 10);
    this.controls.update();
  }

  view(name) {
    const t = this.controls.target, d = this.camera.position.distanceTo(t);
    const dirs = { top: [0, 1, 0.0001], front: [0, 0, 1], side: [1, 0, 0], iso: [1, 0.8, 1] };
    const v = new THREE.Vector3(...dirs[name]).normalize();
    this.camera.position.copy(t).addScaledVector(v, d);
    this.controls.update();
  }

  /** camera-relative horizontal axes snapped to world X/Z: { fwd:[x,0,z], right:[x,0,z] } */
  horizontalAxes() {
    const d = this.controls.target.clone().sub(this.camera.position);
    let fwd;
    if (Math.abs(d.x) > Math.abs(d.z)) fwd = [Math.sign(d.x), 0, 0]; else fwd = [0, 0, Math.sign(d.z) || -1];
    const right = [-fwd[2], 0, fwd[0]];
    return { fwd, right };
  }

  /** walk mode: start at the orbit centre (on the ground / top of the floor there) */
  enterFirstPerson() {
    // you walk on the grid (blocks below it are underground), not on the lowest block of the model
    this.fpFloor = this.groundY || 0;
    const t = this.controls.target;
    const dir = t.clone().sub(this.camera.position); dir.y = 0;
    const yaw = Math.atan2(-dir.x, -dir.z);
    this.controls.enabled = false;
    this.fp.enter(new THREE.Vector3(Math.floor(t.x) + 0.5, this.fpFloor, Math.floor(t.z) + 0.5), yaw);
    this.setGhost(null);
  }

  /** ruler overlay: line segments (pairs of points), measured points and mid / quarter marks, drawn on top */
  setRuler(segs, points, marks, preview) {
    if (!this.rulerGroup) { this.rulerGroup = new THREE.Group(); this.rulerGroup.renderOrder = 10; this.scene.add(this.rulerGroup); }
    for (const o of this.rulerGroup.children) o.geometry?.dispose?.();
    this.rulerGroup.clear();
    const line = (arr, color, dashed) => {
      if (!arr.length) return;
      const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(arr.flat(), 3));
      const m = dashed ? new THREE.LineDashedMaterial({ color, dashSize: 0.4, gapSize: 0.25, depthTest: false, transparent: true })
        : new THREE.LineBasicMaterial({ color, depthTest: false, transparent: true });
      const l = new THREE.LineSegments(g, m); if (dashed) l.computeLineDistances(); l.renderOrder = 10; this.rulerGroup.add(l);
    };
    line(segs.flat(), '#ffd43b');
    if (preview) line(preview, '#ffd43b', true);
    const dots = (pts, size, color) => {
      if (!pts.length) return;
      const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(size, size, size), new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true }), pts.length);
      const m = new THREE.Matrix4(); pts.forEach((p, i) => { m.makeTranslation(p[0], p[1], p[2]); mesh.setMatrixAt(i, m); });
      mesh.renderOrder = 11; this.rulerGroup.add(mesh);
    };
    dots(points, 0.28, '#ffd43b');
    dots(marks, 0.2, '#4fc3ff');
  }
  /** world point -> pixel position inside the viewport (null when behind the camera) */
  toScreen(p) {
    const v = new THREE.Vector3(p[0], p[1], p[2]).project(this.camera);
    if (v.z > 1) return null;
    const w = this.renderer.domElement.clientWidth, h = this.renderer.domElement.clientHeight;
    return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h];
  }

  /** walk mode: the block under the crosshair, or the empty floor (the grid) within reach */
  fpPick(reach = 8) {
    const h = this.pick(null, null);
    const ray = this.rayAt(null, null).ray, p = new THREE.Vector3();
    const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(this.fpFloor || 0));
    if (ray.intersectPlane(floor, p)) {
      const d = p.distanceTo(ray.origin);
      if (d <= reach && (!h || d < h.dist)) {
        const x = Math.floor(p.x), z = Math.floor(p.z), y = this.fpFloor || 0;
        return { block: null, place: [x, y, z], normal: [0, 1, 0], dist: d };
      }
    }
    return h;
  }

  render() {
    if (this.dirty) this.rebuild();
    const dt = this.clock.getDelta();
    if (this.fp.active) { this.fp.update(dt); this.onFpFrame?.(); }
    this.onFrame?.();
    this.renderer.render(this.scene, this.camera);
  }
}
