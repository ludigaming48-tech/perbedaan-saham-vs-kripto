// 2D Character Cast & Cartoon Effect Cards for "TULIP MANIA" (CeritaCuan #3).
// Uses 3x supersampled (1800x3000) lit cardShade sprites, contact/cast shadow blobs, and NOINK layer 3.
// Follows FOMO cast.ts: bouncy walk cycles, hop arcs, 4-frame blinks (LEAD = 2/FPS).
// 0 BADGE MELAYANG: tidak ada fx-badge di file ini — isi dibawa VO + caption +
// klip 2D + papan/panel LATAR (set dunia 3D). FX yang ada: umbi, bunga tulip,
// gelembung sabun, "?" kartun (diizinkan: FX, bukan badge teks), koin beterbangan.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst,
  Outfit, FrontOpts, SideOpts, INK,
  SI_SERIUS_OUTFIT, SI_SANTAI_OUTFIT, SI_ANTUSIAS_OUTFIT,
} from "../demo/toon";
import { FPS, SHOTS, clamp01, smooth, lerp, WorldState } from "./story";
import { LightName } from "../demo/lights";
import { NOINK } from "../demo/ink";
import { cardShade, blobMaterial, CARD_K } from "../demo/cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
const ROOTS = new Set<THREE.Object3D>();

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}

export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else {
      this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0;
    }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };
export type Stage = { places: Place[]; fx: FxPlace[] };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;

const tier = (d: number): [number, number, number] =>
  d < 8.5 ? [1800, 3000, 3.0] : d < 14 ? [1080, 1800, 1.8] : [480, 800, 0.8];

const SUN = new THREE.Vector3(0.5, 0.75, 0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: LightName = "golden";

const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

// ---------------- blinks, expression swaps & micro-motion helpers ----------------
const LEAD = 2 / FPS;
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 48 * hh(i * 31 + n, 13));
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
const liveTilt = (t: number, seed: number, amp = 2.6) => q(amp * Math.sin(t * 3.2 + seed), 30);
const liveHead = (t: number, seed: number, amp = 4.0) => q(amp * Math.sin(t * 2.4 + seed * 1.7) + (amp * 0.4) * Math.cos(t * 4.1 + seed), 30);

/** Parabolic hop/jump arc with a 3-frame crouch anticipation */
const hopY = (t: number, t0: number, dur = 0.42, height = 0.16): number => {
  const dt = t - t0;
  if (dt < -0.08 || dt > dur) return 0;
  if (dt < 0) return -0.025 * Math.sin(((dt + 0.08) / 0.08) * Math.PI);
  const u = dt / dur;
  return height * 4 * u * (1 - u);
};

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, side: boolean, mirror: boolean, fo: FrontOpts, so: SideOpts, scale = 1): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const m = side && mirror, light = light2D(cam, m), seed = ((who.i * 5 + 3) % 7) + 1;
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror: m,
    draw: (p) => (side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

const CONTACT: Record<LightName, [number, number, number]> = {
  space: [0.18, 0.16, 0.32],
  night: [0.18, 0.16, 0.30],
  golden: [0.24, 0.20, 0.33],
  day: [0.20, 0.21, 0.33],
  ember: [0.20, 0.14, 0.26],
};
const TAIL: [number, number, number] = [0.38, 0.36, 0.56];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");

const blob = (out: Stage, x: number, _y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  const el = Math.asin(Math.min(0.99, Math.max(0.15, SUN.y)));
  const len = Math.min(2.2, Math.max(0.5, 1.4 / Math.tan(el))) * sc, h = len + 0.5 * sc, c = 0.3 * h;
  const tc = hexOf(TAIL, k);
  out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: 0.018, z: z + oz * c, w: 0.72 * sc, h, flat: true, rot });
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: 0.022, z: z + oz * 0.03 * sc, w: 0.54 * sc, h: 0.42 * sc, flat: true, rot });
};

// ---------------- 2D Cartoon FX Cards (Tulip) ----------------

