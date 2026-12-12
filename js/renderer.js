import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { key, unkey } from './voxels.js';
import { blockColor } from './blocks.js';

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
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.1, 5000);
    this.camera.position.set(30, 28, 38);

    const ctl = this.controls = new OrbitControls(this.camera, r.domElement);
    ctl.mouseButtons = { LEFT: null, MIDDLE: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.ROTATE };
    ctl.enableDamping = true; ctl.dampingFactor = 0.15;
    ctl.screenSpacePanning = true;
    ctl.target.set(0, 0, 0);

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
    const g = new THREE.GridHelper(n, n, '#3d4655', '#2c323c');
    g.position.y = 0.001;
    this.groundGroup.add(g);
    const g16 = new THREE.GridHelper(n, n / 16, '#56657a', '#56657a');
    g16.position.y = 0.002; this.groundGroup.add(g16);
    const axes = new THREE.AxesHelper(6); axes.position.y = 0.01; this.groundGroup.add(axes);
  }
  setGridSize(n) { this.gridSize = Math.max(16, Math.round(n / 16) * 16); this.buildGround(); }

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
    const solid = (x, y, z) => this.visible(y) && map.has(key(x, y, z));
    for (const [k, p] of map) {
      const [x, y, z] = unkey(k);
      if (!this.visible(y)) continue;
      if (!only && solid(x + 1, y, z) && solid(x - 1, y, z) && solid(x, y + 1, z) && solid(x, y - 1, z) && solid(x, y, z + 1) && solid(x, y, z - 1)) continue;
      let arr = byPal.get(p); if (!arr) byPal.set(p, arr = []);
      arr.push(x, y, z);
    }
    const mtx = new THREE.Matrix4();
    for (const [p, arr] of byPal) {
      const n = arr.length / 3;
      const mat = new THREE.MeshLambertMaterial({ color: new THREE.Color(blockColor(this.grid.palette[p])), map: this.texture });
      const mesh = new THREE.InstancedMesh(this.geom, mat, n);
      for (let i = 0; i < n; i++) { mtx.makeTranslation(arr[i * 3] + 0.5, arr[i * 3 + 1] + 0.5, arr[i * 3 + 2] + 0.5); mesh.setMatrixAt(i, mtx); }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      this.blockGroup.add(mesh);
      this.meshes.push({ mesh, coords: Int32Array.from(arr) });
    }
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
  pick(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    const ray = new THREE.Raycaster(); ray.setFromCamera(ndc, this.camera);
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
      return { block: b, place: [b[0] + nn[0], b[1] + nn[1], b[2] + nn[2]], normal: nn };
    }
    const p = new THREE.Vector3();
    if (ray.ray.intersectPlane(this.groundPlane, p)) {
      const x = Math.floor(p.x), z = Math.floor(p.z), gy = this.groundY || 0;
      return { block: null, place: [x, gy, z], normal: [0, 1, 0], ground: [x, gy - 1, z] };
    }
    return null;
  }

  frame(bounds) {
    const b = bounds || this.grid.bounds();
    if (!b) { this.controls.target.set(0, 0, 0); this.camera.position.set(30, 28, 38); return; }
    const c = new THREE.Vector3((b.min[0] + b.max[0] + 1) / 2, (b.min[1] + b.max[1] + 1) / 2, (b.min[2] + b.max[2] + 1) / 2);
    const size = Math.max(b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]) + 1;
    this.controls.target.copy(c);
    const dir = this.camera.position.clone().sub(this.controls.target).normalize();
    if (!isFinite(dir.x)) dir.set(1, 0.8, 1).normalize();
    this.camera.position.copy(c).addScaledVector(dir, size * 1.8 + 10);
  }

  view(name) {
    const t = this.controls.target, d = this.camera.position.distanceTo(t);
    const dirs = { top: [0, 1, 0.0001], front: [0, 0, 1], side: [1, 0, 0], iso: [1, 0.8, 1] };
    const v = new THREE.Vector3(...dirs[name]).normalize();
    this.camera.position.copy(t).addScaledVector(v, d);
  }

  /** camera-relative horizontal axes snapped to world X/Z: { fwd:[x,0,z], right:[x,0,z] } */
  horizontalAxes() {
    const d = this.controls.target.clone().sub(this.camera.position);
    let fwd;
    if (Math.abs(d.x) > Math.abs(d.z)) fwd = [Math.sign(d.x), 0, 0]; else fwd = [0, 0, Math.sign(d.z) || -1];
    const right = [-fwd[2], 0, fwd[0]];
    return { fwd, right };
  }

  render() {
    if (this.dirty) this.rebuild();
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
