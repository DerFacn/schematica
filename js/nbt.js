// Minimal NBT (Java edition, big-endian) reader/writer + gzip helpers.
export const T = { END: 0, BYTE: 1, SHORT: 2, INT: 3, LONG: 4, FLOAT: 5, DOUBLE: 6, BYTE_ARRAY: 7, STRING: 8, LIST: 9, COMPOUND: 10, INT_ARRAY: 11, LONG_ARRAY: 12 };

// Typed value constructors for writing
export const nbt = {
  byte: v => ({ t: T.BYTE, v }), short: v => ({ t: T.SHORT, v }), int: v => ({ t: T.INT, v }),
  long: v => ({ t: T.LONG, v: BigInt(v) }), float: v => ({ t: T.FLOAT, v }), double: v => ({ t: T.DOUBLE, v }),
  string: v => ({ t: T.STRING, v: String(v) }), byteArray: v => ({ t: T.BYTE_ARRAY, v }),
  intArray: v => ({ t: T.INT_ARRAY, v }), longArray: v => ({ t: T.LONG_ARRAY, v }),
  list: (type, v) => ({ t: T.LIST, type, v }), compound: v => ({ t: T.COMPOUND, v }),
};

class Writer {
  constructor() { this.buf = new Uint8Array(1 << 16); this.dv = new DataView(this.buf.buffer); this.p = 0; }
  ensure(n) {
    if (this.p + n <= this.buf.length) return;
    let len = this.buf.length; while (len < this.p + n) len *= 2;
    const nb = new Uint8Array(len); nb.set(this.buf); this.buf = nb; this.dv = new DataView(nb.buffer);
  }
  u8(v) { this.ensure(1); this.dv.setInt8(this.p, v); this.p += 1; }
  i16(v) { this.ensure(2); this.dv.setInt16(this.p, v); this.p += 2; }
  i32(v) { this.ensure(4); this.dv.setInt32(this.p, v); this.p += 4; }
  i64(v) { this.ensure(8); this.dv.setBigInt64(this.p, BigInt(v)); this.p += 8; }
  f32(v) { this.ensure(4); this.dv.setFloat32(this.p, v); this.p += 4; }
  f64(v) { this.ensure(8); this.dv.setFloat64(this.p, v); this.p += 8; }
  str(s) { const b = new TextEncoder().encode(s); this.ensure(2 + b.length); this.dv.setUint16(this.p, b.length); this.p += 2; this.buf.set(b, this.p); this.p += b.length; }
  payload(tag) {
    const { t, v } = tag;
    switch (t) {
      case T.BYTE: return this.u8(v);
      case T.SHORT: return this.i16(v);
      case T.INT: return this.i32(v);
      case T.LONG: return this.i64(v);
      case T.FLOAT: return this.f32(v);
      case T.DOUBLE: return this.f64(v);
      case T.STRING: return this.str(v);
      case T.BYTE_ARRAY: this.i32(v.length); this.ensure(v.length); for (let i = 0; i < v.length; i++) this.dv.setInt8(this.p++, v[i]); return;
      case T.INT_ARRAY: this.i32(v.length); for (const x of v) this.i32(x); return;
      case T.LONG_ARRAY: this.i32(v.length); for (const x of v) this.i64(x); return;
      case T.LIST: this.u8(v.length ? tag.type : (tag.type ?? T.END)); this.i32(v.length); for (const e of v) this.payload(e.t !== undefined ? e : { t: tag.type, v: e }); return;
      case T.COMPOUND:
        for (const [k, e] of Object.entries(v)) { if (e == null) continue; this.u8(e.t); this.str(k); this.payload(e); }
        return this.u8(T.END);
    }
    throw new Error('bad tag ' + t);
  }
  result() { return this.buf.slice(0, this.p); }
}

export function writeNbt(rootName, compound) {
  const w = new Writer(); w.u8(T.COMPOUND); w.str(rootName); w.payload(compound); return w.result();
}

class Reader {
  constructor(bytes) { this.b = bytes; this.dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength); this.p = 0; }
  i8() { return this.dv.getInt8(this.p++); }
  i16() { const v = this.dv.getInt16(this.p); this.p += 2; return v; }
  i32() { const v = this.dv.getInt32(this.p); this.p += 4; return v; }
  i64() { const v = this.dv.getBigInt64(this.p); this.p += 8; return v; }
  str() { const n = this.dv.getUint16(this.p); this.p += 2; const s = new TextDecoder().decode(this.b.subarray(this.p, this.p + n)); this.p += n; return s; }
  payload(t) {
    switch (t) {
      case T.BYTE: return this.i8();
      case T.SHORT: return this.i16();
      case T.INT: return this.i32();
      case T.LONG: return this.i64();
      case T.FLOAT: { const v = this.dv.getFloat32(this.p); this.p += 4; return v; }
      case T.DOUBLE: { const v = this.dv.getFloat64(this.p); this.p += 8; return v; }
      case T.BYTE_ARRAY: { const n = this.i32(); const a = new Int8Array(this.b.buffer.slice(this.b.byteOffset + this.p, this.b.byteOffset + this.p + n)); this.p += n; return a; }
      case T.STRING: return this.str();
      case T.LIST: { const et = this.i8(); const n = this.i32(); const a = []; for (let i = 0; i < n; i++) a.push(this.payload(et)); return a; }
      case T.COMPOUND: { const o = {}; for (;;) { const et = this.i8(); if (et === T.END) return o; const k = this.str(); o[k] = this.payload(et); } }
      case T.INT_ARRAY: { const n = this.i32(); const a = new Int32Array(n); for (let i = 0; i < n; i++) a[i] = this.i32(); return a; }
      case T.LONG_ARRAY: { const n = this.i32(); const a = new BigInt64Array(n); for (let i = 0; i < n; i++) a[i] = this.i64(); return a; }
    }
    throw new Error('Невідомий NBT тег ' + t + ' @' + this.p);
  }
}

/** returns { name, value } with plain JS values */
export function readNbt(bytes) {
  const r = new Reader(bytes);
  const t = r.i8(); if (t !== T.COMPOUND) throw new Error('Це не NBT файл');
  const name = r.str();
  return { name, value: r.payload(T.COMPOUND) };
}

export async function gzip(bytes) {
  const s = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
export async function gunzip(bytes) {
  const s = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
export async function maybeGunzip(bytes) {
  return bytes[0] === 0x1f && bytes[1] === 0x8b ? gunzip(bytes) : bytes;
}
