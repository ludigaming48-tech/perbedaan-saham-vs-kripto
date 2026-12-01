// Timeline of "TULIP MANIA: Bunga yang Harganya Gila" (CeritaCuan #3): 12 shots,
// 1917 frames @ 30 fps = 63.9 s — locked to output/stock/video03/video-03-tulip_mix.wav
// (VO dipakai ulang dari stok 2D) + video-03-tulip-v3.ass (retime whisper, small).
// Camera grammar = FOMO #2 (story.ts): continuous slow push-ins, symmetric
// smootherstep glides (18-26 f), hard cuts on dramatic reframes, 7-frame kicks.
// 2D PIL clips (gaya v2.3) menutupi beat objek: S3-bunga (f540-599), S4-koin
// (f690-746), S5-grafik-naik (f841-898), S8-grafik-jatuh (f1291-1352),
// S11-split-wipe (f1740-1779) — frame 3D pada rentang itu TIDAK dirender.
// Sets (baru, demo/build.ts): "auction" (balai lelang gelap) / "garden" (taman
// Belanda 1630-an) / "market" (pasar Belanda + papan grafik) / "white" (latar
// putih bersih) / "golden" (panggung penutup). Karakter: Si Serius / Si Santai /
// Si Antusias (toon.ts). 0 BADGE MELAYANG: tidak ada fx-badge di cast.ts — isi
// dibawa VO + caption karaoke + klip 2D + papan/panel LATAR (bagian set).
import { LightName } from "../demo/lights";

export const FPS = 30;
export const TOTAL = 1917;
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

// 12 Shots locked to video-03-tulip_mix.wav (naskah TAHAP-3 VIDEO 3).
// Fakta: Belanda 1637, umbi 3.000-4.200 gulden, tukang ±300 gulden/thn, puncak
// >10x gaji setahun, lelang Haarlem awal Feb 1637 tanpa penawar, jatuh ke 1-5%
// puncak. Klaim Mackay "setara rumah mewah" DIPERDEBATKAN — TIDAK dipakai.
export const SHOTS: ShotDef[] = [
  { id: 1,  a: 0,    b: 231,  light: "night",  sunAz: 46, sunEl: 30 }, // 0.0-7.7s: "Tahun 1637... satu umbi... >10x gaji setahun" (Santai + umbi di bantal beludru). Aturan 0: LOW / MACRO→MEDIUM / FRONTAL / DOLLY PELAN / NIGHT gelap + sorot
  { id: 2,  a: 231,  b: 388,  light: "night",  sunAz: 46, sunEl: 32 }, // 7.7-12.9s: "Bunga? BUNGA? Bukan emas, bukan rumah — bunga?!" (Antusias melongo + tulip raksasa). Aturan 0: EYE / MEDIUM→MCU / FRONTAL / PUNCH PUSH-IN / NIGHT
  { id: 3,  a: 388,  b: 627,  light: "day",    sunAz: 55, sunEl: 44 }, // 12.9-20.9s: "Semper Augustus... belasan umbi" (Santai + taman Belanda; klip bunga f540-599). Aturan 0: EYE→HIGH / WIDE→MEDIUM / FRONTAL / CRANE NAIK / DAY
  { id: 4,  a: 627,  b: 747,  light: "day",    sunAz: 54, sunEl: 43 }, // 20.9-24.9s: "Orang kaya berebut... harganya naik" (Serius narasi + pasar; klip koin f690-746). Aturan 0: EYE / WIDE / FRONTAL / GLIDE / DAY
  { id: 5,  a: 747,  b: 899,  light: "golden", sunAz: 52, sunEl: 39 }, // 24.9-30.0s: grafik naik curam, tokoh naik tangga harga (klip grafik f841-898). Aturan 0: EYE→HIGH / MEDIUM / FRONTAL / TRACKING NAIK / GOLDEN
  { id: 6,  a: 899,  b: 1061, light: "day",    sunAz: 55, sunEl: 44 }, // 30.0-35.4s: "Pedagang, tukang, pelaut... jual rumahnya" (antrean + kunci rumah). Aturan 0: EYE / WIDE / 3-4 / DOLLY MENYUSURI ANTREAN / DAY
  { id: 7,  a: 1061, b: 1199, light: "night",  sunAz: 46, sunEl: 30 }, // 35.4-40.0s: lelang Haarlem, palu terangkat, ruangan hening. Aturan 0: LOW-RINGAN / MEDIUM / FRONTAL / PUSH-IN PELAN / NIGHT redup + roll 0.08 TEGANG
  { id: 8,  a: 1199, b: 1353, light: "night",  sunAz: 46, sunEl: 28 }, // 40.0-45.1s: CRASH — grafik jatuh, umbi menggelinding, tokoh menunduk (klip jatuh f1291-1352). Aturan 0: HIGH / WIDE / FRONTAL / CRANE TURUN / NIGHT malam + roll -0.07
  { id: 9,  a: 1353, b: 1445, light: "night",  sunAz: 46, sunEl: 32 }, // 45.1-48.2s: "Jadi... semua orang beli karena semua orang beli?" (Antusias garuk helm + "?" FX). Aturan 0: EYE / MEDIUM / FRONTAL / PUSH-IN KE TANDA TANYA / NIGHT
  { id: 10, a: 1445, b: 1724, light: "day",    sunAz: 55, sunEl: 44 }, // 48.2-57.5s: "Itu namanya gelembung" — gelembung mengembang lalu POP (latar putih bersih). Aturan 0: EYE / MEDIUM→MACRO→MEDIUM / FRONTAL / DOLLY + CUT MACRO / DAY putih bersih
  { id: 11, a: 1724, b: 1780, light: "day",    sunAz: 55, sunEl: 44 }, // 57.5-59.3s: montase 1637→HP modern, wipe kiri→kanan (mayoritas klip 2D f1740-1779). Aturan 0: EYE / WIDE / FRONTAL / STATIC + WIPE / DAY
  { id: 12, a: 1780, b: TOTAL, light: "golden", sunAz: 52, sunEl: 40 }, // 59.3-63.9s: trio hero, Serius pegang umbi kecil, disclaimer 61.40-63.90. Aturan 0: EYE→HIGH / WIDE / FRONTAL / CRANE + GOLDEN
];

