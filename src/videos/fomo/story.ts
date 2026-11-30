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
  { id: 5,  a: 420,  b: 540,  light: "ember", sunAz: 48, sunEl: 30 }, // 14.0-18.0s: "FOMO itu jebakan emosi..." (lorong gelap; klip jebakan f480-539) — v2 TEGANG: light "ember" (merah/oranye, sunEl 30) + low-macro insert f445-479 (v3: diperpanjang dari f450). Aturan 0: LOW / MACRO / FRONTAL / DOLLY-CEPAT / EMBER
  { id: 6,  a: 540,  b: 660,  light: "space",  sunAz: 46, sunEl: 36 }, // 18.0-22.0s: "Harga naik, kamu panik..." (Serius menahan Antusias) — v2 ORBIT 3/4 f540-600 (Aturan 1: beda dari S5a low-macro & S7a OTS). Aturan 0: EYE / MEDIUM / 3-4 / ORBIT / SPACE
  { id: 7,  a: 660,  b: 810,  light: "day",    sunAz: 56, sunEl: 44 }, // 22.0-27.0s: "Tiga langkah. Satu: tulis dulu..." (OTS menulis; klip kertas f700-809)
  { id: 8,  a: 810,  b: 960,  light: "day",    sunAz: 54, sunEl: 43 }, // 27.0-32.0s: "...Dua: tentukan batas..." (garis batas merah) — v2 WIDE fov 39 (Aturan 1: beda dari S7a OTS & S9a high-angle). Aturan 0: EYE / WIDE / FRONTAL / DOLLY / DAY
  { id: 9,  a: 960,  b: 1110, light: "night",  sunAz: 46, sunEl: 30 }, // 32.0-37.0s: "...Tiga: tidur dulu semalam..." (kamar malam + bulan) — v2 SEPI: HIGH-ANGLE 15° ke bawah + static (sunEl 30 = lebih redup). Aturan 0: HIGH / MEDIUM / FRONTAL / STATIC / NIGHT
  { id: 10, a: 1110, b: 1260, light: "golden", sunAz: 52, sunEl: 39 }, // 37.0-42.0s: "Kalau besok masih mau..." (pagi, kepala dingin)
  { id: 11, a: 1260, b: 1440, light: "day",    sunAz: 55, sunEl: 44 }, // 42.0-48.0s: "Ingat, pasar nggak ke mana-mana..." (pasar mini; klip f1330-1439) — v2 WIDE + DOLLY-OUT (Aturan 1: beda dari S10a medium/dolly-in & S12a crane). Aturan 0: EYE / WIDE / FRONTAL / DOLLY-OUT / DAY
  { id: 12, a: 1440, b: TOTAL, light: "golden", sunAz: 52, sunEl: 40 }, // 48.0-56.2s: "Beli karena paham, bukan karena takut." (hero 3 tokoh) — v2 HERO: CRANE y 1,74→2,40 + ORBIT ringan f1560-1584, kamera mundur z 6,40 (papan PANIK/PAHAM utuh). v3: badge penutup DIHAPUS, kamera lebih dekat z 5,60/5,30 fov 37 (trio memenuhi frame). Aturan 0: EYE→HIGH / WIDE / FRONTAL / CRANE+ORBIT / GOLDEN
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
// v2 latar: dinding bercerita FOMO — 2 kartu notifikasi grup chat di dinding belakang (cast.ts fx|notif|*)
// + papan "3 LANGKAH ANTI FOMO" diturunkan ke y 2,60 (build.ts) supaya tidak terpotong.
// v3 (L 21:01, badge judul DIHAPUS): ECU WAJAH — kamera rapat ke wajah Antusias
// (z 2,70→1,77, fov 33→27, bidik y 1,25 = tengah wajah; push-in pelan supaya
// dagu tidak terpotong di akhir shot). KOREKSI dari uji test-run 46437136248:
// bidik y 1,52 TERLALU TINGGI — wajah jatuh ke bawah frame + dagu terpotong di
// f29 (pusat wajah terukur ~1,25 dari frame uji). Papan + kartu notif keluar
// frame di ECU — mereka tetap ada sebagai latar dan terbaca penuh di S11a.
// Aturan 0: EYE (y 1,35) / ECU (fov 27) / FRONTAL / DOLLY PELAN / DAY.
const S1a = (f: number) => dolly([-0.42, 1.35, 1.77], [-0.35, 1.25, -0.52], pushK(f, 0, 0.002, 0.006, 20), { fov: 27, roll: -0.05 });

