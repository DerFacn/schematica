// On-screen manipulator (like in Autodesk tools): arrows to drag along X / Y / Z, rings to
// turn around them, and (for a box selection) handles on its six faces to grow or shrink it,
// like in Blender. It snaps to whole blocks and to angle steps; the owner decides what moves.
import * as THREE from 'three';

const COLORS = ['#ff5a5a', '#5fd35a', '#4f9bff'];
const HOT = '#ffd43b';
// in-plane basis per axis, u × v = axis (so the angle grows right-handed)
const BASIS = [[1, 2], [2, 0], [0, 1]];
const V = i => new THREE.Vector3(...[0, 1, 2].map(k => +(k === i)));

export class Gizmo {
  /**
   * view: Renderer. Callbacks: onMove(axis, steps), onRotate(axis, steps), onResize(axis, side, steps),
   * onEnd(), angleStep() -> degrees.
   */
  constructor(view, cb) {
    this.view = view; this.cb = cb;
    this.mode = 'move';            // 'move' | 'rotate' | 'size' | 'off'
    this.root = new THREE.Group(); this.root.visible = false;
    view.scene.add(this.root);
    this.parts = [];               // { mesh, kind, axis, mats }
    this.moveG = new THREE.Group(); this.rotG = new THREE.Group();
    this.root.add(this.moveG, this.rotG);
    const mat = c => new THREE.MeshBasicMaterial({ color: c, depthTest: false, depthWrite: false, transparent: true, opacity: 0.95 });
    const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthTest: false, depthWrite: false });
    for (let a = 0; a < 3; a++) {
      // arrows both ways along the axis (built along +Y, then turned onto the axis)
      const arrow = new THREE.Group(); const mats = [];
      for (const dir of [1, -1]) {
        const m1 = mat(COLORS[a]), m2 = mat(COLORS[a]); mats.push(m1, m2);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 8), m1); shaft.position.y = dir * 0.55;
        const head = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 18), m2); head.position.y = dir * 1.06;
        if (dir < 0) head.rotation.x = Math.PI;
        arrow.add(shaft, head);
      }
      const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.5, 8), hitMat); arrow.add(hit);
      if (a === 0) arrow.rotation.z = -Math.PI / 2; else if (a === 2) arrow.rotation.x = Math.PI / 2;
      arrow.traverse(o => { o.renderOrder = 20; });
      this.moveG.add(arrow);
      this.parts.push({ hit, kind: 'move', axis: a, mats });
      // ring around the axis (a torus lies in XY, i.e. around Z)
      const rm = mat(COLORS[a]);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.025, 8, 72), rm);
      const rhit = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.13, 6, 48), hitMat);
      const rg = new THREE.Group(); rg.add(ring, rhit);
      if (a === 0) rg.rotation.y = Math.PI / 2; else if (a === 1) rg.rotation.x = Math.PI / 2;
      rg.traverse(o => { o.renderOrder = 20; });
      this.rotG.add(rg);
      this.parts.push({ hit: rhit, kind: 'rotate', axis: a, mats: [rm] });
    }
    // size handles: a short stem with a cube on the middle of each face of the box (built along +Y,
    // then turned to point out of the face). They live in world space, not under root: they follow the box.
    this.sizeG = new THREE.Group(); this.sizeG.visible = false; view.scene.add(this.sizeG);
    this.handles = []; this.box = null;
    for (let a = 0; a < 3; a++) for (const side of [1, -1]) {
      const m = mat(COLORS[a]), g = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), m); stem.position.y = 0.21;
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), m); cube.position.y = 0.5;
      const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.8, 8), hitMat); hit.position.y = 0.38;
      g.add(stem, cube, hit);
      g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V(a).multiplyScalar(side));
      g.traverse(o => { o.renderOrder = 21; });
      this.sizeG.add(g);
      const part = { hit, kind: 'size', axis: a, side, mats: [m], g };
      this.parts.push(part); this.handles.push(part);
    }
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), mat('#ffffff')); dot.renderOrder = 20; this.root.add(dot);
    this.hot = null; this.drag = null;
    this.setMode('move');

    const dom = view.renderer.domElement, host = dom.parentElement;
    host.addEventListener('pointerdown', e => this.down(e), true);   // capture: before tools and camera
    dom.addEventListener('pointermove', e => { if (!this.drag) this.hover(e); });
    window.addEventListener('pointermove', e => this.dragMove(e));
    window.addEventListener('pointerup', () => this.up());
  }

  setMode(m) {
    this.mode = m;
    this.moveG.visible = m === 'move'; this.rotG.visible = m === 'rotate';
    this.sizeG.visible = m === 'size' && !!this.box;
  }
  /** the box whose faces get size handles ({min, max} in blocks), or null */
  setBox(b) {
    this.box = b;
    this.sizeG.visible = this.mode === 'size' && !!b;
    if (!b) return;
    const c = b.min.map((m, i) => (m + b.max[i] + 1) / 2);
    for (const h of this.handles) {
      const p = c.slice(); p[h.axis] = h.side > 0 ? b.max[h.axis] + 1 : b.min[h.axis];
      h.g.position.set(p[0], p[1], p[2]);
    }
  }
  /** centre point in world coords, or null to hide */
  setTarget(c) {
    const show = !!c && this.mode !== 'off';
    if (!this.drag) { this.root.visible = show; if (c) this.root.position.set(c[0], c[1], c[2]); }
    else if (c) this.root.position.set(c[0], c[1], c[2]);
    this.hasTarget = !!c;
  }
  /** keep a constant size on screen */
  frame() {
    if (this.sizeG.visible) for (const h of this.handles) h.g.scale.setScalar(Math.max(0.5, this.view.camera.position.distanceTo(h.g.position) * 0.1));
    if (!this.root.visible) return;
    const d = this.view.camera.position.distanceTo(this.root.position);
    this.root.scale.setScalar(Math.max(0.5, d * 0.12));
  }

  pick(e) {
    if (this.mode === 'size' ? !this.sizeG.visible : !this.root.visible || this.mode === 'off') return null;
    this.root.updateMatrixWorld(true); this.sizeG.updateMatrixWorld(true);
    const ray = this.view.rayAt(e.clientX, e.clientY);
    const hits = ray.intersectObjects(this.parts.filter(p => p.kind === this.mode).map(p => p.hit), false);
    return hits.length ? this.parts.find(p => p.hit === hits[0].object) : null;
  }
  highlight(p) {
    if (this.hot === p) return;
    if (this.hot) this.hot.mats.forEach(m => m.color.set(COLORS[this.hot.axis]));
    this.hot = p;
    if (p) p.mats.forEach(m => m.color.set(HOT));
    this.view.renderer.domElement.style.cursor = p ? (p.kind === 'rotate' ? 'alias' : 'grab') : '';
  }
  hover(e) { this.highlight(this.pick(e)); }

  down(e) {
    if (e.button !== 0) return;
    const p = this.pick(e); if (!p) return;
    e.stopPropagation(); e.preventDefault();
    const ray = this.view.rayAt(e.clientX, e.clientY).ray;
    const o = (p.kind === 'size' ? p.g.position : this.root.position).clone(), axis = V(p.axis);
    this.drag = { p, o, axis, done: 0 };
    if (p.kind === 'move' || p.kind === 'size') { this.drag.t0 = this.axisParam(ray); if (this.drag.t0 === null) { this.drag = null; return; } }
    else { this.drag.a0 = this.angle(ray); this.drag.acc = 0; this.drag.last = this.drag.a0; if (this.drag.a0 === null) { this.drag = null; return; } }
    this.highlight(p);
  }
  dragMove(e) {
    const d = this.drag; if (!d) return;
    const ray = this.view.rayAt(e.clientX, e.clientY).ray;
    if (d.p.kind === 'move' || d.p.kind === 'size') {
      const t = this.axisParam(ray); if (t === null) return;
      const steps = Math.round(t - d.t0);
      if (steps === d.done) return;
      if (d.p.kind === 'move') this.cb.onMove(d.p.axis, steps - d.done);
      else this.cb.onResize?.(d.p.axis, d.p.side, steps - d.done);
      d.done = steps;
    } else {
      const a = this.angle(ray); if (a === null) return;
      let da = a - d.last; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
      d.acc += da; d.last = a;
      const step = this.cb.angleStep() * Math.PI / 180;
      const steps = Math.round(d.acc / step);
      if (steps !== d.done) { this.cb.onRotate(d.p.axis, steps - d.done); d.done = steps; }
    }
  }
  up() { if (!this.drag) return; this.drag = null; this.cb.onEnd?.(); }

  /** parameter along the drag axis of the point closest to the mouse ray */
  axisParam(ray) {
    const { o, axis } = this.drag;
    const w0 = o.clone().sub(ray.origin), b = axis.dot(ray.direction);
    const den = 1 - b * b; if (den < 1e-4) return null;
    return (b * ray.direction.dot(w0) - axis.dot(w0)) / den;
  }
  /** right-handed angle of the mouse ray hit on the plane of the ring */
  angle(ray) {
    const { o, axis, p } = this.drag;
    const den = axis.dot(ray.direction); if (Math.abs(den) < 1e-3) return null;
    const s = axis.dot(o.clone().sub(ray.origin)) / den;
    const q = ray.origin.clone().addScaledVector(ray.direction, s).sub(o);
    const [u, v] = BASIS[p.axis];
    return Math.atan2(q.getComponent(v), q.getComponent(u));
  }
}