export const XFADE: Record<number, number> = {};
export const FLASH_AT = TOTAL; // tidak ada flash putih di Tulip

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
  setKind: "auction" | "garden" | "market" | "white" | "golden";
  showStars: boolean;
  showMoon: boolean;
  coinRot: number;
};

export const worldState = (id: number, f: number): WorldState => {
  const s = SHOTS[id - 1];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  let setKind: WorldState["setKind"] = "auction";
  if (id === 3 || id === 11) setKind = "garden";
  else if (id === 4 || id === 5 || id === 6) setKind = "market";
  else if (id === 10) setKind = "white";
  else if (id === 12) setKind = "golden";
  else setKind = "auction";

  return {
    id,
    f,
    t,
    u,
    setKind,
    showStars: false,
    showMoon: false,
    coinRot: t * 2.4,
  };
};

// ---------------- Reference Camera Engine (sama seperti demo/story.ts & fomo/story.ts) ----------------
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

// ---- Shot 1 (0..231): Macro umbi di bantal beludru -> medium Santai menunjuk
// S1a MACRO (f0-119): kamera rendah y 0,62, bidik umbi (x -0,20, y 0,93, z -0,95 di
// atas bantal; pedestal kayu + bantal beludru di buildTulipAuctionSet). fov 19 =
// macro OBJEK (Aturan 4: 18-24 hanya untuk objek, bukan karakter). Santai
// (x 0,40, z -0,85) berdiri di luar frame macro — hanya pointer-nya sesekali masuk.
// S1b MEDIUM (f120-230): Santai utuh + umbi + karpet beludru + podium.
// Aturan 0 S1a: LOW (y 0,62) / MACRO (fov 19) / FRONTAL / DOLLY PELAN / NIGHT.
// Aturan 0 S1b: EYE / MEDIUM (fov 33) / FRONTAL / DOLLY PELAN / NIGHT.
const S1a = (f: number) => dolly([-0.20, 0.62, 1.55], [-0.20, 0.93, -0.95], pushK(f, 0, 0.0008), { fov: 19, roll: 0.05 });
// v3.2: z 3,30→3,70 + fov 33→35 + pushK 0,002→0,0006 — v3.0/v3.1: push-in 20%
// (k 0,80) menyempitkan setengah-lebar 0,69→0,55 < 0,67 (Santai x 0,40 +
// setengah-badan 0,22 dari sumbu bidik) → Santai TERPOTONG tepi kanan
// sepanjang S1b (terlihat di cue227/f227). Kini 0,76 > 0,67 di akhir shot.
const S1b = (f: number) => dolly([0.35, 1.45, 3.70], [-0.05, 1.15, -0.85], pushK(f, 120, 0.0006), { fov: 35, roll: 0.03 });