// Shot 2 (90..180): Two-shot glide Santai -> Antusias, lalu MCU Santai menunjuk
// v3 (badge DIHAPUS): S2a dirapatkan (z 4,30→3,40, fov 37→33) + S2b MCU Santai
// lebih dekat (z 3,10→2,40, fov 34→30) — dua tokoh memenuhi frame tanpa badge.
// v3.1 (framing fix, terverifikasi di final v3.0): push-in v3 mendorong Antusias
// (x -0,55) keluar tepi kiri — f120 wajah setengah terpotong, f135 ~50% keluar.
// Perbaikan: z 3,40→3,80, fov 33→34, bidik x -0,05→-0,15 (tengah kedua tokoh),
// push 0,0026→0,0012 — kedua tokoh utuh sepanjang S2a, tetap lebih dekat dari v2.
// Aturan 0: EYE / MEDIUM→MCU / FRONTAL / DOLLY / DAY.
const S2a = (f: number) => dolly([0.45, 1.56, 3.80], [-0.15, 1.38, -0.85], pushK(f, 90, 0.0012), { fov: 34, roll: 0.03 });
const S2b = (f: number) => dolly([-0.10, 1.50, 2.40], [0.30, 1.42, -0.55], pushK(f, 140, 0.0032, 0.0065, 18), { fov: 30, roll: -0.04 });

// Shot 3 (180..300): KLIP 2D HP chat — kamera 3D statis (tidak dirender)
const S3a = (f: number) => dolly([-0.23, 1.05, 0.85], [-0.23, 0.70, -0.50], 1, { fov: 20, roll: -0.03 });

// Shot 4 (300..420): KLIP 2D split screen — kamera 3D statis (tidak dirender)
const S4a = (f: number) => dolly([0.0, 1.76, 5.95], [0.0, 1.32, -1.25], pushK(f, 300, 0.0022), { fov: 39, roll: 0.015 });

// Shot 5 (420..540): Wide lorong gelap, Antusias berjalan ke jebakan (klip jebakan f480-539)
// v2: S5a medium f420-449 (badge "JEBAKAN EMOSI" utuh) -> CUT ke S5m low-macro INSERT f450-479 (1 dtk, wajah tegang)
// v3 (badge DIHAPUS): S5a dirapatkan ke Antusias berjalan (z 4,80→3,60, fov 38→32,
// bidik mengikuti jalur jalan) + S5m DIPERPANJANG mulai f445 (35 frame, masih di
// dalam beat reaksi solo — klip jebakan f480-539 TIDAK dimakan).
// Aturan 0 S5a: EYE / MEDIUM-DEKAT / FRONTAL / DOLLY / EMBER. Aturan 0 S5m: LOW (y 0,55) / MACRO (fov 20) / FRONTAL / DOLLY-CEPAT / EMBER.
const S5a = (f: number) => dolly([-0.30, 1.55, 3.60], [0.10, 1.40, -0.80], pushK(f, 420, 0.0026), { fov: 32, roll: -0.04 });
const S5m = (f: number) => dolly([-0.55, 0.55, 2.40], [-0.20, 1.30, -0.80], pushK(f, 445, 0.005, 0.008, 20), { fov: 20, roll: -0.06 });
const S5b = (f: number) => dolly([0.30, 1.20, 3.20], [-0.10, 0.90, -1.20], 1, { fov: 30, roll: 0.02 });

// Shot 6 (540..660): Two-shot Serius menahan bahu Antusias -> push-in ke tangan Serius
// v2: S6a ORBIT 3/4 — kamera meluncur dari sisi kanan (x 1,10) ke depan (x 0,45) selama f540-600, roll melandai 0,05→-0,02.
// v3 (badge DIHAPUS): orbit DIPERTAHANKAN tapi lebih dekat — S6a z 3,20→2,80 / 4,00→3,40,
// fov 34→30, bidik ke titik tengah kedua tokoh (y 1,40); S6b MCU (z 3,00→2,30, fov 33→29).
// Aturan 0: EYE (y 1,60) / MEDIUM-DEKAT (fov 30) / 3-4 KANAN→FRONTAL / ORBIT 60f + DOLLY-IN pelan / SPACE.
const S6a = (f: number) => {
  const u = smooth((f - 540) / 60);
  return dolly([lerp(1.10, 0.45, u), 1.60, lerp(2.80, 3.40, u)], [-0.09, 1.40, -0.53], pushK(f, 540, 0.0012), { fov: 30, roll: lerp(0.05, -0.02, u) });
};
const S6b = (f: number) => dolly([-0.15, 1.48, 2.30], [-0.20, 1.40, -0.53], pushK(f, 610, 0.0035, 0.0075, 20), { fov: 29, roll: 0.04 });