/** Umbi tulip: bawang cokelat + tunas hijau (512x512) — S1 macro, S8 menggelinding, S12 di telapak */
const fxTulipBulb = (p: Pen) => {
  const g = p.g;
  // tunas hijau di atas
  g.strokeStyle = "#2e8b3a"; g.lineWidth = 16; g.lineCap = "round";
  g.beginPath(); g.moveTo(256, 150); g.quadraticCurveTo(220, 90, 180, 60); g.stroke();
  g.beginPath(); g.moveTo(256, 150); g.quadraticCurveTo(292, 90, 332, 60); g.stroke();
  // badan umbi (tetesan bawang)
  g.fillStyle = "#8a5a2e"; g.strokeStyle = INK; g.lineWidth = 10;
  g.beginPath();
  g.moveTo(256, 130);
  g.bezierCurveTo(380, 200, 410, 330, 340, 420);
  g.bezierCurveTo(300, 470, 212, 470, 172, 420);
  g.bezierCurveTo(102, 330, 132, 200, 256, 130);
  g.fill(); g.stroke();
  // kulit bawang (garis vertikal)
  g.strokeStyle = "#5e3a1a"; g.lineWidth = 7;
  for (const [x0, x1] of [[200, 190], [256, 256], [312, 322]] as const) {
    g.beginPath(); g.moveTo(x0, 180); g.quadraticCurveTo(x1, 300, x0, 430); g.stroke();
  }
  // kilau
  g.strokeStyle = "#c98f4e"; g.lineWidth = 12;
  g.beginPath(); g.moveTo(190, 230); g.quadraticCurveTo(170, 320, 200, 400); g.stroke();
  // akar bawah
  g.strokeStyle = "#d9c9a8"; g.lineWidth = 6;
  for (const dx of [-30, 0, 30]) {
    g.beginPath(); g.moveTo(256 + dx, 452); g.lineTo(256 + dx * 1.4, 492); g.stroke();
  }
};

/** Bunga tulip Semper Augustus: batang + kelopak merah bergaris api putih (512x640) */
const fxTulipFlower = (p: Pen) => {
  const g = p.g;
  // batang + daun
  g.strokeStyle = "#2e8b3a"; g.lineWidth = 18; g.lineCap = "round";
  g.beginPath(); g.moveTo(256, 640); g.lineTo(256, 330); g.stroke();
  g.fillStyle = "#3aa844";
  g.beginPath(); g.ellipse(200, 520, 90, 26, -0.6, 0, Math.PI * 2); g.fill();
  g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  // kelopak belakang (merah gelap)
  g.fillStyle = "#b91c2e"; g.strokeStyle = INK; g.lineWidth = 8;
  for (const [cx, cy, rx, ry, rot] of [[150, 240, 78, 150, -0.5], [362, 240, 78, 150, 0.5], [256, 210, 84, 165, 0]] as const) {
    g.save(); g.translate(cx, cy); g.rotate(rot);
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
  }
  // kelopak depan (merah terang)
  g.fillStyle = "#e8233a";
  for (const [cx, cy, rx, ry, rot] of [[196, 270, 72, 140, -0.28], [316, 270, 72, 140, 0.28], [256, 285, 80, 150, 0]] as const) {
    g.save(); g.translate(cx, cy); g.rotate(rot);
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
  }
  // garis api putih
  g.strokeStyle = "#fff8f0"; g.lineWidth = 14; g.lineCap = "round";
  for (const [x0, y0, x1, y1] of [[196, 400, 210, 180], [256, 420, 256, 160], [316, 400, 302, 180]] as const) {
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + 14, (y0 + y1) / 2, x1, y1); g.stroke();
  }
  // putik kuning
  g.fillStyle = "#ffd43b"; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.arc(256, 400, 20, 0, Math.PI * 2); g.fill(); g.stroke();
};