// ---- Shot 2 (231..388): Antusias melongo + tulip raksasa di belakang
// S2a MEDIUM (f231-319): Antusias (x -0,15) + bunga raksasa FX (x 0,45, y 1,75).
// S2b MCU PUNCH (f320-387): push-in cepat ke wajah melongo saat "BUNGA?" kedua.
// Aturan 0: EYE / MEDIUM→MCU (fov 34→30) / FRONTAL / PUNCH PUSH-IN / NIGHT.
const S2a = (f: number) => dolly([0.30, 1.55, 3.40], [0.05, 1.35, -0.80], pushK(f, 231, 0.002), { fov: 34, roll: 0.03 });
const S2b = (f: number) => dolly([-0.15, 1.45, 2.20], [-0.15, 1.30, -0.55], pushK(f, 320, 0.003, 0.008, 18), { fov: 30, roll: -0.04 });

// ---- Shot 3 (388..627): Santai + Semper Augustus, taman Belanda — slow crane naik
// S3a CRANE (f388-539): kamera naik y 1,15→2,10 + bidik naik umbi→mahkota bunga
// (Aturan 2 SKALA/WOW: tilt-up perlahan). S3b MEDIUM (f600-626, sesudah klip bunga
// f540-599): Santai utuh + bunga di tangan.
// Aturan 0 S3a: EYE→HIGH / WIDE (fov 36) / FRONTAL / CRANE NAIK / DAY.
// Aturan 0 S3b: EYE / MEDIUM (fov 32) / FRONTAL / DOLLY PELAN / DAY.
const S3a = (f: number) => {
  const u = smooth((f - 388) / 152);
  return dolly([0.15, lerp(1.15, 2.10, u), 3.60], [0.10, lerp(1.15, 1.65, u), -0.85], pushK(f, 388, 0.0012), { fov: 36, roll: 0.02 });
};
const S3b = (f: number) => dolly([0.25, 1.50, 2.90], [0.15, 1.30, -0.70], pushK(f, 600, 0.002), { fov: 32, roll: -0.02 });

// ---- Shot 4 (627..747): Serius narasi + pasar berebut, koin emas beterbangan
// S4a WIDE GLIDE (f627-689, sebelum klip koin f690-746): kamera menyusuri
// kerumunan dari kiri ke kanan (x -0,60→0,60), Serius tengah + Santai/Antusias
// di sisi sebagai pedagang berebut.
// Aturan 0: EYE / WIDE (fov 38) / FRONTAL / GLIDE / DAY.
const S4a = (f: number) => {
  const u = smooth((f - 627) / 63);
  return dolly([lerp(-0.60, 0.60, u), 1.70, 5.20], [0.0, 1.30, -1.20], pushK(f, 627, 0.0012), { fov: 38, roll: 0.02 });
};
const S4b = (f: number) => dolly([0.0, 1.70, 5.20], [0.0, 1.30, -1.20], 1, { fov: 38, roll: 0.02 });

// ---- Shot 5 (747..899): Grafik harga naik curam — tracking naik mengikuti grafik
// S5a TRACKING (f747-840, sebelum klip grafik f841-898): kamera + bidik naik
// y 1,30→2,10 mengikuti Antusias + Santai di tangga harga (market set: papan
// grafik + 4 anak tangga di z -2,55).
// Aturan 0: EYE→HIGH / MEDIUM (fov 34) / FRONTAL / TRACKING NAIK / GOLDEN.
const S5a = (f: number) => {
  const u = smooth((f - 747) / 94);
  return dolly([0.0, lerp(1.30, 2.10, u), 3.40], [0.0, lerp(1.40, 2.20, u), -2.55], pushK(f, 747, 0.0012), { fov: 34, roll: -0.03 });
};
const S5b = (f: number) => dolly([0.0, 2.10, 3.40], [0.0, 2.20, -2.55], 1, { fov: 34, roll: -0.03 });