// Shot 7 (660..810): OTS Antusias menulis di meja (klip kertas f700-809) — REVISI test render: kamera lebih jauh/tinggi, kertas + badge masuk frame
// REVISI #2: kamera mundur lagi (z 1.30) + badge diperkecil/digeser (push-in akhir shot memotong badge kiri)
// v2 (Aturan 6): OTS dipertahankan; DOF diubah CRISP di dofAt() supaya badge "LANGKAH 1" tajam (v1: lembut/blur).
// v3 (badge DIHAPUS): S7a OTS lebih dekat ke tangan + kertas (kamera z 1,30→0,60, fov 38→32,
// bidik y 1,05 = meja/tangan; hanya f660-699 — f700-809 klip 2D, jangan sentuh).
// v3.1 (framing fix, terverifikasi di final v3.0): z 0,60 TERLALU dekat — f680 wajah
// terpotong di tepi kanan + kertas/tangan hampir tak terlihat + slab merah foreground
// mendominasi pojok kanan bawah. Mundur: z 0,60→1,20, fov 32→36, bidik [0,95, 1,00]
// (tengah kepala–kertas), push 0,003→0,0015 — kepala + kertas + tangan masuk frame.
// Latar: meja kerja rapi + terang netral (day) — sudah sesuai situasi PENJELASAN, tidak diubah.
// Aturan 0: HIGH (y 1,90) / MEDIUM-DEKAT (fov 36) / OTS / DOLLY / DAY.
const S7a = (f: number) => dolly([0.20, 1.90, 1.20], [0.85, 1.00, -1.85], pushK(f, 660, 0.0015, 0.006, 16), { fov: 36, roll: -0.02 });
const S7b = (f: number) => dolly([0.20, 2.05, 1.30], [0.95, 1.15, -2.10], 1, { fov: 38, roll: -0.02 });

// Shot 8 (810..960): Wide Serius menggambar garis batas -> Low-angle dari garis naik ke tokoh
// v2: S8a WIDE (z 4,60→5,30, fov 38→39) — Aturan 1: beda dari S7a OTS & S9a high-angle (jarak + sudut).
// v3 (badge DIHAPUS): S8a dirapatkan (z 5,30→4,20, fov 39→35) + S8b MCU Serius + garis
// batas merah + Antusias (z 3,40→2,70, fov 36→31).
// v3.1 (framing fix, terverifikasi di final v3.0): S8b v3 mendorong Antusias (x +0,45)
// keluar tepi kanan — f905 wajah ~50% terpotong (pembicara tak terlihat saat bertanya
// "Terus gimana biar nggak kena?"). Perbaikan: z 2,70→2,90, fov 31→33, bidik x
// -0,05→+0,10 (tengah kedua tokoh: Serius x -0,20, Antusias x +0,45), push 0,003→0,0015.
// Aturan 0 S8a: EYE (y 1,60) / MEDIUM-WIDE (fov 35) / FRONTAL / DOLLY / DAY.
const S8a = (f: number) => dolly([-0.50, 1.60, 4.20], [0.0, 1.30, -1.00], pushK(f, 810, 0.0026), { fov: 35, roll: -0.03 });
const S8b = (f: number) => dolly([0.15, 1.15, 2.90], [0.10, 1.35, -1.00], pushK(f, 890, 0.0015, 0.006, 18), { fov: 33, roll: 0.04 });

// Shot 9 (960..1110): Wide kamar malam, Antusias tidur -> slow crane naik — REVISI: kamera lebih dekat/ketat ke tempat tidur
// v2: HIGH-ANGLE SEPI (Aturan 2) — kamera y 2,45 (15° ke bawah, look y 1,00), STATIC lalu crane pelan y→2,55.
// v3 (badge DIHAPUS): lebih dekat ke Antusias di kasur — S9a y 2,45→2,20, z 3,60→2,90,
// fov 32→29, bidik ke kepala/kasur (-0,90, 1,10, -2,90); S9b crane y 2,55→2,30.
// Aturan 0: HIGH (y 2,20) / MEDIUM-DEKAT (fov 29) / FRONTAL / STATIC + CRANE PELAN / NIGHT redup.
const S9a = (f: number) => dolly([-0.10, 2.20, 2.90], [-0.90, 1.10, -2.90], 1, { fov: 29, roll: -0.02 });
const S9b = (f: number) => dolly([-0.10, 2.30, 2.90], [-0.90, 1.10, -2.90], pushK(f, 1040, 0.0012), { fov: 29, roll: -0.02 });

