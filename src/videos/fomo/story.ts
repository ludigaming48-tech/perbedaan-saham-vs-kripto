// Timeline of "FOMO: Beli Karena Takut Ketinggalan?" (CeritaCuan #2): 12 shots,
// 1686 frames @ 30 fps = 56.2 s — locked to output/stock/video02/video-02-fomo_mix.wav
// (VO Hatch TTS ~152 wpm, dipakai ulang dari stok 2D) + video-02-fomo.ass.
// Camera grammar = demo "Perbedaan Saham vs Kripto" (story.ts):
// - Continuous slow push-ins, symmetric smootherstep glides (18-26 f)
// - Hard cuts on dramatic reframes (Macro Prop Inserts, OTS, Low-Angle Dutch, Cranes)
// - 7-frame sign-flipping impact kicks on punchline words
// - 2D PIL clips (gaya v2.3) menutupi beat objek: S3 (HP chat), S4 (split screen),
//   S5-trap (f480-539), S7-kertas (f700-809), S11-pasar (f1330-1439) —
//   frame 3D pada rentang itu TIDAK dirender (hemat ~520 frame).
// Sets: "room" (baru, buildRoomSet) / "volatile" (lorong gelap) / "split" (hero penutup).
// Karakter: Si Serius / Si Santai / Si Antusias (toon.ts).
import { LightName } from "../demo/lights";

export const FPS = 30;
export const TOTAL = 1686;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export type ShotDef = {
  id: number;
  a: number;
  b: number;
  light: LightName;
  sunAz?: number;
  sunEl?: number;
};

// 12 Shots locked to video-02-fomo_mix.wav (Tahap-3 shot table)
export const SHOTS: ShotDef[] = [
  { id: 1,  a: 0,    b: 90,   light: "day",    sunAz: 56, sunEl: 44 }, // 0.0-3.0s: "Temanmu cuan dari koin itu..." (Antusias + HP)
  { id: 2,  a: 90,   b: 180,  light: "day",    sunAz: 54, sunEl: 43 }, // 3.0-6.0s: "Itu namanya FOMO..." (Santai + Antusias)
  { id: 3,  a: 180,  b: 300,  light: "day",    sunAz: 55, sunEl: 44 }, // 6.0-10.0s: "Tapi semua orang di grup beli!" (KLIP 2D: HP chat)
  { id: 4,  a: 300,  b: 420,  light: "day",    sunAz: 54, sunEl: 43 }, // 10.0-14.0s: "Yang dipamerin cuma yang untung..." (KLIP 2D: split screen)
  { id: 5,  a: 420,  b: 540,  light: "space",  sunAz: 48, sunEl: 36 }, // 14.0-18.0s: "FOMO itu jebakan emosi..." (lorong gelap; klip jebakan f480-539)
  { id: 6,  a: 540,  b: 660,  light: "space",  sunAz: 46, sunEl: 36 }, // 18.0-22.0s: "Harga naik, kamu panik..." (Serius menahan Antusias)
  { id: 7,  a: 660,  b: 810,  light: "day",    sunAz: 56, sunEl: 44 }, // 22.0-27.0s: "Tiga langkah. Satu: tulis dulu..." (OTS menulis; klip kertas f700-809)
  { id: 8,  a: 810,  b: 960,  light: "day",    sunAz: 54, sunEl: 43 }, // 27.0-32.0s: "...Dua: tentukan batas..." (garis batas merah)
  { id: 9,  a: 960,  b: 1110, light: "night",  sunAz: 46, sunEl: 36 }, // 32.0-37.0s: "...Tiga: tidur dulu semalam..." (kamar malam + bulan)
  { id: 10, a: 1110, b: 1260, light: "golden", sunAz: 52, sunEl: 39 }, // 37.0-42.0s: "Kalau besok masih mau..." (pagi, kepala dingin)
  { id: 11, a: 1260, b: 1440, light: "day",    sunAz: 55, sunEl: 44 }, // 42.0-48.0s: "Ingat, pasar nggak ke mana-mana..." (pasar mini; klip f1330-1439)
  { id: 12, a: 1440, b: TOTAL, light: "golden", sunAz: 52, sunEl: 40 }, // 48.0-56.2s: "Beli karena paham, bukan karena takut." (hero 3 tokoh)
];

export const XFADE: Record<number, number> = { 5: 6, 7: 6, 9: 6, 12: 8 };
export const FLASH_AT = TOTAL; // tidak ada flash putih di FOMO (f di luar jangkauan = tidak pernah tampil)

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) {
      return [
        { id: s.id - 1, alpha: 1 },
        { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) },
      ];
    }
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

export type WorldState = {
  id: number;
  f: number;
  t: number;
  u: number;
  setKind: "split" | "room" | "volatile";
  showStars: boolean;
  showMoon: boolean;
  coinRot: number;
};

