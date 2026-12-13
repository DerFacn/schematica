// Camera controls.
//  OrbitRig     — editor camera: RMB orbit, MMB "grab" pan, wheel zoom towards the cursor.
//                 Speeds do not depend on the grid size or on where the orbit centre is:
//                 pan keeps the point under the cursor under the cursor, zoom moves towards it.
//                 Hold Shift to move faster.
//  FirstPerson  — walk through the build: WASD, Space, mouse look, collisions with blocks.
import * as THREE from 'three';

const _v = new THREE.Vector3(), _v2 = new THREE.Vector3();

export class OrbitRig {
  /** pickPoint(clientX, clientY) -> THREE.Vector3 | null : the world point under the cursor */
  constructor(camera, dom, pickPoint) {
    this.camera = camera; this.dom = dom; this.pickPoint = pickPoint;
    this.target = new THREE.Vector3();
    this.enabled = true;
    this.rotateSpeed = 0.9;   // full height drag ≈ 0.9 × 180°
    this.zoomStep = 0.9;      // distance factor per wheel notch
    this.fastFactor = 3;      // Shift multiplier
    this.minDist = 1.5; this.maxDist = 30000;
    this.drag = null;
    dom.addEventListener('pointerdown', e => this.onDown(e));
    dom.addEventListener('pointermove', e => this.onMove(e));
    dom.addEventListener('pointerup', e => this.onUp(e));
    dom.addEventListener('pointercancel', e => this.onUp(e));
    dom.addEventListener('wheel', e => this.onWheel(e), { passive: false });
    dom.addEventListener('auxclick', e => { if (e.button === 1) e.preventDefault(); });
    this.update();
  }

  onDown(e) {
    if (!this.enabled || (e.button !== 1 && e.button !== 2)) return;
    e.preventDefault();
    try { this.dom.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
    const d = { button: e.button, x: e.clientX, y: e.clientY, id: e.pointerId };
    if (e.button === 2) this.repivot(e.clientX, e.clientY);
    if (e.button === 1) {
      // grab-pan: world size of one pixel at the depth of the point under the cursor
      const p = this.pickPoint(e.clientX, e.clientY) || this.target;
      const fwd = this.camera.getWorldDirection(_v);
      d.depth = Math.max(0.5, _v2.copy(p).sub(this.camera.position).dot(fwd));
    }
    this.drag = d;
  }
  onMove(e) {
    const d = this.drag; if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY;
    const h = this.dom.clientHeight || 1;
    const fast = e.shiftKey ? this.fastFactor : 1;
    if (d.button === 2) {
      const off = _v.copy(this.camera.position).sub(this.target);
      const sph = new THREE.Spherical().setFromVector3(off);
      sph.theta -= (dx / h) * Math.PI * this.rotateSpeed;
      sph.phi = Math.min(Math.PI - 0.01, Math.max(0.01, sph.phi - (dy / h) * Math.PI * this.rotateSpeed));
      off.setFromSpherical(sph);
      this.camera.position.copy(this.target).add(off);
    } else {
      const perPx = 2 * d.depth * Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2) / h * fast;
      const right = _v.setFromMatrixColumn(this.camera.matrixWorld, 0);
      const up = _v2.setFromMatrixColumn(this.camera.matrixWorld, 1);
      const move = right.multiplyScalar(-dx * perPx).addScaledVector(up, dy * perPx);
      this.camera.position.add(move); this.target.add(move);
    }
    this.update();
  }
  /** orbit around what is actually on screen: put the pivot at the depth of the block in the middle of the
      view (or under the cursor), without turning the camera. Zooming towards the cursor moves the pivot too,
      and near the horizon it used to drift far away from the model, so a later orbit threw the camera off. */
  repivot(cx, cy) {
    const fwd = this.camera.getWorldDirection(new THREE.Vector3());
    for (const p of [this.pickPoint(null, null), this.pickPoint(cx, cy)]) {
      if (!p) continue;
      const depth = _v2.copy(p).sub(this.camera.position).dot(fwd);
      if (depth > 0.5) { this.target.copy(this.camera.position).addScaledVector(fwd, depth); return; }
    }
  }
  onUp(e) { if (this.drag && e.pointerId === this.drag.id) this.drag = null; }