// Shot 10 (1110..1260): Medium Antusias bangun, kepala dingin (push-in pelan) — REVISI: kamera lebih jauh, badge masuk frame, Antusias tidak tertutup selimut
// v3 (badge DIHAPUS): zoom ke Antusias bangun/meregang — z 3,10→2,40, fov 36→31,
// bidik y 1,40 = dada/wajah.
// Aturan 0: EYE (y 1,65) / MEDIUM-DEKAT (fov 31) / FRONTAL / DOLLY / GOLDEN.
const S10a = (f: number) => dolly([-0.45, 1.65, 2.40], [-0.30, 1.40, -2.05], pushK(f, 1110, 0.0028, 0.006, 22), { fov: 31, roll: 0.03 });

// Shot 11 (1260..1440): Wide pasar mini, Santai menunjuk (klip pasar/dompet f1330-1439) — REVISI: bidik lebih ke kanan supaya kios terlihat
// v2: WIDE + DOLLY-OUT pelan (k 1→1,15) — Aturan 1: beda dari S10a medium/dolly-in & S12a crane (jarak + gerakan + suasana).
// v3 (badge DIHAPUS): zoom ke Santai + Antusias + dompet, f1260-1329 saja — z 5,60→4,40,
// fov 40→34, dolly-out diperkecil (k 1→1,08), bidik ke tengah kedua tokoh (0,30, 1,35, -0,55).
// Aturan 0: EYE (y 1,70) / MEDIUM-WIDE (fov 34, z 4,40) / FRONTAL / DOLLY-OUT RINGAN / DAY.
const S11a = (f: number) => dolly([0.60, 1.70, 4.40], [0.30, 1.35, -0.55], 1 + 0.08 * smooth((f - 1260) / 70), { fov: 34, roll: -0.03 });
const S11b = (f: number) => dolly([0.60, 1.70, 5.60], [0.65, 1.35, -1.30], 1.15, { fov: 40, roll: -0.03 });

// Shot 12 (1440..1686): Hero three-shot di panggung FOMO -> slow push-in penutup
// v2: CRANE + ORBIT — kamera mundur (z 5,75→6,40, fov 40) lalu crane naik y 1,74→2,40 + geser x 0,08→0,55 (orbit ringan) f1560-1584.
// v3 (badge penutup DIHAPUS, L 21:01 tanpa kecuali): crane + orbit DIPERTAHANKAN,
// kamera lebih dekat ke trio — S12a z 6,40→5,60, fov 40→37; S12b z 6,10→5,30,
// y 2,40→2,25, fov 40→37. Trio memenuhi frame tanpa badge; papan PANIK/PAHAM
// (y 2,66, z -1,88) + banner (y 3,22) tetap masuk frame (cek verifikasi f1500/f1660).
// Aturan 0: EYE→HIGH (crane) / MEDIUM-WIDE (fov 37) / FRONTAL / CRANE + ORBIT / GOLDEN. Push-in diganti crane supaya papan PANIK/PAHAM tidak terpotong.
const S12a = (f: number) => dolly([0.08, 1.74, 5.60], [0.0, 1.35, -1.25], pushK(f, 1440, 0.001), { fov: 37, roll: 0.015 });
const S12b = (f: number) => dolly([0.55, 2.25, 5.30], [0.0, 1.30, -1.25], 1, { fov: 37, roll: 0.015 });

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
    { f: 445, cut: true, s: S5m }, // v3: insert diperpanjang f445-479 (was f450)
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
  // v2 (Aturan 6): S7 DIKELUARKAN dari shallow — badge biru "LANGKAH 1" lembut/blur di v1 karena di luar
  // bidang fokus; dengan crisp DOF + focus [0, 1.35, -0.85] (jarak fokus ≈ jarak badge 2,3 m) badge tajam.
  if (
    s.id === 1 ||
    (s.id === 2 && f >= 140) ||
    (s.id === 6 && f >= 610) ||
    s.id === 10
  ) {
    return { cInf: 10.8 };
  }
  return { cInf: 4.5, focus: () => [0.0, 1.35, -0.85] };
};