// ---- Shot 6 (899..1061): Antrean pedagang/tukang/pelaut — slow dolly menyusuri antrean
// S6a DOLLY (f899-1060): kamera bergerak sejajar antrean x -0,25→0,25, bidik
// mengikuti kamera (look-x = cam-x); Antusias (tengah) memegang kunci rumah.
// v3.1: z 3,80→5,00 + fov 36→42 + dolly ±0,80→±0,25 + tanpa push-in —
// v3.0: Santai (x -0,65) + Serius (x +0,65) TERPOTONG di kedua tepi
// (setengah-lebar terlihat 0,82 < 0,95). Kini 1,23 > 1,12 (ujung terjauh).
// Aturan 0: EYE / WIDE (fov 42) / 3-4 / DOLLY MENYUSURI / DAY — beda dari S5a
// (tracking naik + golden) dan S7a (push-in + night) di ≥3 dimensi (Aturan 1).
const S6a = (f: number) => {
  const u = smooth((f - 899) / 162);
  const cx = lerp(-0.25, 0.25, u);
  return dolly([cx, 1.60, 5.00], [cx, 1.30, -0.70], 1, { fov: 42, roll: 0.02 });
};

// ---- Shot 7 (1061..1199): Lelang Haarlem — juru lelang angkat palu, ruangan hening
// S7a PUSH-IN TEGANG: Serius (juru lelang, z -2,75 di belakang podium) angkat palu
// ["hammer", 0]; Santai + Antusias di sisi menunduk. Low-angle ringan (y 1,35,
// bidik y 1,45), roll 0,08 (Aturan 5: tegang 0,06-0,12), light night redup.
// STATIC di akhir (hening): pushK kecil 0,0012.
// Aturan 0: LOW-RINGAN / MEDIUM (fov 32) / FRONTAL / PUSH-IN PELAN / NIGHT.
const S7a = (f: number) => dolly([0.15, 1.35, 2.60], [0.05, 1.45, -2.40], pushK(f, 1061, 0.0012), { fov: 32, roll: 0.08 });

// ---- Shot 8 (1199..1353): CRASH — high-angle + malam, grafik jatuh, umbi menggelinding
// S8a HIGH-ANGLE (f1199-1290, sebelum klip jatuh f1291-1352): kamera y 2,70
// menunduk ke tokoh menunduk (headTilt +14, expr dazed); umbi FX menggelinding
// x -0,70→0,70 selama shot (posisi dihitung di cast.ts dari ws.u).
// Aturan 0: HIGH (y 2,70) / WIDE (fov 36) / FRONTAL / CRANE TURUN PELAN / NIGHT + roll -0,07.
const S8a = (f: number) => dolly([0.0, 2.70, 2.60], [0.0, 0.70, -0.90], pushK(f, 1199, 0.0008), { fov: 36, roll: -0.07 });

// ---- Shot 9 (1353..1445): Antusias garuk helm + tanda tanya besar di atas kepala
// S9a MEDIUM→PUSH-IN: bidik naik dari wajah (y 1,35) ke tanda "?" FX
// (y 2,35) selama shot — zoom ke karakter + FX, bukan badge.
// Aturan 0: EYE / MEDIUM (fov 32) / FRONTAL / PUSH-IN + TILT-UP RINGAN / NIGHT.
const S9a = (f: number) => {
  const u = smooth((f - 1353) / 92);
  return dolly([0.10, 1.55, 3.00], [-0.05, lerp(1.35, 1.95, u), -0.65], pushK(f, 1353, 0.002, 0.005, 20), { fov: 32, roll: 0.04 });
};

// ---- Shot 10 (1445..1724): Serius + gelembung sabun raksasa mengembang lalu POP
// S10a MEDIUM (f1445-1559): gelembung FX membesar (w 0,35→1,30) di samping Serius.
// S10m MACRO INSERT (f1560-1639, CUT): pop di f1560 — burst FX + gelembung hilang;
// kamera macro fov 20 ke titik pop (Aturan 4: macro untuk objek).
// S10c MEDIUM-WIDE (f1640-1723, CUT): Serius lanjut menjelaskan, tanpa gelembung.
// Aturan 0: EYE / MEDIUM→MACRO→MEDIUM / FRONTAL / DOLLY + 2 CUT / DAY putih bersih.
const S10a = (f: number) => dolly([-0.35, 1.60, 3.20], [0.15, 1.45, -0.80], pushK(f, 1445, 0.0016), { fov: 33, roll: 0.02 });
const S10m = (f: number) => dolly([0.30, 1.55, 2.00], [0.45, 1.55, -0.90], pushK(f, 1560, 0.004, 0.008, 16), { fov: 20, roll: -0.05 });
const S10c = (f: number) => dolly([-0.30, 1.65, 3.60], [0.0, 1.40, -0.70], pushK(f, 1640, 0.0012), { fov: 35, roll: 0.02 });