/** Gelembung sabun raksasa (512x512): lingkaran transparan + rim pelangi + highlight */
const fxBubble = (p: Pen, phase: number) => {
  const g = p.g;
  const cx = 256, cy = 256, r = 225;
  const gr = g.createRadialGradient(cx - 60, cy - 70, 20, cx, cy, r);
  gr.addColorStop(0, "rgba(255,255,255,0.55)");
  gr.addColorStop(0.55, "rgba(200,230,255,0.14)");
  gr.addColorStop(0.92, "rgba(180,210,255,0.30)");
  gr.addColorStop(1, "rgba(255,255,255,0.05)");
  g.fillStyle = gr;
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  // rim pelangi (berputar pelan dengan phase)
  const cols = ["#ff8fa0", "#ffd43b", "#7ee787", "#7dd3fc", "#c4b5fd"];
  for (let i = 0; i < 5; i++) {
    g.strokeStyle = cols[i]; g.lineWidth = 9; g.globalAlpha = 0.85;
    const a0 = phase * 0.6 + (i * Math.PI * 2) / 5, a1 = a0 + 0.9;
    g.beginPath(); g.arc(cx, cy, r - 6, a0, a1); g.stroke();
  }
  g.globalAlpha = 1;
  g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 5;
  g.beginPath(); g.arc(cx, cy, r - 2, 0, Math.PI * 2); g.stroke();
  // highlight
  g.fillStyle = "rgba(255,255,255,0.85)";
  g.beginPath(); g.ellipse(cx - 95, cy - 110, 52, 30, -0.6, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(cx + 110, cy + 120, 26, 16, -0.6, 0, Math.PI * 2); g.fill();
};

/** Tanda tanya kartun BESAR (300x300): glyph "?" emas, tanpa kotak — FX, bukan badge */
const fxQuestion = (p: Pen) => {
  const g = p.g;
  g.font = "900 250px 'Segoe UI', Arial, sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 14; g.strokeStyle = INK;
  g.strokeText("?", 150, 155);
  g.fillStyle = "#ffd43b";
  g.fillText("?", 150, 155);
};

/** Koin emas + lembar uang beterbangan (520x520) — pola FOMO fxMoneyFly */
const fxMoneyFly = (p: Pen, phase: number) => {
  const g = p.g;
  const bills = [
    [130, 260, -0.28, "#2ecc71"],
    [260, 150, 0.16, "#27ae60"],
    [380, 250, 0.34, "#2ecc71"],
  ] as const;
  for (let i = 0; i < bills.length; i++) {
    const [bx, by, rot, col] = bills[i];
    const y = by - ((phase * 95 + i * 40) % 110);
    const x = bx + Math.sin(phase * 4 + i * 2) * 16;
    g.save();
    g.translate(x, y);
    g.rotate(rot + Math.sin(phase * 3 + i) * 0.12);
    g.fillStyle = col;
    g.strokeStyle = INK;
    g.lineWidth = 8;
    g.beginPath();
    g.roundRect(-62, -32, 124, 64, 10);
    g.fill(); g.stroke();
    g.fillStyle = "#fff8e7";
    g.beginPath();
    g.arc(0, 0, 18, 0, Math.PI * 2);
    g.fill(); g.stroke();
    g.fillStyle = INK;
    g.font = "900 22px 'Segoe UI', Arial, sans-serif";
    g.textAlign = "center";
    g.fillText("Rp", 0, 8);
    g.restore();
  }
  for (const [cx, cy, off] of [[185, 360, 0.5], [335, 350, 1.8], [260, 95, 3.1]] as const) {
    const y = cy + Math.sin(phase * 5 + off) * 14;
    g.fillStyle = "#ffd43b";
    g.strokeStyle = INK;
    g.lineWidth = 7;
    g.beginPath();
    g.arc(cx, y, 22, 0, Math.PI * 2);
    g.fill(); g.stroke();
  }
};

// ---------------- Character Roster (CeritaCuan) ----------------
const WHO_SERIOUS: Who = { i: 1, o: SI_SERIUS_OUTFIT, okey: "serius" };
const WHO_SANTAI: Who = { i: 2, o: SI_SANTAI_OUTFIT, okey: "santai" };
const WHO_ANTUSIAS: Who = { i: 3, o: SI_ANTUSIAS_OUTFIT, okey: "antusias" };

// ---------------- Stage Characters & 2D Effects Across All 12 Shots ----------------
// VO locked to output/stock/video03/video-03-tulip_mix.wav (63.9 s).
// Klip 2D PIL: S3-bunga f540-599, S4-koin f690-746, S5-grafik f841-898,
// S8-jatuh f1291-1352, S11-split f1740-1779 — stage() untuk rentang itu hanya
// fallback bila ada yang merendernya; render Actions hanya mendispatch rentang 3D.
export const stage = (ws: WorldState, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const { id, f, t, u } = ws;
  LNAME = SHOTS[id - 1].light;
  findSun(cam, SUN);

  const addChar = (
    who: Who,
    x: number,
    y: number,
    z: number,
    fo: FrontOpts,
    scale = 0.84,
    side = false,
    mirror = false,
    so: SideOpts = {}
  ) => {
    out.places.push(person(cam, who, x, y, z, side, mirror, fo, so, scale));
    blob(out, x, y, z, scale * 0.95);
  };

  if (id === 1) {
    // Shot 1 (0..231): "Tahun 1637... satu umbi... >10x gaji setahun tukang terampil."
    // Si Santai menunjuk umbi di atas bantal beludru (panggung lelang gelap + sorot).
    addChar(WHO_SANTAI, 0.40, 0, -0.85, {
      mode: "stand",
      phase: q(t * 1.2, 20),
      expr: "grin",
      blink: lidAt(t, 2),
      tilt: liveTilt(t, 2, 3.0) + 3,
      headTilt: liveHead(t, 2, 4.2) - 3,
      prop: "pointer",
      wave: q(Math.sin(t * 5.0), 10),
      look: -1,
      facing: -1,
    }, 0.84);
    // Umbi di bantal: FX di atas pedestal (x -0,20, y 0,93, z -0,95 — sama dengan
    // fokus macro S1a di story.ts; bantal + pedestal = geometri set auction).
    out.fx.push({
      key: "fx|bulb|s1",
      cw: 512, ch: 512,
      draw: (p) => fxTulipBulb(p),
      x: -0.20, y: 0.93 + Math.sin(t * 2.0) * 0.005, z: -0.95,
      w: 0.62, h: 0.55,
    });
  } else if (id === 2) {
    // Shot 2 (231..388): "Bunga? BUNGA? Bukan emas, bukan rumah — bunga?!"
    // Si Antusias melongo, helm miring; bunga tulip RAKSASA di belakang.
    const hopAnt = hopY(t, 8.6, 0.42, 0.14);
    addChar(WHO_ANTUSIAS, -0.15, hopAnt, -0.55, {
      mode: "stand",
      phase: q(t * 1.4, 20),
      expr: "shock",
      blink: lidAt(t, 3, [8.6]),
      tilt: liveTilt(t, 3, 4.0) - 4,
      headTilt: liveHead(t, 3, 5.0) - 8,
      look: 1,
      facing: 1,
    }, 0.84);
    // Bunga raksasa di belakang (FX, bukan badge): memenuhi latar S2a.
    out.fx.push({
      key: "fx|flower|giant",
      cw: 512, ch: 640,
      draw: (p) => fxTulipFlower(p),
      x: 0.45, y: 1.75 + Math.sin(t * 2.2) * 0.02, z: -1.30,
      w: 1.05, h: 1.30,
    });
  } else if (id === 3) {
    // Shot 3 (388..627): "Iya, bunga. Namanya Semper Augustus... belasan umbi."
    // Si Santai di taman Belanda memegang batang Semper Augustus (klip bunga f540-599).
    addChar(WHO_SANTAI, 0.30, 0, -0.55, {
      mode: "stand",
      phase: q(t * 1.1, 20),
      expr: "grin",
      blink: lidAt(t, 2),
      tilt: liveTilt(t, 2, 2.8) + 2,
      headTilt: liveHead(t, 2, 4.0) - 2,
      look: -1,
      facing: -1,
    }, 0.84);
    // Bunga di tangan Santai (FX kecil, di kiri tubuhnya).
    out.fx.push({
      key: "fx|flower|hand",
      cw: 512, ch: 640,
      draw: (p) => fxTulipFlower(p),
      x: 0.05, y: 1.25, z: -0.70,
      w: 0.45, h: 0.56,
    });
  } else if (id === 4) {
    // Shot 4 (627..747): "Awalnya tulip itu barang langka... Orang kaya berebut."
    // Si Serius narasi di tengah pasar; Santai + Antusias berebut di sisi (klip koin f690-746).
    addChar(WHO_SERIOUS, -0.15, 0, -0.90, {
      mode: "stand",
      phase: q(t * 1.0, 20),
      expr: "stern",
      blink: lidAt(t, 1),
      tilt: liveTilt(t, 1, 2.4) + 2,
      headTilt: liveHead(t, 1, 3.5),
      prop: "pointer",
      wave: q(Math.sin(t * 4.0), 10),
      look: 1,
      facing: 1,
    }, 0.84);
    addChar(WHO_SANTAI, -0.75, 0, -1.30, {
      mode: "stand",
      phase: q(t * 1.5, 20),
      expr: "grin",
      blink: lidAt(t, 2),
      tilt: liveTilt(t, 2, 3.2),
      headTilt: liveHead(t, 2, 4.2),
      prop: "point_up",
      look: 1,
      facing: 1,
    }, 0.84);
    const hopAnt = hopY(t, 23.3, 0.36, 0.10);
    addChar(WHO_ANTUSIAS, 0.65, hopAnt, -1.30, {
      mode: "stand",
      phase: q(t * 1.6, 20),
      expr: "nervous",
      blink: lidAt(t, 3, [23.3]),
      tilt: liveTilt(t, 3, 3.6) - 3,
      headTilt: liveHead(t, 3, 4.6),
      look: -1,
      facing: -1,
    }, 0.84);
    // Koin emas beterbangan di atas kerumunan (FX, fase = t).
    out.fx.push({
      key: `fx|coins|s4|${q(t, 15)}`,
      cw: 520, ch: 520,
      draw: (p) => fxMoneyFly(p, t),
      x: 0.0, y: 2.10, z: -1.00,
      w: 1.10, h: 1.10,
    });
  } else if (id === 5) {
    // Shot 5 (747..899): grafik naik — Antusias + Santai naik tangga harga (klip grafik f841-898).
    // Tangga market set: anak tangga x -0,55..0,29, z -2,55; Antusias di anak ke-2,
    // Santai di anak ke-4 (lebih tinggi = harga lebih tinggi).
    addChar(WHO_ANTUSIAS, -0.27, 0.28, -2.45, {
      mode: "stand",
      phase: q(t * 1.4, 20),
      expr: "laugh",
      blink: lidAt(t, 3),
      tilt: liveTilt(t, 3, 3.4) - 2,
      headTilt: liveHead(t, 3, 4.4),
      prop: "point_up",
      look: 1,
      facing: 1,
    }, 0.84);
    addChar(WHO_SANTAI, 0.29, 0.56, -2.45, {
      mode: "stand",
      phase: q(t * 1.2, 20),
      expr: "grin",
      blink: lidAt(t, 2),
      tilt: liveTilt(t, 2, 3.0) + 2,
      headTilt: liveHead(t, 2, 4.0),
      prop: "point_up",
      look: -1,
      facing: -1,
    }, 0.84);
  } else if (id === 6) {
    // Shot 6 (899..1061): "Pedagang, tukang, pelaut ikut-ikutan — ada yang jual rumahnya!"
    // Antrean 3 tokoh; Antusias (tengah) menyerahkan kunci rumah (prop "key").
    addChar(WHO_SANTAI, -0.65, 0, -0.60, {
      mode: "stand",
      phase: q(t * 1.1, 20),
      expr: "grin",
      blink: lidAt(t, 2),
      tilt: liveTilt(t, 2, 2.8) + 2,
      headTilt: liveHead(t, 2, 4.0),
      look: 1,
      facing: 1,
    }, 0.84);
    addChar(WHO_ANTUSIAS, 0.0, 0, -0.75, {
      mode: "stand",
      phase: q(t * 1.0, 20),
      expr: "nervous",
      blink: lidAt(t, 3),
      tilt: liveTilt(t, 3, 2.8),
      headTilt: liveHead(t, 3, 3.8),
      prop: "key",
      wave: q(Math.sin(t * 4.5), 10),
      look: 1,
      facing: 1,
    }, 0.84);
    addChar(WHO_SERIOUS, 0.65, 0, -0.60, {
      mode: "stand",
      phase: q(t * 1.0, 20),
      expr: "stern",
      blink: lidAt(t, 1),
      tilt: liveTilt(t, 1, 2.4),
      headTilt: liveHead(t, 1, 3.5),
      look: -1,
      facing: -1,
    }, 0.84);
  } else if (id === 7) {
    // Shot 7 (1061..1199): lelang Haarlem — juru lelang (Serius) angkat palu, ruangan hening.
    // Serius di belakang podium (z -2,75); Santai + Antusias menunduk di sisi.
    addChar(WHO_SERIOUS, 0.0, 0, -2.75, {
      mode: "stand",
      phase: q(t * 0.8, 20),
      expr: "stern",
      blink: lidAt(t, 1),
      tilt: liveTilt(t, 1, 1.6),
      headTilt: liveHead(t, 1, 2.5),
      prop: ["hammer", 0],
      look: 0,
      facing: 0,
    }, 0.84);
    addChar(WHO_SANTAI, -0.85, 0, -1.50, {
      mode: "stand",
      phase: q(t * 0.7, 20),
      expr: "neutral",
      blink: lidAt(t, 2),
      tilt: liveTilt(t, 2, 1.4),
      headTilt: 12,
      look: 0,
      facing: 1,
    }, 0.84);
    addChar(WHO_ANTUSIAS, 0.85, 0, -1.50, {
      mode: "stand",
      phase: q(t * 0.7, 20),
      expr: "dazed",
      blink: lidAt(t, 3),
      tilt: liveTilt(t, 3, 1.4),
      headTilt: 12,
      look: 0,
      facing: -1,
    }, 0.84);
  } else if (id === 8) {
    // Shot 8 (1199..1353): CRASH — tokoh menunduk, umbi menggelinding di lantai.
    // Umbi FX menggelinding x -0,70→0,70 selama shot (klip grafik jatuh f1291-1352).
    addChar(WHO_SERIOUS, -0.30, 0, -0.90, {
      mode: "stand",
      phase: q(t * 0.7, 20),
      expr: "dazed",
      blink: lidAt(t, 1),
      tilt: liveTilt(t, 1, 1.6),
      headTilt: 14,
      look: 0,
      facing: 1,
    }, 0.84);
    addChar(WHO_ANTUSIAS, 0.40, 0, -0.90, {
      mode: "stand",
      phase: q(t * 0.7, 20),
      expr: "dazed",
      blink: lidAt(t, 3),
      tilt: liveTilt(t, 3, 1.6),
      headTilt: 14,
      look: 0,
      facing: -1,
    }, 0.84);
    const rollX = lerp(-0.70, 0.70, u);
    out.fx.push({
      key: `fx|bulb|roll|${q(rollX, 60)}`,
      cw: 512, ch: 512,
      draw: (p) => fxTulipBulb(p),
      x: rollX, y: 0.16, z: -0.30,
      w: 0.35, h: 0.31,
    });
  } else if (id === 9) {
    // Shot 9 (1353..1445): "Jadi... semua orang beli karena semua orang beli?"
    // Antusias garuk helm + tanda tanya BESAR di atas kepala (FX kartun "?" — BOLEH).
    addChar(WHO_ANTUSIAS, -0.10, 0, -0.60, {
      mode: "stand",
      phase: q(t * 1.0, 20),
      expr: "dazed",
      blink: lidAt(t, 3),
      tilt: liveTilt(t, 3, 2.6),
      headTilt: liveHead(t, 3, 3.8) + 6,
      wave: q(Math.sin(t * 7.0), 10),
      look: 0,
      facing: 1,
    }, 0.84);
    out.fx.push({
      key: "fx|question|s9",
      cw: 300, ch: 300,
      draw: (p) => fxQuestion(p),
      x: -0.10, y: 2.35 + Math.sin(t * 2.5) * 0.04, z: -0.70,
      w: 0.50, h: 0.50,
    });
  } else if (id === 10) {
    // Shot 10 (1445..1724): "Tepat. Itu yang namanya gelembung..." — gelembung
    // mengembang lalu POP di f1560 (latar putih bersih).
    const popped = f >= 1560;
    addChar(WHO_SERIOUS, 0.0, 0, -0.60, {
      mode: "stand",
      phase: q(t * 1.0, 20),
      expr: popped ? "grin" : "stern",
      blink: lidAt(t, 1, [52.0]),
      tilt: liveTilt(t, 1, 2.4) + 2,
      headTilt: liveHead(t, 1, 3.5),
      prop: "pointer",
      wave: q(Math.sin(t * 4.0), 10),
      look: 1,
      facing: 1,
    }, 0.84);
    if (!popped) {
      // Gelembung membesar: u lokal 0→1 selama f1445-1559 (w 0,35→1,30).
      const gu = clamp01((f - 1445) / 115);
      const gw = 0.35 + 0.95 * smooth(gu);
      out.fx.push({
        key: `fx|bubble|grow|${q(gw, 40)}`,
        cw: 512, ch: 512,
        draw: (p) => fxBubble(p, t),
        x: 0.45, y: 1.55, z: -0.90,
        w: gw, h: gw, soft: true,
      });
    } else if (f < 1600) {
      // POP: burst sinar + cincin di titik gelembung (f1560-1599).
      const ct = q(t, 15);
      out.fx.push({
        key: `fx|burst|pop|${ct}`,
        cw: 520, ch: 520,
        draw: (p) => fxBurst(p, ct, "#fff3b0", 12, 40, 240),
        x: 0.45, y: 1.55, z: -0.90,
        w: 1.30, h: 1.30,
      });
    }
  } else if (id === 11) {
    // Shot 11 (1724..1780): "Empat ratus tahun lalu. Dan polanya? Masih sama..."
    // Santai di taman (3D f1724-1739; klip split+wipe f1740-1779).
    addChar(WHO_SANTAI, 0.0, 0, -0.55, {
      mode: "stand",
      phase: q(t * 1.1, 20),
      expr: "grin",
      blink: lidAt(t, 2),
      tilt: liveTilt(t, 2, 2.8) + 2,
      headTilt: liveHead(t, 2, 4.0),
      prop: "point_up",
      look: 1,
      facing: 1,
    }, 0.84);
  } else {
    // Shot 12 (1780..1917): trio hero — Serius pegang umbi KECIL di telapak tangan.
    addChar(WHO_SERIOUS, -0.62, 0, -0.56, {
      mode: "stand",
      phase: q(t * 1.2, 20),
      expr: "smile",
      blink: lidAt(t, 1),
      tilt: liveTilt(t, 1, 2.8) + 3,
      headTilt: liveHead(t, 1, 4.0),
      look: 1,
      facing: 1,
    }, 0.83);
    const hopSan = hopY(t, 59.1, 0.42, 0.16);
    addChar(WHO_SANTAI, 0.0, hopSan, -0.44, {
      mode: "stand",
      phase: q(t * 1.8, 20),
      expr: "laugh",
      blink: lidAt(t, 2, [59.1]),
      tilt: liveTilt(t, 2, 3.8) + 4,
      headTilt: liveHead(t, 2, 5.0),
      prop: "point_up",
      wave: q(Math.sin(t * 6.2), 10),
      facing: 1,
    }, 0.86);
    addChar(WHO_ANTUSIAS, 0.62, 0, -0.56, {
      mode: "stand",
      phase: q(t * 1.2, 20),
      expr: "laugh",
      blink: lidAt(t, 3),
      tilt: liveTilt(t, 3, 2.8) - 3,
      headTilt: liveHead(t, 3, 4.0),
      look: -1,
      facing: -1,
    }, 0.83);
    // Umbi kecil di telapak tangan Serius (FX, di depan dadanya).
    out.fx.push({
      key: "fx|bulb|palm",
      cw: 512, ch: 512,
      draw: (p) => fxTulipBulb(p),
      x: -0.62, y: 1.02, z: -0.45,
      w: 0.26, h: 0.23,
    });
  }

  return out;
};