export const worldState = (id: number, f: number): WorldState => {
  const s = SHOTS[id - 1];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  let setKind: WorldState["setKind"] = "room";
  let showStars = false;
  let showMoon = false;

  if (id === 12) {
    setKind = "split";
  } else if (id === 5 || id === 6) {
    setKind = "volatile";
    showStars = true;
  } else if (id === 9) {
    setKind = "room";
    showStars = true;
    showMoon = true;
  } else {
    setKind = "room";
  }

  return {
    id,
    f,
    t,
    u,
    setKind,
    showStars,
    showMoon,
    coinRot: t * 2.4,
  };
};

// ---------------- Reference Camera Engine (sama seperti demo/story.ts) ----------------
export type CamPose = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<CamPose> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };

const mix = (a: CamPose, b: CamPose, k: number): CamPose => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3,
  look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k,
  roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): CamPose => ({ fov: 38, roll: 0, ...c });
const run = (keys: Key[], f: number): CamPose => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 22)));
  }
  return cur;
};
const T = (f: number) => f / FPS;

/** Push-in factor since f0: subject grows ~rate per frame; `punch` raises it for the first n frames */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 28) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 7, (n - i - 0.5) / 7));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<CamPose> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<CamPose> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });

// ---- Multi-Angle Beat Framings (Wide 32-39 <-> MCU 33-34, cut tiap 3-4 dtk) ----
// Shot 1 (0..90): Tight MCU on Si Antusias + HP ("Temanmu cuan dari koin itu...")
const S1a = (f: number) => dolly([-0.55, 1.30, 2.70], [-0.35, 1.38, -0.50], pushK(f, 0, 0.004, 0.008, 20), { fov: 33, roll: -0.05 });

// Shot 2 (90..180): Two-shot glide Santai -> Antusias, lalu MCU Santai menunjuk
const S2a = (f: number) => dolly([0.45, 1.56, 4.30], [-0.05, 1.38, -0.85], pushK(f, 90, 0.0026), { fov: 37, roll: 0.03 });
const S2b = (f: number) => dolly([-0.10, 1.50, 3.10], [0.30, 1.42, -0.55], pushK(f, 140, 0.0032, 0.0065, 18), { fov: 34, roll: -0.04 });

// Shot 3 (180..300): KLIP 2D HP chat — kamera 3D statis (tidak dirender)
const S3a = (f: number) => dolly([-0.23, 1.05, 0.85], [-0.23, 0.70, -0.50], 1, { fov: 20, roll: -0.03 });

// Shot 4 (300..420): KLIP 2D split screen — kamera 3D statis (tidak dirender)
const S4a = (f: number) => dolly([0.0, 1.76, 5.95], [0.0, 1.32, -1.25], pushK(f, 300, 0.0022), { fov: 39, roll: 0.015 });

// Shot 5 (420..540): Wide lorong gelap, Antusias berjalan ke jebakan (klip jebakan f480-539)
const S5a = (f: number) => dolly([-0.55, 1.60, 4.80], [0.0, 1.35, -1.00], pushK(f, 420, 0.0026), { fov: 38, roll: -0.04 });
const S5b = (f: number) => dolly([0.30, 1.20, 3.20], [-0.10, 0.90, -1.20], 1, { fov: 30, roll: 0.02 });

// Shot 6 (540..660): Two-shot Serius menahan bahu Antusias -> push-in ke tangan Serius
const S6a = (f: number) => dolly([0.30, 1.56, 4.20], [-0.05, 1.38, -0.90], pushK(f, 540, 0.0028), { fov: 37, roll: -0.03 });
const S6b = (f: number) => dolly([-0.15, 1.48, 3.00], [-0.35, 1.42, -0.55], pushK(f, 610, 0.0035, 0.0075, 20), { fov: 33, roll: 0.04 });

// Shot 7 (660..810): OTS Antusias menulis di meja (klip kertas f700-809) — REVISI test render: kamera lebih jauh/tinggi, kertas + badge masuk frame
// REVISI #2: kamera mundur lagi (z 1.30) + badge diperkecil/digeser (push-in akhir shot memotong badge kiri)
const S7a = (f: number) => dolly([0.20, 2.05, 1.30], [0.95, 1.15, -2.10], pushK(f, 660, 0.003, 0.006, 16), { fov: 38, roll: -0.02 });
const S7b = (f: number) => dolly([0.20, 2.05, 1.30], [0.95, 1.15, -2.10], 1, { fov: 38, roll: -0.02 });

// Shot 8 (810..960): Wide Serius menggambar garis batas -> Low-angle dari garis naik ke tokoh
const S8a = (f: number) => dolly([-0.50, 1.60, 4.60], [0.0, 1.30, -1.00], pushK(f, 810, 0.0026), { fov: 38, roll: -0.03 });
const S8b = (f: number) => dolly([0.15, 1.15, 3.40], [-0.10, 1.45, -0.80], pushK(f, 890, 0.003, 0.006, 18), { fov: 36, roll: 0.04 });