// ---- Shot 11 (1724..1780): Montase 1637→HP modern — mayoritas klip 2D (split + wipe)
// S11a WIDE (f1724-1739, sebelum klip f1740-1779): Santai di taman, static.
// Aturan 0: EYE / WIDE (fov 38) / FRONTAL / STATIC / DAY.
const S11a = (f: number) => dolly([0.40, 1.70, 4.60], [0.0, 1.30, -0.60], 1, { fov: 38, roll: -0.02 });

// ---- Shot 12 (1780..1917): Trio hero, Serius pegang umbi kecil — wide golden + crane rise
// S12a WIDE (f1780-1859): trio utuh + banner + plinth kiri/kanan.
// S12b CRANE + PUSH-IN (f1860-1916, glide 24f): kamera naik y 1,74→2,25 + maju
// v3.1: z 5,00→5,30 + look-x -0,45→-0,20 + fov 34→44 — v3.0: Antusias
// (x 0,85) setengah keluar frame kanan di akhir push-in (1,35 > 1,21).
// Kini 1,34 > 1,27 (tepi kanan Antusias dari sumbu bidik). Glide 37→44
// terbaca sebagai crane reveal ke umbi di telapak Serius.
// z 5,60→5,00 + bidik ke umbi di telapak Serius (x -0,62, y 1,02).
// Aturan 0: EYE→HIGH / WIDE (fov 37→34) / FRONTAL / CRANE + PUSH-IN / GOLDEN.
const S12a = (f: number) => dolly([0.08, 1.74, 5.60], [0.0, 1.35, -1.25], pushK(f, 1780, 0.001), { fov: 37, roll: 0.015 });
const S12b = (f: number) => dolly([0.30, 2.25, 5.30], [-0.20, 1.15, -0.60], 1, { fov: 44, roll: 0.015 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 120, cut: true, s: S1b },
  ],
  2: [
    { f: 231, s: S2a },
    { f: 320, cut: true, s: S2b },
  ],
  3: [
    { f: 388, s: S3a },
    { f: 540, cut: true, s: S3a },
    { f: 600, cut: true, s: S3b },
  ],
  4: [
    { f: 627, s: S4a },
    { f: 690, cut: true, s: S4b },
  ],
  5: [
    { f: 747, s: S5a },
    { f: 841, cut: true, s: S5b },
  ],
  6: [{ f: 899, s: S6a }],
  7: [{ f: 1061, s: S7a }],
  8: [
    { f: 1199, s: S8a },
    { f: 1291, cut: true, s: S8a },
  ],
  9: [{ f: 1353, s: S9a }],
  10: [
    { f: 1445, s: S10a },
    { f: 1560, cut: true, s: S10m },
    { f: 1640, cut: true, s: S10c },
  ],
  11: [{ f: 1724, s: S11a }],
  12: [
    { f: 1780, s: S12a },
    { f: 1860, dur: 24, s: S12b },
  ],
};

// Impact kicks on punchline words (onset whisper small, ±0.05 dtk)
const KICKS: [number, number][] = [
  [4.62, 1.00],  // "sepuluh" kali gaji (f=139)
  [8.28, 1.20],  // "BUNGA?" (f=248)
  [14.93, 1.00], // "Augustus," (f=448)
  [23.29, 1.00], // "berebut." (f=699)
  [33.19, 1.10], // "rumahnya" (f=996)
  [40.45, 1.20], // "jatuh" bebas (f=1214)
  [47.16, 1.00], // "beli?" (f=1415)
  [49.66, 1.10], // "gelembung." (f=1490)
  [59.06, 1.00], // "polanya?" (f=1772)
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
  // Shallow DOF (cInf 10.8) on macro/close-ups; crisp (4.5) on wide/hero.
  // S1a macro fokus ke umbi; S10m macro fokus ke titik pop gelembung.
  if (s.id === 1 && f < 120) return { cInf: 10.8, focus: () => [-0.20, 0.93, -0.95] };
  if (s.id === 2 && f >= 320) return { cInf: 10.8 };
  if (s.id === 7) return { cInf: 10.8, focus: () => [0.0, 1.45, -2.40] };
  if (s.id === 9) return { cInf: 10.8, focus: () => [-0.10, 1.90, -0.65] };
  if (s.id === 10 && f >= 1560 && f < 1640) return { cInf: 10.8, focus: () => [0.45, 1.55, -0.90] };
  return { cInf: 4.5, focus: () => [0.0, 1.35, -0.85] };
};