  onWheel(e) {
    if (!this.enabled) return;
    e.preventDefault();
    // normalise: one mouse notch ≈ 1, trackpads give fractions
    let notches = e.deltaY / (e.deltaMode === 1 ? 3 : e.deltaMode === 2 ? 0.1 : 100);
    notches = Math.max(-3, Math.min(3, notches));
    if (e.shiftKey) notches *= this.fastFactor;
    let s = Math.pow(this.zoomStep, -notches);  // < 1 = closer
    const p = this.pickPoint(e.clientX, e.clientY) || this.target;
    const dist = this.camera.position.distanceTo(p);
    s = Math.min(Math.max(s, this.minDist / dist), this.maxDist / dist);
    // scale camera and orbit centre around the point under the cursor
    this.camera.position.sub(p).multiplyScalar(s).add(p);
    this.target.sub(p).multiplyScalar(s).add(p);
    this.update();
  }

  update() { this.camera.lookAt(this.target); this.camera.updateMatrixWorld(); }
}

/* ------------------------------------------------------------------ first person */
const HW = 0.3, H = 1.8, EYE = 1.62, EPS = 1e-4;

export class FirstPerson {
  /** isSolid(x,y,z) -> bool ; onExit() called when the mode ends (Esc / pointer lock lost) */
  constructor(camera, dom, isSolid, onExit) {
    this.camera = camera; this.dom = dom; this.isSolid = isSolid; this.onExit = onExit;
    this.active = false; this.fly = false;
    this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3();
    this.yaw = 0; this.pitch = 0; this.onGround = false;
    this.sprint = false; this.sprintLock = false; this.lastW = -1e9;
    this.keys = new Set();
    this.onKey = e => {
      if (!this.active || this.paused) return;
      if (e.type === 'keydown') {
        if (e.code === 'KeyF' && !e.repeat) { this.fly = !this.fly; this.vel.set(0, 0, 0); this.onHud?.(); }
        // sprint like Minecraft: double-tap W (Ctrl+W would close the browser tab), or toggle with R
        if (e.code === 'KeyW' && !e.repeat) { const now = performance.now(); if (now - this.lastW < 300) this.sprint = true; this.lastW = now; }
        if (e.code === 'KeyR' && !e.repeat) { this.sprintLock = !this.sprintLock; this.onHud?.(); }
        this.keys.add(e.code);
        if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code)) e.preventDefault();
      } else {
        this.keys.delete(e.code);
      }
    };
    this.onMouse = e => {
      if (!this.active || document.pointerLockElement !== this.dom) return;
      this.yaw -= e.movementX * 0.0025;
      this.pitch = Math.max(-1.55, Math.min(1.55, this.pitch - e.movementY * 0.0025));
    };
    // losing the pointer lock (Esc) ends the walk, unless we released it ourselves (inventory open)
    this.onLock = () => { if (this.active && !this.paused && document.pointerLockElement !== this.dom) this.exit(); };
    window.addEventListener('keydown', this.onKey, true);
    window.addEventListener('keyup', this.onKey, true);
    document.addEventListener('mousemove', this.onMouse);
    document.addEventListener('pointerlockchange', this.onLock);
  }

  /** start at feet position p looking along yaw */
  enter(p, yaw = 0) {
    this.saved = { pos: this.camera.position.clone(), near: this.camera.near, fov: this.camera.fov };
    this.pos.copy(p); this.vel.set(0, 0, 0); this.yaw = yaw; this.pitch = -0.15;
    // climb out if spawned inside blocks
    for (let i = 0; i < 400 && this.collides(this.pos); i++) this.pos.y = Math.floor(this.pos.y) + 1;
    this.active = true; this.keys.clear(); this.sprint = false;
    this.camera.near = 0.05; this.camera.fov = 70; this.camera.updateProjectionMatrix();
    try { this.dom.requestPointerLock?.()?.catch?.(() => {}); } catch { /* not allowed here */ }
  }
  /** freeze the walk and free the mouse (inventory); resume() must come from a click to re-lock it */
  pause() {
    if (!this.active || this.paused) return;
    this.paused = true; this.keys.clear(); this.vel.x = this.vel.z = 0;
    if (document.pointerLockElement === this.dom) document.exitPointerLock();
  }
  resume() {
    if (!this.active) return;
    this.paused = false; this.keys.clear();
    try { this.dom.requestPointerLock?.()?.catch?.(() => {}); } catch { /* not allowed here */ }
  }
  exit() {
    if (!this.active) return;
    this.active = false; this.paused = false; this.keys.clear();
    if (document.pointerLockElement === this.dom) document.exitPointerLock();
    this.camera.near = this.saved.near; this.camera.fov = this.saved.fov; this.camera.updateProjectionMatrix();
    this.onExit?.(this.saved);
  }

  collides(p) {
    const x0 = Math.floor(p.x - HW), x1 = Math.floor(p.x + HW - EPS);
    const y0 = Math.floor(p.y), y1 = Math.floor(p.y + H - EPS);
    const z0 = Math.floor(p.z - HW), z1 = Math.floor(p.z + HW - EPS);
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) if (this.isSolid(x, y, z)) return true;
    return false;
  }
  moveAxis(ax, d) {
    if (!d) return false;
    const steps = Math.ceil(Math.abs(d) / 0.25), s = d / steps, p = this.pos;
    for (let i = 0; i < steps; i++) {
      p[ax] += s;
      if (!this.collides(p)) continue;
      if (ax === 'y') {
        if (s < 0) { p.y = Math.floor(p.y) + 1; this.onGround = true; } else p.y = Math.floor(p.y + H) - H - EPS;
      } else if (s > 0) p[ax] = Math.floor(p[ax] + HW) - HW - EPS;
      else p[ax] = Math.floor(p[ax] - HW) + 1 + HW + EPS;
      this.vel[ax] = 0;
      return true;
    }
    return false;
  }

  update(dt) {
    if (!this.active || this.paused) return;
    dt = Math.min(dt, 0.05);
    const k = this.keys;
    const f = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    const r = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    // sprint stops when you stop moving forward (as in Minecraft)
    if (this.sprint && !(k.has('KeyW') || k.has('ArrowUp')) && performance.now() - this.lastW > 300) this.sprint = false;
    const sprint = this.sprint || this.sprintLock;
    const sneak = !this.fly && (k.has('ShiftLeft') || k.has('ShiftRight'));
    const speed = this.fly ? (sprint ? 30 : 11) : sneak ? 1.3 : sprint ? 5.6 : 4.3;
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    let mx = -sin * f + cos * r, mz = -cos * f - sin * r;
    const len = Math.hypot(mx, mz); if (len > 0) { mx /= len; mz /= len; }
    this.vel.x = mx * speed; this.vel.z = mz * speed;
    if (this.fly) {
      this.vel.y = ((k.has('Space') ? 1 : 0) - (k.has('ShiftLeft') || k.has('ShiftRight') ? 1 : 0)) * speed;
    } else {
      if (k.has('Space') && this.onGround) this.vel.y = 9.8;   // ≈1.4 blocks: clears one block even at a low frame rate
      this.vel.y = Math.max(this.vel.y - 32 * dt, -78);
    }
    this.onGround = false;
    this.moveAxis('x', this.vel.x * dt);
    this.moveAxis('z', this.vel.z * dt);
    this.moveAxis('y', this.vel.y * dt);
    if (this.pos.y < -2000) { this.pos.y = 300; this.vel.y = 0; }
    this.camera.position.set(this.pos.x, this.pos.y + (sneak ? EYE - 0.3 : EYE), this.pos.z);
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.updateMatrixWorld();
  }
}