// Shot 9 (960..1110): Wide kamar malam, Antusias tidur -> slow crane naik — REVISI: kamera lebih dekat/ketat ke tempat tidur
const S9a = (f: number) => dolly([-0.10, 1.60, 3.60], [-0.85, 1.00, -2.70], pushK(f, 960, 0.0022), { fov: 34, roll: -0.02 });
const S9b = (f: number) => dolly([-0.10, 1.80, 3.60], [-0.85, 1.05, -2.70], pushK(f, 1040, 0.002), { fov: 34, roll: -0.02 });

// Shot 10 (1110..1260): Medium Antusias bangun, kepala dingin (push-in pelan) — REVISI: kamera lebih jauh, badge masuk frame, Antusias tidak tertutup selimut
const S10a = (f: number) => dolly([-0.45, 1.65, 3.10], [-0.35, 1.35, -2.10], pushK(f, 1110, 0.0028, 0.006, 22), { fov: 36, roll: 0.03 });

// Shot 11 (1260..1440): Wide pasar mini, Santai menunjuk (klip pasar/dompet f1330-1439) — REVISI: bidik lebih ke kanan supaya kios terlihat
const S11a = (f: number) => dolly([0.60, 1.70, 4.80], [0.65, 1.35, -1.30], pushK(f, 1260, 0.0026), { fov: 38, roll: -0.03 });
const S11b = (f: number) => dolly([0.60, 1.70, 4.80], [0.65, 1.35, -1.30], 1, { fov: 38, roll: -0.03 });

// Shot 12 (1440..1686): Hero three-shot di panggung FOMO -> slow push-in penutup
const S12a = (f: number) => dolly([0.08, 1.74, 5.75], [0.0, 1.35, -1.25], pushK(f, 1440, 0.0022), { fov: 39, roll: 0.015 });
const S12b = (f: number) => dolly([0.08, 1.70, 5.60], [0.0, 1.40, -1.25], pushK(f, 1560, 0.0015, 0.006, 24), { fov: 38, roll: 0.015 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [
    { f: 90, s: S2a },
    { f: 140, dur: 16, s: S2b },
  ],
  3: [{ f: 180, s: S3a }],
  4: [{ f: 300, s: S4a }],
  5: [
    { f: 420, s: S5a },
    { f: 480, cut: true, s: S5b },
  ],
  6: [
    { f: 540, s: S6a },
    { f: 610, dur: 18, s: S6b },
  ],
  7: [
    { f: 660, s: S7a },
    { f: 700, cut: true, s: S7b },
  ],
  8: [
    { f: 810, s: S8a },
    { f: 890, dur: 18, s: S8b },
  ],
  9: [
    { f: 960, s: S9a },
    { f: 1040, dur: 24, s: S9b },
  ],
  10: [{ f: 1110, s: S10a }],
  11: [
    { f: 1260, s: S11a },
    { f: 1330, cut: true, s: S11b },
  ],
  12: [
    { f: 1440, s: S12a },
    { f: 1560, dur: 24, s: S12b },
  ],
};

// Impact kicks on punchline words (perkiraan dari timing VO video-02, ±0.3 dtk)
const KICKS: [number, number][] = [
  [3.55, 1.00],  // "puncak." (f=107)
  [6.58, 1.15],  // "FOMO." (f=197)
  [13.90, 1.00], // "mana-mana!" (f=417)
  [21.50, 1.10], // "utuh." (f=645)
  [23.60, 1.20], // "jebakan emosi." (f=708)
  [29.80, 1.00], // "takut." (f=894)
  [32.10, 0.95], // "kena?" (f=963)
  [33.50, 1.15], // "Tiga langkah." (f=1005)
  [45.00, 1.00], // "kepala dingin." (f=1350)
  [50.70, 1.10], // "panik." (f=1521)
  [52.00, 1.20], // "paham," (f=1560)
];

export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};

export const camAt = (id: number, f: number): CamPose => {
  const c = run(CAMS[id] ?? CAMS[1], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return {
    ...c,
    look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m],
    roll: c.roll + a * 0.004,
  };
};

export const dofAt = (f: number): { cInf: number; focus?: (frame: number) => V3 } => {
  const s = shotAt(f);
  // Shallow DOF (cInf 10.8) on close-ups & OTS; crisp DOF (cInf 4.5) on wide/hero shots.
  // S12b CRISP (revisi test render): badge penutup hilang di f1600 saat DOF shallow — finale wajib tajam.
  if (
    s.id === 1 ||
    (s.id === 2 && f >= 140) ||
    (s.id === 6 && f >= 610) ||
    (s.id === 7 && f < 700) ||
    s.id === 10
  ) {
    return { cInf: 10.8 };
  }
  return { cInf: 4.5, focus: () => [0.0, 1.35, -0.85] };
};
