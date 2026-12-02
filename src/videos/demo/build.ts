// Procedural 3D sets & props for "Perbedaan Saham vs Kripto"
// Built on the proven two-tone Lambert + InkPass + hand-painted Canvas2D texture pipeline.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rng, ctex, rep, grassHD, stoneHD, planksHD, beamHD } from "./paint";
import { twoTone } from "./shade";
import { NOINK } from "./ink";

export type Kit = Record<string, THREE.Object3D>;
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------- materials (shared, cached, all two-tone shaded) ----------------
const mats = new Map<string, THREE.Material>();
export const lam = (key: string, make: () => THREE.MeshLambertMaterialParameters) => {
  let m = mats.get(key) as THREE.MeshLambertMaterial | undefined;
  if (!m) {
    m = twoTone(new THREE.MeshLambertMaterial(make()));
    mats.set(key, m);
  }
  return m;
};

const f32 = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) => {
  const out = new Float32Array(a.count * a.itemSize);
  for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k);
  return new THREE.Float32BufferAttribute(out, a.itemSize);
};

export class Batch {
  private g = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(geo: THREE.BufferGeometry, mat: THREE.Material, m?: THREE.Matrix4) {
    const src = geo.index ? geo.toNonIndexed() : geo;
    const x = new THREE.BufferGeometry();
    x.setAttribute("position", f32(src.attributes.position));
    if (src.attributes.normal) x.setAttribute("normal", f32(src.attributes.normal)); else x.computeVertexNormals();
    x.setAttribute("uv", src.attributes.uv ? f32(src.attributes.uv) : new THREE.Float32BufferAttribute(new Float32Array(src.attributes.position.count * 2), 2));
    if (m) x.applyMatrix4(m);
    const l = this.g.get(mat);
    if (l) l.push(x); else this.g.set(mat, [x]);
  }
  build(parent: THREE.Object3D, cast = true) {
    for (const [mat, list] of this.g) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), mat);
      mesh.castShadow = cast; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
      parent.add(mesh);
    }
    this.g.clear();
  }
}

// ---------------- cartoon trees ----------------
const LEAF = ["#5aa83c", "#4c9a37", "#69b545", "#55a243", "#3f8f3c"];
const leafTex = (i: number) => ctex("leafS" + i, 256, 128, (g) => {
  const base = new THREE.Color(LEAF[i % LEAF.length]), top = base.clone().offsetHSL(0.01, 0.03, 0.08), bot = base.clone().offsetHSL(-0.01, 0, -0.08);
  const gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, "#" + top.getHexString()); gr.addColorStop(0.5, "#" + base.getHexString()); gr.addColorStop(1, "#" + bot.getHexString());
  g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
});
const leafMat = (i: number) => lam("leafS" + i, () => ({ map: leafTex(i) }));
const barkMat = () => lam("barkS", () => ({ color: "#8f5d3b" }));
const SPH = new THREE.SphereGeometry(1, 14, 10);
const TRUNK = new THREE.CylinderGeometry(0.55, 1, 1, 8, 1).translate(0, 0.5, 0);

export const addTree = (b: Batch, x: number, y: number, z: number, h: number, seed: number) => {
  const r = rng(Math.abs(Math.floor(seed * 97 + 13)));
  const leaf = leafMat(Math.floor(r() * 4));
  const tr = 0.07 * h, th = 0.42 * h;
  b.add(TRUNK, barkMat(), new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion(), V(tr, th, tr)));
  const cy = y + 0.62 * h;
  const put = (dx: number, dy: number, dz: number, rad: number) =>
    b.add(SPH, leaf, new THREE.Matrix4().compose(V(x + dx, cy + dy, z + dz), new THREE.Quaternion(), V(rad, rad * 0.88, rad)));
  put(0, 0, 0, 0.28 * h);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + r() * 0.5, d = 0.18 * h;
    put(Math.cos(a) * d, -0.05 * h, Math.sin(a) * d, 0.21 * h);
  }
  put(0, 0.16 * h, 0, 0.19 * h);
};

/** Helper to draw auto-fitted text inside Canvas2D textures so it never clips */
const fitText = (
  g: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  maxW: number,
  startPx: number,
  weight = "900",
  family = "sans-serif"
) => {
  let sz = startPx;
  g.font = `${weight} ${sz}px ${family}`;
  while (g.measureText(text).width > maxW && sz > 16) {
    sz -= 2;
    g.font = `${weight} ${sz}px ${family}`;
  }
  g.fillText(text, cx, cy);
};

// ---------------- Hand-Painted Custom Canvas2D Textures ----------------

/** Polished cream & emerald marble floor tiles for Bursa Efek Hall */
export const marbleTileTex = () => ctex("sahamMarbleTileHD", 1024, 1024, (g, r) => {
  const S = 1024, N = 4, T = S / N;
  g.fillStyle = "#b5aa99"; g.fillRect(0, 0, S, S);
  const cols = ["#f5efe6", "#eee7dc", "#f8f3eb", "#e9e0d2"];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const px = x * T, py = y * T;
    g.fillStyle = cols[(x + y * 3) % cols.length];
    g.fillRect(px + 5, py + 5, T - 10, T - 10);
    g.strokeStyle = "rgba(180, 160, 130, 0.35)";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(px + 20, py + 40 + r() * 80);
    g.quadraticCurveTo(px + 128, py + 120, px + 230, py + 60 + r() * 120);
    g.stroke();
    if ((x + y) % 2 === 0) {
      g.fillStyle = "#1f5a4c";
      g.beginPath();
      g.moveTo(px + T / 2, py + T / 2 - 18);
      g.lineTo(px + T / 2 + 18, py + T / 2);
      g.lineTo(px + T / 2, py + T / 2 + 18);
      g.lineTo(px + T / 2 - 18, py + T / 2);
      g.closePath();
      g.fill();
    }
  }
});

/** Dark Cyberpunk Neon Grid Floor for Blockchain Lab & Volatile Room */
export const cyberGridTex = (lineCol = "#00e5ff", bgCol = "#16192b") => ctex("cyberGrid_" + lineCol, 1024, 1024, (g) => {
  g.fillStyle = bgCol; g.fillRect(0, 0, 1024, 1024);
  const N = 4, T = 1024 / N;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const px = x * T, py = y * T;
    g.fillStyle = (x + y) % 2 === 0 ? "#1d2238" : "#181c30";
    g.fillRect(px + 6, py + 6, T - 12, T - 12);
    g.strokeStyle = lineCol;
    g.lineWidth = 4;
    g.strokeRect(px + 4, py + 4, T - 8, T - 8);
  }
});

/** Warm patterned rug for Auto Rejection & Fundamental Studio */
export const rugTex = (baseCol = "#8f2d38", trimCol = "#e0a84c") => ctex("sahamRug_" + baseCol, 512, 512, (g) => {
  g.fillStyle = baseCol; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = trimCol; g.lineWidth = 18;
  g.strokeRect(28, 28, 456, 456);
  g.strokeStyle = "#fff5dc"; g.lineWidth = 6;
  g.strokeRect(54, 54, 404, 404);
  g.fillStyle = trimCol;
  g.beginPath(); g.ellipse(256, 256, 135, 90, 0, 0, Math.PI * 2); g.fill();
});

/** Plinth Signboard texture (auto-fitted) */
export const plinthSignTex = (title: string, sub: string, bg: string, badgeCol: string) =>
  ctex("sahamSign_" + title + sub, 512, 256, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 512, 256);
    g.strokeStyle = "#241726"; g.lineWidth = 14;
    g.strokeRect(8, 8, 496, 240);
    g.fillStyle = "#ffffff"; g.textAlign = "center";
    fitText(g, title, 256, 82, 456, 46);
    g.fillStyle = badgeCol;
    g.fillRect(28, 118, 456, 102);
    g.strokeRect(28, 118, 456, 102);
    g.fillStyle = "#241726";
    fitText(g, sub, 256, 184, 430, 40);
  });

/** Overhead Banner Texture (compact width so it NEVER clips 9:16 edges) */
export const headerBannerTex = (line1: string, line2: string, bg: string, topCol: string) =>
  ctex("sahamHdr_" + line1, 1024, 256, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 1024, 256);
    g.strokeStyle = "#241726"; g.lineWidth = 16;
    g.strokeRect(12, 12, 1000, 232);
    g.fillStyle = topCol; g.textAlign = "center";
    fitText(g, line1, 512, 110, 940, 68);
    g.fillStyle = "#ffffff";
    fitText(g, line2, 512, 196, 940, 48);
  });

/** Golden Bitcoin 3D Coin Face Texture ("₿") */
export const btcCoinTex = () => ctex("btcCoinTexHD", 512, 512, (g) => {
  g.fillStyle = "#f39c12"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#ffd43b";
  g.strokeStyle = "#241726"; g.lineWidth = 18;
  g.beginPath(); g.arc(256, 256, 220, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#f39c12";
  g.beginPath(); g.arc(256, 256, 175, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#241726"; g.textAlign = "center";
  g.font = "900 220px 'Segoe UI', Arial, sans-serif";
  g.fillText("₿", 256, 332);
});

/** Bursa Efek Wall Clock & Schedule Board ("09:00 - 16:00 HARI KERJA") */
export const bursaClockTex = () => ctex("bursaClockTexHD", 512, 640, (g) => {
  g.fillStyle = "#1b4d3e"; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = "#e0a84c"; g.lineWidth = 16;
  g.strokeRect(12, 12, 488, 616);
  // Clock face at top
  g.fillStyle = "#fff9eb";
  g.strokeStyle = "#241726"; g.lineWidth = 12;
  g.beginPath(); g.arc(256, 200, 135, 0, Math.PI * 2); g.fill(); g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    g.beginPath();
    g.moveTo(256 + Math.cos(a) * 105, 200 + Math.sin(a) * 105);
    g.lineTo(256 + Math.cos(a) * 122, 200 + Math.sin(a) * 122);
    g.stroke();
  }
  g.fillStyle = "rgba(46, 204, 113, 0.35)";
  g.beginPath(); g.moveTo(256, 200); g.arc(256, 200, 95, Math.PI, Math.PI * 2.15); g.closePath(); g.fill();
  g.strokeStyle = "#241726"; g.lineWidth = 10;
  g.beginPath(); g.moveTo(256, 200); g.lineTo(175, 200); g.stroke();
  g.beginPath(); g.moveTo(256, 200); g.lineTo(256, 95); g.stroke();
  g.fillStyle = "#d9382e"; g.beginPath(); g.arc(256, 200, 12, 0, Math.PI * 2); g.fill();

  g.fillStyle = "#ffe66d";
  g.fillRect(36, 370, 440, 110);
  g.strokeRect(36, 370, 440, 110);
  g.fillStyle = "#241726"; g.textAlign = "center";
  fitText(g, "09:00 - 16:00 WIB", 256, 442, 410, 48);
  g.fillStyle = "#ffffff";
  fitText(g, "SENIN - JUMAT (HARI KERJA)", 256, 555, 450, 36);
});

/** Crypto 24/7 Widescreen Monitor Candlestick Texture */
export const cryptoMonitorTex = () => ctex("cryptoMonitorTexHD", 512, 320, (g) => {
  g.fillStyle = "#0d1326"; g.fillRect(0, 0, 512, 320);
  g.strokeStyle = "#00e5ff"; g.lineWidth = 10;
  g.strokeRect(6, 6, 500, 308);
  g.strokeStyle = "rgba(0, 229, 255, 0.18)"; g.lineWidth = 2;
  for (let x = 40; x < 500; x += 48) { g.beginPath(); g.moveTo(x, 12); g.lineTo(x, 300); g.stroke(); }
  for (let y = 40; y < 300; y += 48) { g.beginPath(); g.moveTo(12, y); g.lineTo(500, y); g.stroke(); }
  const candles = [
    [60, 190, 70, "#2ecc71"],
    [115, 150, 85, "#2ecc71"],
    [170, 175, 65, "#ff4757"],
    [225, 110, 95, "#2ecc71"],
    [280, 130, 80, "#ff4757"],
    [335, 75, 105, "#2ecc71"],
    [390, 50, 90, "#2ecc71"],
    [445, 35, 85, "#00e5ff"],
  ] as const;
  for (const [cx, top, h, col] of candles) {
    g.strokeStyle = col; g.lineWidth = 4;
    g.beginPath(); g.moveTo(cx + 14, top - 18); g.lineTo(cx + 14, top + h + 18); g.stroke();
    g.fillStyle = col;
    g.fillRect(cx, top, 28, h);
  }
  g.fillStyle = "#ffd43b"; g.textAlign = "left";
  // v2.4 P3(b): teks digeser ke dalam (x 28→64) — di S9a lama, tepi kiri monitor
  // keluar frame sehingga "BTC/USD" terbaca "C/USD". Kamera S9a juga ditarik mundur.
  fitText(g, "BTC/USD • 24/7 LIVE", 64, 52, 300, 30);
});

/** Auto Rejection (ARA / ARB) Chart Board Texture */
export const araBoardTex = () => ctex("araBoardTexHD", 768, 768, (g) => {
  g.fillStyle = "#142838"; g.fillRect(0, 0, 768, 768);
  g.strokeStyle = "#e0a84c"; g.lineWidth = 14;
  g.strokeRect(10, 10, 748, 748);
  // Top ARA Guardrail Zone
  g.fillStyle = "#1e824c";
  g.fillRect(28, 36, 712, 124);
  g.strokeStyle = "#241726"; g.lineWidth = 8;
  g.strokeRect(28, 36, 712, 124);
  g.fillStyle = "#ffe66d"; g.textAlign = "center";
  fitText(g, "BATAS ARA (+25%)", 384, 116, 650, 54);

  // Bottom ARB Guardrail Zone
  g.fillStyle = "#c0392b";
  g.fillRect(28, 608, 712, 124);
  g.strokeRect(28, 608, 712, 124);
  g.fillStyle = "#ffffff";
  fitText(g, "BATAS ARB (-15%)", 384, 688, 650, 54);

  // Safe controlled price wave in middle
  g.strokeStyle = "rgba(255,255,255,0.2)"; g.lineWidth = 3;
  for (let y = 210; y <= 550; y += 68) { g.beginPath(); g.moveTo(40, y); g.lineTo(728, y); g.stroke(); }

  g.strokeStyle = "#2ecc71"; g.lineWidth = 16;
  g.beginPath();
  g.moveTo(60, 480);
  g.lineTo(210, 390);
  g.lineTo(340, 420);
  g.lineTo(490, 240);
  g.lineTo(660, 175);
  g.stroke();

  g.fillStyle = "#ffffff";
  fitText(g, "TERKENDALI HARIAN", 384, 340, 620, 46);
});

/** Laporan Keuangan (Corporate Fundamental Sheet) on Table */
export const fundamentalTex = () => ctex("fundamentalTexHD", 1024, 768, (g) => {
  g.fillStyle = "#fff9eb"; g.fillRect(0, 0, 1024, 768);
  g.strokeStyle = "#1f5a4c"; g.lineWidth = 14;
  g.strokeRect(20, 20, 984, 728);
  g.fillStyle = "#1f5a4c";
  g.fillRect(44, 44, 936, 130);
  g.fillStyle = "#ffe66d"; g.textAlign = "center";
  fitText(g, "LAPORAN KEUANGAN PERUSAHAAN", 512, 128, 890, 52);

  const bars = [
    [110, 440, 150, "#2980b9", "Q1"],
    [250, 380, 210, "#2980b9", "Q2"],
    [390, 300, 290, "#27ae60", "Q3"],
    [530, 220, 370, "#2ecc71", "Q4"],
  ] as const;
  for (const [bx, top, h, col, lbl] of bars) {
    g.fillStyle = col;
    g.strokeStyle = "#241726"; g.lineWidth = 6;
    g.fillRect(bx, top, 95, h);
    g.strokeRect(bx, top, 95, h);
    g.fillStyle = "#241726";
    fitText(g, lbl, bx + 47, 645, 90, 36);
  }
  g.fillStyle = "#e8f8f5";
  g.fillRect(670, 220, 290, 370);
  g.strokeRect(670, 220, 290, 370);
  g.fillStyle = "#1f5a4c";
  fitText(g, "LABA BERSIH", 815, 310, 250, 38);
  g.fillStyle = "#27ae60";
  fitText(g, "+28.5%", 815, 410, 250, 64);
  g.fillStyle = "#241726";
  fitText(g, "FUNDAMENTAL KUAT", 815, 510, 250, 28);
});

/** Volatile Kripto Board Texture ("FLUKTUATIF TANPA BATAS") */
export const volatileBoardTex = () => ctex("volatileBoardTexHD", 768, 768, (g) => {
  g.fillStyle = "#1a0f2e"; g.fillRect(0, 0, 768, 768);
  g.strokeStyle = "#ff4757"; g.lineWidth = 14;
  g.strokeRect(10, 10, 748, 748);
  g.strokeStyle = "#ffd43b"; g.lineWidth = 8; g.setLineDash([24, 18]);
  g.beginPath(); g.moveTo(30, 110); g.lineTo(738, 110); g.stroke();
  g.beginPath(); g.moveTo(30, 650); g.lineTo(738, 650); g.stroke();
  g.setLineDash([]);

  g.strokeStyle = "#00e5ff"; g.lineWidth = 14;
  g.beginPath();
  g.moveTo(50, 520);
  g.lineTo(170, 160);
  g.lineTo(290, 610);
  g.lineTo(430, 65);
  g.lineTo(570, 680);
  g.lineTo(710, 90);
  g.stroke();

  g.fillStyle = "#ff4757";
  g.fillRect(54, 150, 660, 145);
  g.strokeStyle = "#241726"; g.lineWidth = 8;
  g.strokeRect(54, 150, 660, 145);
  g.fillStyle = "#ffe66d"; g.textAlign = "center";
  fitText(g, "TANPA AUTO REJECTION!", 384, 214, 620, 48);
  g.fillStyle = "#ffffff";
  fitText(g, "NAIK & TURUN DRASTIS", 384, 270, 620, 38);
});

// ===============================================================================================================
// HERO SET 1: SPLIT STAGE ARENA — SAHAM VS KRIPTO (Hook & Outro Comparison Stage)
// ===============================================================================================================
export const buildSplitSet = () => {
  const g = new THREE.Group();
  const b = new Batch();

  const floorM = lam("splitFloor", () => ({ map: rep(marbleTileTex(), 3, 3) }));
  const grassM = lam("splitGrass", () => ({ map: rep(grassHD(), 4, 4) }));
  const curbM = lam("splitCurb", () => ({ map: stoneHD("splitCurbHD") }));
  const plinthLeftM = lam("splitPlinthL", () => ({ color: "#1f4e3d" }));
  const plinthRightM = lam("splitPlinthR", () => ({ color: "#2c1b47" }));
  const towerWallM = lam("splitTowerWall", () => ({ color: "#dce6f2" }));
  const towerGlassM = lam("splitTowerGlass", () => ({ color: "#2980b9" }));
  const goldM = lam("splitGold", () => ({ color: "#f1c40f" }));
  const btcFaceM = lam("splitBtcFace", () => ({ map: btcCoinTex() }));
  const purpleM = lam("splitPurple", () => ({ color: "#8e44ad" }));
  const cyanM = lam("splitCyan", () => ({ color: "#00d2d3" }));
  const woodM = lam("splitWood", () => ({ map: beamHD() }));

  const signSahamM = lam("splitSignSaham", () => ({
    map: plinthSignTex("SAHAM (BEI)", "MODAL PERUSAHAAN", "#1b4d3e", "#2ecc71"),
  }));
  const signKriptoM = lam("splitSignKripto", () => ({
    map: plinthSignTex("KRIPTO (24/7)", "ASET DIGITAL", "#3c1e6e", "#ffd43b"),
  }));
  const bannerVsM = lam("splitBannerVs", () => ({
    map: headerBannerTex("SAHAM VS KRIPTO", "APA BEDANYA? YUK BAHAS!", "#1e272e", "#ffd43b"),
  }));

  // Floor: Polished marble stage foreground + grassy park behind
  b.add(new THREE.BoxGeometry(20, 0.4, 9).translate(0, -0.2, 1.5), floorM);
  b.add(new THREE.BoxGeometry(28, 0.4, 16).translate(0, -0.22, -10.5), grassM);
  b.add(new THREE.BoxGeometry(12, 0.16, 3.6).translate(0, 0.04, -2.1), curbM);

  // Overhead Header Frame & Banner (width = 1.68m centered at x = 0)
  b.add(new THREE.BoxGeometry(0.14, 3.6, 0.14).translate(-1.85, 1.8, -3.20), woodM);
  b.add(new THREE.BoxGeometry(0.14, 3.6, 0.14).translate(1.85, 1.8, -3.20), woodM);
  b.add(new THREE.BoxGeometry(3.9, 0.16, 0.18).translate(0, 3.55, -3.20), woodM);
  b.add(new THREE.BoxGeometry(1.68, 0.44, 0.08).translate(0, 3.22, -3.12), bannerVsM);

  // ---- LEFT PLINTH: SAHAM CORPORATE SKYSCRAPER & GOLDEN CHART (x = -0.78, z = -2.20) ----
  const lx = -0.78, lz = -2.20;
  b.add(new THREE.BoxGeometry(1.32, 0.44, 1.24).translate(lx, 0.26, lz), plinthLeftM);
  // Corporate Skyscraper Tower model
  b.add(new THREE.BoxGeometry(0.74, 1.85, 0.64).translate(lx - 0.16, 1.40, lz - 0.05), towerWallM);
  b.add(new THREE.BoxGeometry(0.58, 1.65, 0.68).translate(lx - 0.16, 1.40, lz - 0.05), towerGlassM);
  b.add(new THREE.BoxGeometry(0.82, 0.12, 0.72).translate(lx - 0.16, 2.36, lz - 0.05), goldM);
  // 2 Rising Gold Profit Bars next to the tower
  b.add(new THREE.BoxGeometry(0.15, 0.65, 0.15).translate(lx + 0.30, 0.80, lz + 0.15), goldM);
  b.add(new THREE.BoxGeometry(0.15, 1.05, 0.15).translate(lx + 0.46, 1.00, lz + 0.15), goldM);
  // Elevated Signboard on Left Plinth (mounted above the tower at y = 2.68 so characters never block it!)
  b.add(new THREE.BoxGeometry(1.18, 0.48, 0.08).translate(lx - 0.05, 2.66, lz + 0.32), signSahamM);

  // ---- RIGHT PLINTH: KRIPTO BLOCKCHAIN MONUMENT & GIANT BITCOIN (x = +0.78, z = -2.20) ----
  const rx = 0.78, rz = -2.20;
  b.add(new THREE.BoxGeometry(1.32, 0.44, 1.24).translate(rx, 0.26, rz), plinthRightM);
  // Blockchain stacked cyber cubes
  b.add(new THREE.BoxGeometry(0.56, 0.56, 0.56).translate(rx + 0.22, 0.80, rz - 0.08), purpleM);
  b.add(new THREE.BoxGeometry(0.44, 0.44, 0.44).rotateY(0.45).translate(rx + 0.22, 1.32, rz - 0.08), cyanM);
  // Giant Golden Bitcoin Medallion with crisp "₿" face!
  b.add(new THREE.CylinderGeometry(0.46, 0.46, 0.12, 24).rotateX(Math.PI / 2).translate(rx - 0.20, 1.42, rz + 0.08), goldM);
  b.add(new THREE.BoxGeometry(0.66, 0.66, 0.04).translate(rx - 0.20, 1.42, rz + 0.15), btcFaceM);
  // Elevated Signboard on Right Plinth (mounted at y = 2.66 so characters never block it!)
  b.add(new THREE.BoxGeometry(1.18, 0.48, 0.08).translate(rx + 0.05, 2.66, rz + 0.32), signKriptoM);

  // Framing background trees
  addTree(b, -2.65, 0, -4.8, 3.8, 11);
  addTree(b, 2.65, 0, -4.8, 3.9, 23);
  addTree(b, -3.1, 0, -8.8, 4.3, 37);
  addTree(b, 3.1, 0, -8.8, 4.1, 49);

  b.build(g, true);

  // ---- Motivated HDR Glowing Accents (NOINK Bloom Layer) ----
  const goldGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.0, 0.8), fog: false });
  const cyanGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.4, 2.8), fog: false });

  const sahamStrip = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.05, 0.05), goldGlow);
  sahamStrip.position.set(lx, 0.50, lz + 0.64);
  sahamStrip.layers.set(NOINK);
  g.add(sahamStrip);

  const kriptoStrip = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.05, 0.05), cyanGlow);
  kriptoStrip.position.set(rx, 0.50, rz + 0.64);
  kriptoStrip.layers.set(NOINK);
  g.add(kriptoStrip);

  const btcRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.03, 10, 28), cyanGlow);
  btcRing.position.set(rx - 0.20, 1.42, rz + 0.10);
  btcRing.layers.set(NOINK);
  g.add(btcRing);

  return g;
};

// ===============================================================================================================
// HERO SET 2: AULA BURSA EFEK INDONESIA (BEI & OJK HALL + 09:00-16:00 OPERATIONAL CLOCK)
// ===============================================================================================================
export const buildBursaSet = () => {
  const g = new THREE.Group();
  const b = new Batch();

  const floorM = lam("bursaFloor", () => ({ map: rep(marbleTileTex(), 3, 3) }));
  const wallM = lam("bursaWall", () => ({ color: "#f3ece0" }));
  const woodM = lam("bursaWood", () => ({ map: rep(beamHD(), 2, 1) }));
  const deskM = lam("bursaDesk", () => ({ map: planksHD() }));
  const greenM = lam("bursaGreen", () => ({ color: "#1b4d3e" }));
  const goldM = lam("bursaGold", () => ({ color: "#e6b450" }));
  const glassM = lam("bursaGlass", () => ({ color: "#2980b9" }));
  const skyPaneM = lam("bursaSkyPane", () => ({ color: "#88c8f2" }));
  const clockM = lam("bursaClock", () => ({ map: bursaClockTex() }));
  const tickerM = lam("bursaTicker", () => ({
    map: headerBannerTex("BURSA EFEK INDONESIA", "IHSG +1.85% • DIAWASI OJK & BEI", "#0f2e24", "#2ecc71"),
  }));
  const ojkSignM = lam("bursaOjkSign", () => ({
    map: plinthSignTex("PENGAWAS OJK & BEI", "RESMI & TERDAFTAR", "#78281f", "#ffe66d"),
  }));

  // Marble floor & back/side walls
  b.add(new THREE.BoxGeometry(16, 0.3, 12).translate(0, -0.15, -1.0), floorM);
  b.add(new THREE.BoxGeometry(11.0, 5.8, 0.28).translate(0, 2.9, -3.65), wallM);
  b.add(new THREE.BoxGeometry(11.0, 1.25, 0.36).translate(0, 0.62, -3.55), woodM);
  b.add(new THREE.BoxGeometry(0.28, 5.8, 6.5).translate(-2.35, 2.9, -0.8), wallM);
  b.add(new THREE.BoxGeometry(0.28, 5.8, 6.5).translate(2.35, 2.9, -0.8), wallM);

  for (const px of [-1.85, 0.0, 1.85]) {
    b.add(new THREE.BoxGeometry(0.26, 4.6, 0.22).translate(px, 2.3, -3.48), woodM);
  }

  // ---- Overhead Glowing BEI Stock Ticker Board (x = 0.0, y = 3.22, z = -3.32, width = 1.68m) ----
  b.add(new THREE.BoxGeometry(1.68, 0.46, 0.12).translate(0, 3.22, -3.32), tickerM);

  // ---- Tall Sunlit Exchange Window on Back-Left Wall (x = -0.95, y = 2.30, z = -3.46) ----
  b.add(new THREE.BoxGeometry(1.18, 1.60, 0.08).translate(-0.95, 2.30, -3.48), skyPaneM);
  b.add(new THREE.BoxGeometry(1.32, 0.10, 0.18).translate(-0.95, 1.48, -3.40), woodM);
  b.add(new THREE.BoxGeometry(1.32, 0.10, 0.18).translate(-0.95, 3.12, -3.40), woodM);

  // ---- Wall Clock & Operational Hours Board on Back-Right Wall (x = +0.86, y = 2.25, z = -3.40) ----
  b.add(new THREE.BoxGeometry(1.06, 1.32, 0.10).translate(0.86, 2.25, -3.40), clockM);

  // ---- Left Podium: Corporate Ownership Model & Bursa Bell (x = -0.88, z = -2.05) ----
  const lx = -0.88, lz = -2.05;
  b.add(new THREE.BoxGeometry(1.08, 0.88, 0.82).translate(lx, 0.44, lz), greenM);
  b.add(new THREE.BoxGeometry(1.16, 0.08, 0.88).translate(lx, 0.90, lz), goldM);
  // Miniature Corporate Office Tower ("Modal Perusahaan") on left podium
  b.add(new THREE.BoxGeometry(0.46, 0.92, 0.42).translate(lx - 0.18, 1.40, lz), glassM);
  b.add(new THREE.BoxGeometry(0.52, 0.08, 0.48).translate(lx - 0.18, 1.88, lz), goldM);
  // Golden Bursa Opening Bell on stand
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8).translate(lx + 0.24, 1.15, lz), woodM);
  b.add(new THREE.ConeGeometry(0.15, 0.24, 14).translate(lx + 0.24, 1.28, lz), goldM);

  // ---- Right Desk: Official OJK & BEI Supervision Desk (x = +0.76, z = -1.90) ----
  const dx = 0.76, dz = -1.90;
  b.add(new THREE.BoxGeometry(1.16, 0.86, 0.74).translate(dx, 0.43, dz), woodM);
  b.add(new THREE.BoxGeometry(1.24, 0.08, 0.82).translate(dx, 0.88, dz), deskM);
  // Front plaque "PENGAWAS OJK & BEI" centered cleanly on the desk
  b.add(new THREE.BoxGeometry(0.98, 0.44, 0.06).translate(dx, 0.50, dz + 0.39), ojkSignM);
  // Regulatory books & Gavel block on desk
  b.add(new THREE.BoxGeometry(0.26, 0.14, 0.20).translate(dx - 0.28, 0.99, dz), greenM);
  b.add(new THREE.CylinderGeometry(0.11, 0.13, 0.06, 12).translate(dx + 0.04, 0.95, dz + 0.08), woodM);
  // Classic green banker's desk lamp on right corner of desk
  b.add(new THREE.CylinderGeometry(0.11, 0.14, 0.05, 12).translate(dx + 0.36, 0.94, dz - 0.10), goldM);
  b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.44, 8).translate(dx + 0.36, 1.18, dz - 0.10), goldM);
  b.add(new THREE.ConeGeometry(0.19, 0.14, 12).translate(dx + 0.30, 1.40, dz - 0.06), greenM);

  b.build(g, true);

  // ---- Motivated Glowing Bulb inside Banker Lamp & LED Ticker Glow Strip (NOINK) ----
  const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.4, 1.1), fog: false });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), bulbMat);
  bulb.position.set(dx + 0.30, 1.34, dz - 0.06);
  bulb.layers.set(NOINK);
  g.add(bulb);

  const greenGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 2.8, 1.2), fog: false });
  const tickerStrip = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.05, 0.05), greenGlow);
  tickerStrip.position.set(0, 2.97, -3.26);
  tickerStrip.layers.set(NOINK);
  g.add(tickerStrip);

  return g;
};

// ===============================================================================================================
// HERO SET 3: CYBER BLOCKCHAIN NODE LAB 24/7 (BTC, ETH, SOL Monuments + 24/7 Monitors + Blockchain Nodes)
// ===============================================================================================================
export const buildCryptoSet = () => {
  const g = new THREE.Group();
  const b = new Batch();

  const floorM = lam("cryFloor", () => ({ map: rep(cyberGridTex("#00e5ff", "#141829"), 3, 3) }));
  const wallM = lam("cryWall", () => ({ color: "#1b1f38" }));
  const trimM = lam("cryTrim", () => ({ color: "#2c2552" }));
  const darkMetalM = lam("cryMetal", () => ({ color: "#23283d" }));
  const monScreenM = lam("cryMonScreen", () => ({ map: cryptoMonitorTex() }));
  const nightPaneM = lam("cryNightPane", () => ({ color: "#120b29" }));
  const goldM = lam("cryGold", () => ({ color: "#f39c12" }));
  const btcFaceM = lam("cryBtcFace", () => ({ map: btcCoinTex() }));
  const cyanM = lam("cryCyan", () => ({ color: "#00d2d3" }));
  const purpleM = lam("cryPurple", () => ({ color: "#9b59b6" }));

  const banner24M = lam("cryBanner24", () => ({
    map: headerBannerTex("BLOCKCHAIN 24/7", "TANPA OTORITAS PUSAT • NON-STOP", "#1e133c", "#00e5ff"),
  }));
  const btcSignM = lam("cryBtcSign", () => ({
    map: plinthSignTex("BITCOIN", "BTC", "#b87300", "#ffd43b"),
  }));
  const ethSignM = lam("cryEthSign", () => ({
    map: plinthSignTex("ETHEREUM", "ETH", "#165278", "#38e8ff"),
  }));
  const solSignM = lam("crySolSign", () => ({
    map: plinthSignTex("SOLANA", "SOL", "#521b78", "#2ecc71"),
  }));

  // Cyber grid floor & walls
  b.add(new THREE.BoxGeometry(16, 0.3, 12).translate(0, -0.15, -1.0), floorM);
  b.add(new THREE.BoxGeometry(11.0, 5.8, 0.28).translate(0, 2.9, -3.65), wallM);
  b.add(new THREE.BoxGeometry(11.0, 1.10, 0.36).translate(0, 0.55, -3.55), trimM);
  b.add(new THREE.BoxGeometry(0.28, 5.8, 6.5).translate(-2.35, 2.9, -0.8), wallM);
  b.add(new THREE.BoxGeometry(0.28, 5.8, 6.5).translate(2.35, 2.9, -0.8), wallM);

  // ---- Overhead "BLOCKCHAIN 24/7" Banner (x = 0.0, y = 3.25, z = -3.32, width = 1.68m) ----
  b.add(new THREE.BoxGeometry(1.68, 0.46, 0.10).translate(0, 3.25, -3.32), banner24M);

  // ---- Moonlit Night Window on Back-Left Wall (x = -0.95, y = 2.25, z = -3.48) ----
  b.add(new THREE.BoxGeometry(1.18, 1.42, 0.08).translate(-0.95, 2.25, -3.48), nightPaneM);
  b.add(new THREE.BoxGeometry(1.30, 0.10, 0.18).translate(-0.95, 1.50, -3.40), darkMetalM);
  b.add(new THREE.BoxGeometry(1.30, 0.10, 0.18).translate(-0.95, 2.98, -3.40), darkMetalM);

  // ---- Left Cyber Trading Desk (x = -0.88, z = -1.95) ----
  const dx = -0.88, dz = -1.95;
  b.add(new THREE.BoxGeometry(1.12, 0.08, 0.68).translate(dx, 0.84, dz), darkMetalM);
  b.add(new THREE.BoxGeometry(0.10, 0.82, 0.60).translate(dx - 0.48, 0.41, dz), darkMetalM);
  b.add(new THREE.BoxGeometry(0.10, 0.82, 0.60).translate(dx + 0.48, 0.41, dz), darkMetalM);
  // Dual widescreen trading monitors on desk
  b.add(new THREE.BoxGeometry(0.52, 0.36, 0.05).rotateY(0.16).translate(dx - 0.25, 1.14, dz - 0.06), monScreenM);
  b.add(new THREE.BoxGeometry(0.52, 0.36, 0.05).rotateY(-0.10).translate(dx + 0.25, 1.14, dz - 0.06), monScreenM);

  // ---- Right 3 Crypto Pedestals safely inside 9:16 margins: BITCOIN (0.18), ETHEREUM (0.64), SOLANA (1.10) ----
  const pillars = [
    [0.18, -2.10, 1.05, btcSignM],
    [0.64, -2.10, 0.92, ethSignM],
    [1.10, -2.10, 0.82, solSignM],
  ] as const;
  for (const [px, pz, ph, signM] of pillars) {
    b.add(new THREE.BoxGeometry(0.42, ph, 0.42).translate(px, ph / 2, pz), darkMetalM);
    b.add(new THREE.BoxGeometry(0.40, 0.24, 0.05).translate(px, ph - 0.20, pz + 0.22), signM);
  }

  // ---- 3 Overhead Blockchain Cube Frames along Back Wall (y = 2.48, z = -3.15) ----
  for (const nx of [0.12, 0.64, 1.16]) {
    b.add(new THREE.BoxGeometry(0.32, 0.32, 0.32).rotateY(0.4).rotateX(0.3).translate(nx, 2.48, -3.15), purpleM);
  }

  b.build(g, true);

  // ---- Animated 3D Crypto Emblems Group (BTC Coin with "₿", ETH Octahedron, SOL Ring) ----
  const coinsGroup = new THREE.Group();

  // 1. BTC Golden Coin at (0.18, 1.42, -2.10)
  const btcGroup = new THREE.Group();
  btcGroup.position.set(0.18, 1.42, -2.10);
  const btcRim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 20).rotateX(Math.PI / 2), goldM);
  const btcFront = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.31, 0.03).translate(0, 0, 0.03), btcFaceM);
  btcGroup.add(btcRim, btcFront);
  coinsGroup.add(btcGroup);

  // 2. ETH Cyan Crystal Octahedron at (0.64, 1.28, -2.10)
  const ethMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.21, 0), cyanM);
  ethMesh.position.set(0.64, 1.28, -2.10);
  coinsGroup.add(ethMesh);

  // 3. SOL Neon Torus at (1.10, 1.16, -2.10)
  const solMesh = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 10, 24), purpleM);
  solMesh.position.set(1.10, 1.16, -2.10);
  coinsGroup.add(solMesh);

  g.add(coinsGroup);

  // HDR Glowing Laser Links between Blockchain Cubes & Desk Under-glow (NOINK)
  const cyanBeamMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 2.5, 3.0), fog: false });
  const goldBeamMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 2.0, 0.6), fog: false });

  const laserLink = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.04, 0.04), cyanBeamMat);
  laserLink.position.set(0.64, 2.48, -3.15);
  laserLink.layers.set(NOINK);
  g.add(laserLink);

  const deskNeon = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.04, 0.04), cyanBeamMat);
  deskNeon.position.set(dx, 0.82, dz + 0.33);
  deskNeon.layers.set(NOINK);
  g.add(deskNeon);

  const pillarNeon = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.04, 0.04), goldBeamMat);
  pillarNeon.position.set(0.64, 0.06, -1.86);
  pillarNeon.layers.set(NOINK);
  g.add(pillarNeon);

  return { root: g, coinsGroup };
};

// ===============================================================================================================
// HERO SET 4: AUTO REJECTION (ARA / ARB) & LAPORAN KEUANGAN VAULT (Saham Price Control & Fundamentals)
// ===============================================================================================================
export const buildAraSet = () => {
  const g = new THREE.Group();
  const b = new Batch();
  const m4 = new THREE.Matrix4();

  const floorM = lam("araFloor", () => ({ map: rep(planksHD(), 3, 3) }));
  const rugM = lam("araRug", () => ({ map: rugTex("#8f2d38", "#e0a84c") }));
  const wallM = lam("araWall", () => ({ color: "#efe4d2" }));
  const woodM = lam("araWood", () => ({ map: rep(beamHD(), 2, 1) }));
  const deskM = lam("araDesk", () => ({ map: planksHD() }));
  const boardM = lam("araBoard", () => ({ map: araBoardTex() }));
  const fundM = lam("araFund", () => ({ map: fundamentalTex() }));
  const greenM = lam("araGreen", () => ({ color: "#27ae60" }));
  const redM = lam("araRed", () => ({ color: "#c0392b" }));
  const goldM = lam("araGold", () => ({ color: "#e6b450" }));
  const sunsetPaneM = lam("araSunset", () => ({ color: "#ff9e5e" }));
  const headerM = lam("araHeader", () => ({
    map: headerBannerTex("MEKANISME AUTO REJECTION", "BATAS NAIK (ARA) & TURUN (ARB)", "#1b4d3e", "#ffe66d"),
  }));

  // Floor, rug, and back wall
  b.add(new THREE.BoxGeometry(16, 0.3, 12).translate(0, -0.15, -1.0), floorM);
  b.add(new THREE.BoxGeometry(4.8, 0.03, 3.4).translate(0, 0.015, -0.9), rugM);
  b.add(new THREE.BoxGeometry(11.0, 5.8, 0.28).translate(0, 2.9, -3.65), wallM);
  b.add(new THREE.BoxGeometry(11.0, 1.20, 0.36).translate(0, 0.60, -3.55), woodM);

  // Overhead Header Banner (x = 0.0, y = 3.25, z = -3.32, width = 1.68m)
  b.add(new THREE.BoxGeometry(1.68, 0.46, 0.10).translate(0, 3.25, -3.32), headerM);

  // Golden-hour window on back-right wall (x = +0.92, y = 2.30, z = -3.48)
  b.add(new THREE.BoxGeometry(1.22, 1.60, 0.08).translate(0.92, 2.30, -3.48), sunsetPaneM);
  b.add(new THREE.BoxGeometry(1.34, 0.10, 0.18).translate(0.92, 1.48, -3.40), woodM);
  b.add(new THREE.BoxGeometry(1.34, 0.10, 0.18).translate(0.92, 3.12, -3.40), woodM);

  // ---- Back-Left: 3D Auto Rejection Guardrail Rig (x = -0.66, z = -2.15, elevated so 100% inside 9:16 margin!) ----
  const gx = -0.66, gz = -2.15;
  b.add(new THREE.BoxGeometry(1.26, 0.68, 0.58).translate(gx, 0.34, gz), woodM);
  b.add(new THREE.BoxGeometry(1.22, 1.56, 0.10).translate(gx, 1.46, gz), boardM);
  // Physical 3D Top ARA Bumper Bar & Bottom ARB Bumper Bar protruding from frame
  b.add(new THREE.BoxGeometry(1.28, 0.11, 0.22).translate(gx, 2.18, gz + 0.08), greenM);
  b.add(new THREE.BoxGeometry(1.28, 0.11, 0.22).translate(gx, 0.74, gz + 0.08), redM);
  // 3D Green Stock Candlestick Bars rising and safely hitting the ARA top bumper
  b.add(new THREE.BoxGeometry(0.14, 0.58, 0.12).translate(gx - 0.30, 1.12, gz + 0.10), greenM);
  b.add(new THREE.BoxGeometry(0.14, 0.90, 0.12).translate(gx - 0.06, 1.36, gz + 0.10), greenM);
  b.add(new THREE.BoxGeometry(0.14, 1.24, 0.12).translate(gx + 0.20, 1.50, gz + 0.10), greenM);

  // ---- Back-Right: Corporate Fundamental & Laporan Keuangan Table (x = +0.76, z = -1.82) ----
  const tx = 0.76, tz = -1.82;
  const tableTop = new THREE.BoxGeometry(1.22, 0.09, 0.86);
  m4.makeRotationX(0.20);
  m4.setPosition(tx, 0.92, tz);
  b.add(tableTop, deskM, m4);
  for (const [lx, lz] of [[tx - 0.50, tz - 0.32], [tx + 0.50, tz - 0.32], [tx - 0.50, tz + 0.32], [tx + 0.50, tz + 0.32]]) {
    b.add(new THREE.BoxGeometry(0.08, 0.88, 0.08).translate(lx, 0.44, lz), woodM);
  }
  // Large tilted Laporan Keuangan sheet on table
  const sheetGeo = new THREE.BoxGeometry(0.96, 0.02, 0.68);
  m4.makeRotationX(0.20);
  m4.setPosition(tx - 0.06, 0.98, tz + 0.02);
  b.add(sheetGeo, fundM, m4);

  // Stacked Gold Bullion Bars & Brass Desk Lamp on right corner of table
  b.add(new THREE.BoxGeometry(0.20, 0.10, 0.13).translate(tx + 0.38, 1.04, tz - 0.16), goldM);
  b.add(new THREE.CylinderGeometry(0.12, 0.15, 0.05, 12).translate(tx + 0.40, 1.06, tz - 0.26), goldM);
  b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.46, 8).translate(tx + 0.40, 1.30, tz - 0.26), goldM);
  b.add(new THREE.ConeGeometry(0.19, 0.14, 12).translate(tx + 0.32, 1.52, tz - 0.20), greenM);

  b.build(g, true);

  // ---- Motivated Glowing Bulb & ARA Guardrail Laser Strip (NOINK) ----
  const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.4, 1.1), fog: false });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), bulbMat);
  bulb.position.set(tx + 0.32, 1.46, tz - 0.20);
  bulb.layers.set(NOINK);
  g.add(bulb);

  const araGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.8, 1.2), fog: false });
  const araBar = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.05, 0.05), araGlow);
  araBar.position.set(gx, 2.24, gz + 0.20);
  araBar.layers.set(NOINK);
  g.add(araBar);

  return g;
};

// ===============================================================================================================
// HERO SET 5: STORM ROOM VOLATILITAS EKSTREM KRIPTO (Rollercoaster Chart + Global Sentiment Radar)
// ===============================================================================================================
export const buildVolatileSet = () => {
  const g = new THREE.Group();
  const b = new Batch();
  const m4 = new THREE.Matrix4();

  const floorM = lam("volFloor", () => ({ map: rep(cyberGridTex("#ff4757", "#181028"), 3, 3) }));
  const wallM = lam("volWall", () => ({ color: "#23153c" }));
  const darkM = lam("volDark", () => ({ color: "#1c132e" }));
  const boardM = lam("volBoard", () => ({ map: volatileBoardTex() }));
  const greenM = lam("volGreen", () => ({ color: "#2ecc71" }));
  const redM = lam("volRed", () => ({ color: "#ff4757" }));
  const goldM = lam("volGold", () => ({ color: "#ffd43b" }));
  const cyanM = lam("volCyan", () => ({ color: "#00d2d3" }));
  const headerM = lam("volHeader", () => ({
    map: headerBannerTex("VOLATILITAS EKSTREM", "TANPA BATAS AUTO REJECTION!", "#8c1d2c", "#ffd43b"),
  }));
  const radarSignM = lam("volRadarSign", () => ({
    map: plinthSignTex("SENTIMEN PASAR", "LIKUIDITAS GLOBAL", "#381b5c", "#00e5ff"),
  }));

  // Floor & walls
  b.add(new THREE.BoxGeometry(16, 0.3, 12).translate(0, -0.15, -1.0), floorM);
  b.add(new THREE.BoxGeometry(11.0, 5.8, 0.28).translate(0, 2.9, -3.65), wallM);
  b.add(new THREE.BoxGeometry(0.28, 5.8, 6.5).translate(-2.35, 2.9, -0.8), wallM);
  b.add(new THREE.BoxGeometry(0.28, 5.8, 6.5).translate(2.35, 2.9, -0.8), wallM);

  // Overhead Warning Header Banner (x = 0.0, y = 3.28, z = -3.32, width = 1.68m)
  b.add(new THREE.BoxGeometry(1.68, 0.46, 0.10).translate(0, 3.28, -3.32), headerM);

  // ---- Back-Left: 3D Rollercoaster Spike & Crash Rig (x = -0.46, z = -2.15) ----
  // v2: digeser kanan dari vx=-0.66 — tepi kiri papan "TANPA AUTO REJECTION!" terpotong di S5a
  const vx = -0.46, vz = -2.15;
  b.add(new THREE.BoxGeometry(1.26, 0.56, 0.58).translate(vx, 0.28, vz), darkM);
  b.add(new THREE.BoxGeometry(1.22, 1.56, 0.10).translate(vx, 1.34, vz), boardM);
  // Giant Green Pump Candlestick shooting WAY ABOVE the frame top (no ARA limit!)
  b.add(new THREE.BoxGeometry(0.18, 2.15, 0.16).translate(vx - 0.34, 1.55, vz + 0.12), greenM);
  b.add(new THREE.ConeGeometry(0.20, 0.36, 8).translate(vx - 0.34, 2.78, vz + 0.12), greenM);
  // Giant Red Crash Candlestick plunging down to the floor (no ARB limit!)
  const crashGeo = new THREE.BoxGeometry(0.18, 1.85, 0.16);
  m4.makeRotationZ(-0.16);
  m4.setPosition(vx + 0.28, 1.24, vz + 0.14);
  b.add(crashGeo, redM, m4);
  b.add(new THREE.ConeGeometry(0.20, 0.36, 8).rotateX(Math.PI).translate(vx + 0.42, 0.36, vz + 0.14), redM);

  // ---- Back-Right: Global Sentiment & Liquidity Globe Pedestal (x = +0.76, z = -2.05) ----
  const rx = 0.76, rz = -2.05;
  b.add(new THREE.BoxGeometry(1.06, 0.86, 0.74).translate(rx, 0.43, rz), darkM);
  b.add(new THREE.BoxGeometry(0.96, 0.44, 0.06).translate(rx, 0.48, rz + 0.39), radarSignM);
  // 3D Global Liquidity Sphere + Orbital Ring + Megaphone
  b.add(new THREE.SphereGeometry(0.36, 16, 12).translate(rx - 0.08, 1.38, rz), cyanM);
  b.add(new THREE.TorusGeometry(0.48, 0.032, 8, 24).rotateX(1.1).rotateY(0.3).translate(rx - 0.08, 1.38, rz), goldM);
  b.add(new THREE.ConeGeometry(0.16, 0.34, 12).rotateZ(-1.1).translate(rx + 0.32, 1.18, rz + 0.10), redM);

  // Overhead Siren Mount placed at (x = +0.92, y = 2.68, z = -1.65) so the center header banner is 100% unobstructed!
  b.add(new THREE.CylinderGeometry(0.02, 0.02, 1.10, 6).translate(0.92, 3.30, -1.65), darkM);
  b.add(new THREE.ConeGeometry(0.26, 0.18, 10).translate(0.92, 2.68, -1.65), darkM);

  b.build(g, true);

  // ---- Glowing Red Warning Beacon & Neon Spike/Crash Strips (NOINK) ----
  const sirenMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 0.8, 1.2), fog: false });
  const siren = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 10), sirenMat);
  siren.position.set(0.92, 2.55, -1.65);
  siren.layers.set(NOINK);
  g.add(siren);

  const redNeon = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 0.5, 0.8), fog: false });
  const alertStrip = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.05, 0.05), redNeon);
  alertStrip.position.set(vx, 2.14, vz + 0.10);
  alertStrip.layers.set(NOINK);
  g.add(alertStrip);

  return g;
};

// ===============================================================================================================
// HERO SET 6: KAMAR / RUANG BELAJAR CERITACUAN (FOMO & kawan-kawan)
// ===============================================================================================================
/** Jendela langit siang (matahari + awan) — preset "night" meredupkannya di shot malam */
export const roomWindowNightTex = () => ctex("roomWindowNight", 512, 640, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 640);
  gr.addColorStop(0, "#0b1026"); gr.addColorStop(0.6, "#1b2a52"); gr.addColorStop(1, "#2c4a7a");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 640);
  // moon + craters
  g.fillStyle = "#f4f1de"; g.beginPath(); g.arc(380, 130, 52, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#d9d4b8";
  g.beginPath(); g.arc(362, 116, 10, 0, Math.PI * 2); g.arc(396, 146, 14, 0, Math.PI * 2); g.arc(372, 152, 7, 0, Math.PI * 2); g.fill();
  // stars
  g.fillStyle = "#ffffff";
  const stars: [number, number, number][] = [[60,80,3],[150,60,2],[240,140,3],[90,200,2],[330,220,2],[180,260,3],[420,300,2],[120,330,2],[260,380,3],[60,430,2],[380,430,3],[200,480,2],[320,520,2],[90,560,3]];
  for (const [sx, sy, r] of stars) { g.beginPath(); g.arc(sx, sy, r, 0, Math.PI * 2); g.fill(); }
  // wood cross-frame (sama seperti jendela siang)
  g.fillStyle = "#6b4423";
  g.fillRect(246, 0, 20, 640); g.fillRect(0, 310, 512, 20);
  g.fillRect(0, 0, 512, 18); g.fillRect(0, 622, 512, 18); g.fillRect(0, 0, 18, 640); g.fillRect(494, 0, 18, 640);
});

export const roomWindowTex = () => ctex("roomWindowTex", 512, 640, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 640);
  gr.addColorStop(0, "#7ec8f7"); gr.addColorStop(0.6, "#bfe6fb"); gr.addColorStop(1, "#e8f7ff");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 640);
  g.fillStyle = "#ffd43b"; g.strokeStyle = "#e67e22"; g.lineWidth = 10;
  g.beginPath(); g.arc(380, 130, 62, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#ffffff";
  for (const [cx, cy, s] of [[130, 180, 1], [300, 300, 0.8], [120, 430, 0.9]] as const) {
    g.beginPath();
    g.ellipse(cx, cy, 70 * s, 30 * s, 0, 0, Math.PI * 2);
    g.ellipse(cx + 45 * s, cy + 10 * s, 50 * s, 24 * s, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = "#8f5d3b";
  g.fillRect(246, 0, 20, 640);
  g.fillRect(0, 310, 512, 20);
});

export const buildRoomSet = () => {
  const g = new THREE.Group();
  const b = new Batch();

  const floorM = lam("roomFloor", () => ({ map: rep(planksHD(), 3, 3) }));
  const wallM = lam("roomWall", () => ({ color: "#f2e3c9" }));
  const trimM = lam("roomTrim", () => ({ color: "#8f5d3b" }));
  const woodM = lam("roomWood", () => ({ map: beamHD() }));
  const whiteM = lam("roomWhite", () => ({ color: "#f8f6f0" }));
  const tealM = lam("roomTeal", () => ({ color: "#148f77" }));
  const blueM = lam("roomBlue", () => ({ color: "#2e86c1" }));
  const redM = lam("roomRed", () => ({ color: "#d9382e" }));
  const paperM = lam("roomPaper", () => ({ color: "#fffdf5" }));
  const rugM = lam("roomRug", () => ({ map: rugTex("#8f2d38", "#e0a84c") }));
  const winM = lam("roomWin", () => ({ map: roomWindowTex() }));
  const boardM = lam("roomBoard", () => ({
    map: headerBannerTex("3 LANGKAH ANTI FOMO", "TULIS • BATAS • TIDUR", "#1e272e", "#ffd43b"),
  }));
  const pasarM = lam("roomPasar", () => ({
    map: plinthSignTex("PASAR MINI", "TETAP DI TEMPAT", "#1b4d3e", "#ffd43b"),
  }));

  // Lantai kayu + dinding krem + lis kayu
  b.add(new THREE.BoxGeometry(16, 0.3, 12).translate(0, -0.15, -1.0), floorM);
  b.add(new THREE.BoxGeometry(11.0, 5.8, 0.28).translate(0, 2.9, -3.65), wallM);
  b.add(new THREE.BoxGeometry(11.0, 0.28, 0.34).translate(0, 0.42, -3.52), trimM);
  b.add(new THREE.BoxGeometry(0.28, 5.8, 6.5).translate(-2.35, 2.9, -0.8), wallM);
  b.add(new THREE.BoxGeometry(0.28, 5.8, 6.5).translate(2.35, 2.9, -0.8), wallM);

  // Karpet tengah
  b.add(new THREE.BoxGeometry(2.4, 0.04, 1.7).translate(0, 0.02, -1.1), rugM);

  // Garis batas merah di lantai (S8 LANGKAH 2; di shot lain jadi aksen desain)
  b.add(new THREE.BoxGeometry(2.4, 0.025, 0.10).translate(0, 0.045, -0.85), redM);

  // Papan "3 LANGKAH ANTI FOMO" di dinding belakang (x=0, y=2.85, z=-3.48)
  // v2: y=3.05 -> 2.85 (uji 2.60: papan masuk zona badge, baris 1-2 tertutup badge di f45;
  // uji 2.75: baris 1 masih di belakang badge di f45 — di 2.85 baris 1 (~2.95) bersih di ATAS badge
  // pada f45 dan tepat di tepi atas frame saat push-in berakhir (f89); tepi atas papan boleh terpotong
  // sedikit di f80-89 asal teks baris 1 tetap terbaca.
  b.add(new THREE.BoxGeometry(1.68, 0.46, 0.10).translate(0, 2.85, -3.48), boardM);

  // Jendela langit siang di dinding kanan-belakang (x=+1.55, y=2.35, z=-3.48)
  b.add(new THREE.BoxGeometry(1.05, 1.30, 0.08).translate(1.55, 2.35, -3.48), winM);
  b.add(new THREE.BoxGeometry(1.17, 0.09, 0.16).translate(1.55, 1.66, -3.42), trimM);
  b.add(new THREE.BoxGeometry(1.17, 0.09, 0.16).translate(1.55, 3.04, -3.42), trimM);

  // Pintu di kiri-belakang (x=-2.02, y=1.05, z=-3.50)
  b.add(new THREE.BoxGeometry(0.95, 2.10, 0.10).translate(-2.02, 1.05, -3.50), trimM);
  b.add(new THREE.SphereGeometry(0.045, 10, 8).translate(-1.65, 1.02, -3.42), blueM);

  // ---- Tempat tidur kiri (x=-0.95, z=-2.55) ----
  const bedX = -0.95, bedZ = -2.55;
  b.add(new THREE.BoxGeometry(1.15, 0.28, 1.9).translate(bedX, 0.22, bedZ), woodM);
  b.add(new THREE.BoxGeometry(1.05, 0.18, 1.8).translate(bedX, 0.45, bedZ), whiteM);
  b.add(new THREE.BoxGeometry(0.95, 0.12, 0.85).translate(bedX, 0.58, bedZ + 0.45), tealM);
  b.add(new THREE.BoxGeometry(0.55, 0.12, 0.35).translate(bedX - 0.15, 0.60, bedZ - 0.72), whiteM);

  // ---- Meja belajar kanan (x=+1.15, z=-2.35) + kertas + pensil ----
  const dx = 1.15, dz = -2.35;
  b.add(new THREE.BoxGeometry(1.15, 0.07, 0.65).translate(dx, 0.78, dz), woodM);
  b.add(new THREE.BoxGeometry(0.08, 0.76, 0.55).translate(dx - 0.5, 0.38, dz), woodM);
  b.add(new THREE.BoxGeometry(0.08, 0.76, 0.55).translate(dx + 0.5, 0.38, dz), woodM);
  b.add(new THREE.BoxGeometry(0.42, 0.012, 0.55).rotateY(0.12).translate(dx - 0.1, 0.825, dz), paperM);
  b.add(new THREE.BoxGeometry(0.03, 0.015, 0.28).rotateY(-0.35).translate(dx + 0.28, 0.825, dz + 0.05), redM);

  // ---- Kios pasar mini kanan-depan (x=+1.55, z=-1.35) ----
  const sx = 1.55, sz = -1.35;
  b.add(new THREE.BoxGeometry(0.95, 0.55, 0.55).translate(sx, 0.275, sz), woodM);
  // Atap awning garis merah-putih (miring ke depan)
  for (let i = 0; i < 5; i++) {
    const m = i % 2 === 0 ? redM : whiteM;
    b.add(new THREE.BoxGeometry(0.21, 0.03, 0.75).rotateX(0.12).translate(sx - 0.42 + i * 0.21, 0.78, sz), m);
  }
  b.add(new THREE.BoxGeometry(0.05, 0.24, 0.05).translate(sx - 0.45, 0.66, sz - 0.32), woodM);
  b.add(new THREE.BoxGeometry(0.05, 0.24, 0.05).translate(sx + 0.45, 0.66, sz - 0.32), woodM);
  // 2 peti + papan PASAR
  b.add(new THREE.BoxGeometry(0.32, 0.26, 0.32).translate(sx - 0.22, 0.68, sz + 0.05), woodM);
  b.add(new THREE.BoxGeometry(0.28, 0.22, 0.28).translate(sx + 0.22, 0.66, sz - 0.02), woodM);
  b.add(new THREE.BoxGeometry(0.72, 0.34, 0.05).translate(sx, 0.42, sz + 0.30), pasarM);

  // ---- Lampu lantai hangat (x=-1.7, z=-2.9) ----
  b.add(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 8).translate(-1.7, 0.75, -2.9), trimM);
  b.add(new THREE.ConeGeometry(0.26, 0.30, 12).translate(-1.7, 1.62, -2.9), blueM);

  b.build(g, true);

  // Halo lampu hangat (NOINK) di atas lampu lantai
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.25, 0.55), fog: false });
  const lampGlow = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), lampMat);
  lampGlow.position.set(-1.7, 1.62, -2.9);
  lampGlow.layers.set(NOINK);
  g.add(lampGlow);

  // Jendela malam (bulan + bintang) — 1 cm di depan jendela siang, toggle via world.ts (light === "night")
  const winNightM = lam("roomWinNight", () => ({ map: roomWindowNightTex() }));
  const winNight = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.30), winNightM);
  winNight.position.set(1.55, 2.35, -3.43); winNight.name = "roomWindowNight"; winNight.visible = false;
  g.add(winNight);

  return g;
};

/** Medali emas "?" untuk panggung FOMO (cermin btcCoinTex, tanpa simbol ₿) */
export const fomoMedallionTex = () => ctex("fomoMedallionHD", 512, 512, (g) => {
  g.fillStyle = "#f39c12"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#ffd43b";
  g.strokeStyle = "#241726"; g.lineWidth = 18;
  g.beginPath(); g.arc(256, 256, 220, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#f39c12";
  g.beginPath(); g.arc(256, 256, 175, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#241726"; g.textAlign = "center";
  g.font = "900 300px 'Segoe UI', Arial, sans-serif";
  g.fillText("?", 256, 350);
});

/**
 * Panggung hero FOMO (Shot 12 video #2) — cermin buildSplitSet, isinya FOMO:
 * banner "FOMO: TAKUT KETINGGALAN / BELI KARENA PAHAM, BUKAN KARENA TAKUT",
 * plinth kiri PANIK (merah, panah turun) vs plinth kanan PAHAM (hijau, panah naik),
 * medali emas "?" di tengah. Dibuat karena panggung split demo membawa
 * spanduk "SAHAM VS KRIPTO" (konten video #1) yang salah untuk video FOMO.
 */
export const buildFomoStageSet = () => {
  const g = new THREE.Group();
  const b = new Batch();

  const floorM = lam("fomoStageFloor", () => ({ map: rep(marbleTileTex(), 3, 3) }));
  const grassM = lam("fomoStageGrass", () => ({ map: rep(grassHD(), 4, 4) }));
  const curbM = lam("fomoStageCurb", () => ({ map: stoneHD("fomoStageCurbHD") }));
  const plinthLeftM = lam("fomoStagePlinthL", () => ({ color: "#7b2d26" }));
  const plinthRightM = lam("fomoStagePlinthR", () => ({ color: "#1e824c" }));
  const pedestalM = lam("fomoStagePedestal", () => ({ color: "#8e44ad" }));
  const goldM = lam("fomoStageGold", () => ({ color: "#f1c40f" }));
  const redM = lam("fomoStageRed", () => ({ color: "#e74c3c" }));
  const greenM = lam("fomoStageGreen", () => ({ color: "#2ecc71" }));
  const medallionM = lam("fomoStageMedallion", () => ({ map: fomoMedallionTex() }));
  const woodM = lam("fomoStageWood", () => ({ map: beamHD() }));

  const signPanikM = lam("fomoStageSignPanik", () => ({
    map: plinthSignTex("PANIK", "BELI KARENA TAKUT", "#7b2d26", "#ff4757"),
  }));
  const signPahamM = lam("fomoStageSignPaham", () => ({
    map: plinthSignTex("PAHAM", "BELI KARENA PAHAM", "#1e824c", "#2ecc71"),
  }));
  const bannerM = lam("fomoStageBanner", () => ({
    map: headerBannerTex("FOMO: TAKUT KETINGGALAN", "BELI KARENA PAHAM, BUKAN KARENA TAKUT", "#1e272e", "#ffd43b"),
  }));

  // Floor: Polished marble stage foreground + grassy park behind
  b.add(new THREE.BoxGeometry(20, 0.4, 9).translate(0, -0.2, 1.5), floorM);
  b.add(new THREE.BoxGeometry(28, 0.4, 16).translate(0, -0.22, -10.5), grassM);
  b.add(new THREE.BoxGeometry(12, 0.16, 3.6).translate(0, 0.04, -2.1), curbM);

  // Overhead Header Frame & Banner (width = 1.68m centered at x = 0)
  b.add(new THREE.BoxGeometry(0.14, 3.6, 0.14).translate(-1.85, 1.8, -3.20), woodM);
  b.add(new THREE.BoxGeometry(0.14, 3.6, 0.14).translate(1.85, 1.8, -3.20), woodM);
  b.add(new THREE.BoxGeometry(3.9, 0.16, 0.18).translate(0, 3.55, -3.20), woodM);
  b.add(new THREE.BoxGeometry(1.68, 0.44, 0.08).translate(0, 3.22, -3.12), bannerM);

  // ---- LEFT PLINTH: PANIK (x = -0.78, z = -2.20) — batang jatuh + panah merah ke bawah ----
  const lx = -0.78, lz = -2.20;
  b.add(new THREE.BoxGeometry(1.32, 0.44, 1.24).translate(lx, 0.26, lz), plinthLeftM);
  b.add(new THREE.BoxGeometry(0.15, 1.05, 0.15).translate(lx + 0.30, 0.80, lz + 0.15), redM);
  b.add(new THREE.BoxGeometry(0.15, 0.65, 0.15).translate(lx + 0.46, 0.60, lz + 0.15), redM);
  b.add(new THREE.ConeGeometry(0.30, 0.55, 4).rotateX(Math.PI).translate(lx - 0.16, 1.55, lz - 0.05), redM);
  b.add(new THREE.BoxGeometry(1.18, 0.48, 0.08).translate(lx - 0.05, 2.66, lz + 0.32), signPanikM);

  // ---- RIGHT PLINTH: PAHAM (x = +0.78, z = -2.20) — batang naik + panah hijau ke atas ----
  const rx = 0.78, rz = -2.20;
  b.add(new THREE.BoxGeometry(1.32, 0.44, 1.24).translate(rx, 0.26, rz), plinthRightM);
  b.add(new THREE.BoxGeometry(0.15, 0.65, 0.15).translate(rx - 0.38, 0.60, rz + 0.15), greenM);
  b.add(new THREE.BoxGeometry(0.15, 1.05, 0.15).translate(rx - 0.22, 0.80, rz + 0.15), greenM);
  b.add(new THREE.ConeGeometry(0.30, 0.55, 4).translate(rx + 0.22, 1.55, rz - 0.08), greenM);
  b.add(new THREE.BoxGeometry(1.18, 0.48, 0.08).translate(rx + 0.05, 2.66, rz + 0.32), signPahamM);

  // ---- CENTER: medali emas "?" di atas pedestal ungu (x = 0, z = -2.20) ----
  b.add(new THREE.BoxGeometry(0.9, 0.44, 0.9).translate(0, 0.26, -2.20), pedestalM);
  b.add(new THREE.CylinderGeometry(0.46, 0.46, 0.12, 24).rotateX(Math.PI / 2).translate(0, 1.42, -2.12), goldM);
  b.add(new THREE.BoxGeometry(0.66, 0.66, 0.04).translate(0, 1.42, -2.05), medallionM);

  // ---- v2: confetti jatuh di lantai marmer depan panggung (statis, suasana selebrasi/lega) ----
  // 24 serpih warna-warni, posisi deterministik (rng seed 7) supaya render Actions identik
  const confR = rng(7);
  const confCols = ["#e74c3c", "#2ecc71", "#f1c40f", "#00d2d3", "#ff8c28", "#9b59b6"];
  const confMats = confCols.map((c, i) => lam("fomoConfetti" + i, () => ({ color: c })));
  for (let i = 0; i < 24; i++) {
    const cx = -1.6 + confR() * 3.2, cz = 0.3 + confR() * 1.3;
    const geo = new THREE.BoxGeometry(0.07, 0.006, 0.05).rotateY(confR() * Math.PI).translate(cx, 0.008, cz);
    b.add(geo, confMats[i % confMats.length]);
  }

  // Framing background trees
  addTree(b, -2.65, 0, -4.8, 3.8, 11);
  addTree(b, 2.65, 0, -4.8, 3.9, 23);
  addTree(b, -3.1, 0, -8.8, 4.3, 37);
  addTree(b, 3.1, 0, -8.8, 4.1, 49);

  b.build(g, true);

  // ---- v2: lampu hangat (string lights) di bawah balok atas panggung — cahaya hangat penutup ----
  const warmDotMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.4, 0.5), fog: false });
  for (let i = 0; i < 8; i++) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), warmDotMat);
    dot.position.set(-1.7 + i * 0.486, 3.50, -3.05);
    dot.layers.set(NOINK);
    g.add(dot);
  }

  // ---- Motivated HDR Glowing Accents (NOINK Bloom Layer) ----
  const redGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.4, 0.4), fog: false });
  const greenGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 2.6, 0.8), fog: false });
  const cyanGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.4, 2.8), fog: false });

  const panikStrip = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.05, 0.05), redGlow);
  panikStrip.position.set(lx, 0.50, lz + 0.64);
  panikStrip.layers.set(NOINK);
  g.add(panikStrip);

  const pahamStrip = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.05, 0.05), greenGlow);
  pahamStrip.position.set(rx, 0.50, rz + 0.64);
  pahamStrip.layers.set(NOINK);
  g.add(pahamStrip);

  const medallionRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.03, 10, 28), cyanGlow);
  medallionRing.position.set(0, 1.42, -2.02);
  medallionRing.layers.set(NOINK);
  g.add(medallionRing);

  return g;
};

// ===============================================================================================================
// HERO SETS TULIP (CeritaCuan #3 "Tulip Mania", 1637) — pola buildFomoStageSet / buildRoomSet / buildVolatileSet.
// Semua teks papan = fakta naskah TAHAP-3 (≤5 kata/baris), bagian set — bukan badge melayang.
// ===============================================================================================================

/** Bunga tulip Semper Augustus: kelopak merah dengan garis api putih (tekstur 512x512, latar transparan) */
export const tulipBloomTex = () => ctex("tulipBloomHD", 512, 512, (g) => {
  g.clearRect(0, 0, 512, 512);
  // kelopak belakang (merah gelap)
  g.fillStyle = "#b91c2e";
  for (const [cx, cy, rx, ry, rot] of [[150, 240, 78, 150, -0.5], [362, 240, 78, 150, 0.5], [256, 210, 84, 165, 0]] as const) {
    g.save(); g.translate(cx, cy); g.rotate(rot);
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.restore();
  }
  // kelopak depan (merah terang + garis api putih)
  g.fillStyle = "#e8233a";
  for (const [cx, cy, rx, ry, rot] of [[196, 270, 72, 140, -0.28], [316, 270, 72, 140, 0.28], [256, 285, 80, 150, 0]] as const) {
    g.save(); g.translate(cx, cy); g.rotate(rot);
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.restore();
  }
  // garis api putih (Semper Augustus)
  g.strokeStyle = "#fff8f0"; g.lineWidth = 16; g.lineCap = "round";
  for (const [x0, y0, x1, y1] of [[196, 400, 210, 180], [256, 420, 256, 160], [316, 400, 302, 180], [150, 360, 168, 220], [362, 360, 344, 220]] as const) {
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + 14, (y0 + y1) / 2, x1, y1); g.stroke();
  }
  // putik kuning di tengah bawah
  g.fillStyle = "#ffd43b";
  g.beginPath(); g.arc(256, 400, 22, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#241726"; g.lineWidth = 8; g.stroke();
});

/** Papan grafik harga naik (hijau) untuk set pasar — garis + 5 batang naik */
export const tulipChartTex = () => ctex("tulipChartHD", 768, 640, (g) => {
  g.fillStyle = "#fffdf5"; g.fillRect(0, 0, 768, 640);
  g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(8, 8, 752, 624);
  g.fillStyle = "#241726"; g.textAlign = "center";
  g.font = "900 52px 'Segoe UI', Arial, sans-serif";
  g.fillText("HARGA NAIK", 384, 78);
  const bars = [90, 150, 230, 330, 450];
  for (let i = 0; i < 5; i++) {
    g.fillStyle = "#2ecc71";
    g.fillRect(90 + i * 130, 560 - bars[i], 84, bars[i]);
    g.strokeStyle = "#1e824c"; g.lineWidth = 6; g.strokeRect(90 + i * 130, 560 - bars[i], 84, bars[i]);
  }
  g.strokeStyle = "#e8233a"; g.lineWidth = 10;
  g.beginPath(); g.moveTo(110, 470); g.lineTo(230, 400); g.lineTo(360, 320); g.lineTo(490, 210); g.lineTo(620, 100); g.stroke();
  g.fillStyle = "#ffd43b";
  g.beginPath(); g.arc(620, 100, 20, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#241726"; g.lineWidth = 6; g.stroke();
});

/** Balai lelang gelap (S1/S2/S7/S8/S9): lantai kayu gelap, karpet beludru merah, podium + palu, banner Haarlem */
export const buildTulipAuctionSet = () => {
  const g = new THREE.Group();
  const b = new Batch();
  const floorM = lam("tulipAucFloor", () => ({ map: rep(planksHD(), 3, 3), color: "#6b4a35" }));
  const wallM = lam("tulipAucWall", () => ({ color: "#3a1f1c" }));
  const sideM = lam("tulipAucSide", () => ({ color: "#2e1a18" }));
  const woodM = lam("tulipAucWood", () => ({ map: beamHD() }));
  const velvetM = lam("tulipAucVelvet", () => ({ color: "#8f1d2c" }));
  const goldM = lam("tulipAucGold", () => ({ color: "#f1c40f" }));
  const chairM = lam("tulipAucChair", () => ({ color: "#241722" }));
  const rugM = lam("tulipAucRug", () => ({ map: rugTex("#7b1f26", "#e0a84c") }));
  const bannerM = lam("tulipAucBanner", () => ({
    map: headerBannerTex("HAARLEM • FEBRUARI 1637", "TAK ADA YANG MENAWAR", "#1e272e", "#ffd43b"),
  }));
  const signUmbiM = lam("tulipAucSignUmbi", () => ({
    map: plinthSignTex("SATU UMBI", "10× GAJI SETAHUN", "#7b2d26", "#ffd43b"),
  }));
  const signFlowerM = lam("tulipAucSignFlower", () => ({
    map: plinthSignTex("SEMPER AUGUSTUS", "BELASAN UMBI SAJA", "#1b4d3e", "#ff8fa0"),
  }));

  b.add(new THREE.BoxGeometry(16, 0.3, 12).translate(0, -0.15, -1.0), floorM);
  b.add(new THREE.BoxGeometry(11.0, 5.8, 0.28).translate(0, 2.9, -3.65), wallM);
  b.add(new THREE.BoxGeometry(0.28, 5.8, 6.5).translate(-2.35, 2.9, -0.8), sideM);
  b.add(new THREE.BoxGeometry(0.28, 5.8, 6.5).translate(2.35, 2.9, -0.8), sideM);
  // karpet beludru tengah
  b.add(new THREE.BoxGeometry(2.6, 0.04, 2.4).translate(0, 0.02, -1.2), rugM);
  // banner balai lelang
  b.add(new THREE.BoxGeometry(1.68, 0.46, 0.10).translate(0, 3.28, -3.48), bannerM);
  // podium juru lelang (tengah-belakang) + blok palu
  b.add(new THREE.BoxGeometry(1.0, 1.05, 0.6).translate(0, 0.525, -2.35), woodM);
  b.add(new THREE.BoxGeometry(0.9, 0.06, 0.5).translate(0, 1.08, -2.35), velvetM);
  b.add(new THREE.BoxGeometry(0.28, 0.06, 0.2).translate(0.18, 1.14, -2.3), woodM);
  // pedestal + bantal beludru untuk umbi (S1 macro: umbi di x -0.20, y ~0.65, z -0.95)
  b.add(new THREE.BoxGeometry(0.55, 0.55, 0.55).translate(-0.20, 0.275, -0.95), woodM);
  b.add(new THREE.BoxGeometry(0.66, 0.10, 0.66).translate(-0.20, 0.60, -0.95), velvetM);
  // plinth kiri/kanan dengan papan fakta
  b.add(new THREE.BoxGeometry(1.10, 0.48, 0.08).translate(-0.70, 2.50, -3.16), signUmbiM);
  b.add(new THREE.BoxGeometry(1.10, 0.48, 0.08).translate(0.70, 2.50, -3.16), signFlowerM);
  // deret kursi penonton (2 baris, gelap, kepala menunduk di S7/S9 lewat pose karakter)
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 5; i++) {
      const cx = -1.6 + i * 0.8, cz = -1.7 - r * 0.55;
      b.add(new THREE.BoxGeometry(0.55, 0.5, 0.45).translate(cx, 0.25, cz), chairM);
      b.add(new THREE.BoxGeometry(0.55, 0.55, 0.08).translate(cx, 0.75, cz - 0.2), chairM);
    }
  }
  b.build(g, true);
  // lampu sorot hangat di atas podium + bantal umbi (NOINK)
  const warmMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.5, 0.6), fog: false });
  for (const [sx, sy, sz] of [[0, 3.1, -2.35], [-0.2, 3.1, -0.95], [0, 3.1, -1.6]] as const) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), warmMat);
    dot.position.set(sx, sy, sz); dot.layers.set(NOINK); g.add(dot);
  }
  return g;
};

/** Taman Belanda 1630-an (S3/S11): rumput, baris tulip, kanal, kincir angin, pepohonan */
export const buildTulipGardenSet = () => {
  const g = new THREE.Group();
  const b = new Batch();
  const grassM = lam("tulipGdnGrass", () => ({ map: rep(grassHD(), 4, 4) }));
  const pathM = lam("tulipGdnPath", () => ({ map: stoneHD("tulipGdnStoneHD") }));
  const waterM = lam("tulipGdnWater", () => ({ color: "#3e90ac" }));
  const woodM = lam("tulipGdnWood", () => ({ map: beamHD() }));
  const whiteM = lam("tulipGdnWhite", () => ({ color: "#f8f6f0" }));
  const stemM = lam("tulipGdnStem", () => ({ color: "#2e8b3a" }));
  const redM = lam("tulipGdnRed", () => ({ color: "#e8233a" }));
  const pinkM = lam("tulipGdnPink", () => ({ color: "#ff8fa0" }));
  const signM = lam("tulipGdnSign", () => ({
    map: plinthSignTex("TAMAN BELANDA", "TAHUN 1630-AN", "#1b4d3e", "#ffd43b"),
  }));
  b.add(new THREE.BoxGeometry(28, 0.4, 16).translate(0, -0.2, -4.0), grassM);
  b.add(new THREE.BoxGeometry(1.4, 0.05, 8).translate(0, 0.025, -1.0), pathM);
  // kanal di belakang
  b.add(new THREE.BoxGeometry(10, 0.06, 0.7).translate(0, 0.03, -3.1), waterM);
  // baris tulip (deterministik): 3 baris x 8, merah-putih berselang
  const tr = rng(11);
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 8; i++) {
      const tx = -1.5 + i * 0.43 + (tr() - 0.5) * 0.08, tz = -1.5 - row * 0.45;
      if (Math.abs(tx) < 0.8 && row === 0) continue; // jalan tengah tetap kosong
      b.add(new THREE.BoxGeometry(0.025, 0.38, 0.025).translate(tx, 0.19, tz), stemM);
      const bloom = new THREE.SphereGeometry(0.075, 10, 8);
      bloom.scale(1, 1.35, 1);
      const m4 = new THREE.Matrix4().setPosition(tx, 0.44, tz);
      b.add(bloom, (row + i) % 2 === 0 ? redM : pinkM, m4);
    }
  }
  // kincir angin kanan-belakang (menara + 4 baling)
  const wx = 1.95, wz = -3.0;
  b.add(new THREE.BoxGeometry(0.55, 1.9, 0.55).translate(wx, 0.95, wz), whiteM);
  b.add(new THREE.ConeGeometry(0.42, 0.5, 4).translate(wx, 2.15, wz), woodM);
  for (let k = 0; k < 4; k++) {
    const blade = new THREE.BoxGeometry(0.09, 0.95, 0.03).translate(0, 0.48, 0);
    const m4 = new THREE.Matrix4().makeRotationZ((k * Math.PI) / 2 + 0.4);
    m4.setPosition(wx, 1.75, wz + 0.32);
    b.add(blade, woodM, m4);
  }
  // papan taman kiri-belakang + pagar kayu rendah
  b.add(new THREE.BoxGeometry(0.08, 1.0, 0.08).translate(-1.65, 0.5, -2.7), woodM);
  b.add(new THREE.BoxGeometry(0.08, 1.0, 0.08).translate(-0.95, 0.5, -2.7), woodM);
  b.add(new THREE.BoxGeometry(0.78, 0.34, 0.05).translate(-1.30, 1.15, -2.7), signM);
  for (let i = 0; i < 6; i++) {
    b.add(new THREE.BoxGeometry(0.06, 0.35, 0.06).translate(-2.0 + i * 0.8, 0.175, -0.6), woodM);
  }
  b.add(new THREE.BoxGeometry(4.4, 0.05, 0.05).translate(0, 0.32, -0.6), woodM);
  b.build(g, true);
  addTree(b, -2.65, 0, -4.8, 3.8, 11);
  addTree(b, 2.65, 0, -4.8, 3.9, 23);
  addTree(b, -3.1, 0, -8.8, 4.3, 37);
  b.build(g, true);
  return g;
};

/** Pasar Belanda 1630-an (S4/S5/S6): 2 kios + papan grafik harga naik + tumpukan koin emas */
export const buildTulipMarketSet = () => {
  const g = new THREE.Group();
  const b = new Batch();
  const floorM = lam("tulipMktFloor", () => ({ map: rep(planksHD(), 3, 3) }));
  const wallM = lam("tulipMktWall", () => ({ color: "#7a5a3a" }));
  const woodM = lam("tulipMktWood", () => ({ map: beamHD() }));
  const redM = lam("tulipMktRed", () => ({ color: "#d9382e" }));
  const whiteM = lam("tulipMktWhite", () => ({ color: "#f8f6f0" }));
  const goldM = lam("tulipMktGold", () => ({ color: "#f1c40f" }));
  const chartM = lam("tulipMktChart", () => ({ map: tulipChartTex() }));
  const bannerM = lam("tulipMktBanner", () => ({
    map: headerBannerTex("PASAR BELANDA", "ORANG KAYA BEREBUT", "#1b4d3e", "#ffd43b"),
  }));
  b.add(new THREE.BoxGeometry(16, 0.3, 12).translate(0, -0.15, -1.0), floorM);
  b.add(new THREE.BoxGeometry(11.0, 5.8, 0.28).translate(0, 2.9, -3.65), wallM);
  b.add(new THREE.BoxGeometry(0.28, 5.8, 6.5).translate(-2.35, 2.9, -0.8), woodM);
  b.add(new THREE.BoxGeometry(0.28, 5.8, 6.5).translate(2.35, 2.9, -0.8), woodM);
  b.add(new THREE.BoxGeometry(1.68, 0.46, 0.10).translate(0, 3.28, -3.48), bannerM);
  // papan grafik harga naik (tengah-belakang, S5 tracking naik mengikutinya)
  b.add(new THREE.BoxGeometry(1.30, 1.08, 0.08).translate(0, 1.55, -3.40), chartM);
  // tangga harga di bawah papan (S5: tokoh "naik tangga harga")
  for (let i = 0; i < 4; i++) {
    b.add(new THREE.BoxGeometry(0.9 - i * 0.12, 0.14, 0.35).translate(-0.55 + i * 0.28, 0.07 + i * 0.14, -2.55), woodM);
  }
  // 2 kios dagang (kiri/kanan) + awning garis merah-putih
  for (const sx of [-1.55, 1.55]) {
    b.add(new THREE.BoxGeometry(0.95, 0.55, 0.55).translate(sx, 0.275, -2.0), woodM);
    for (let i = 0; i < 5; i++) {
      b.add(new THREE.BoxGeometry(0.21, 0.03, 0.75).rotateX(0.12).translate(sx - 0.42 + i * 0.21, 0.82, -2.0), i % 2 === 0 ? redM : whiteM);
    }
    b.add(new THREE.BoxGeometry(0.32, 0.26, 0.32).translate(sx - 0.2, 0.68, -1.95), woodM);
    // tumpukan koin emas di atas kios
    for (let k = 0; k < 3; k++) {
      b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 12).translate(sx + 0.22, 0.60 + k * 0.05, -1.95), goldM);
    }
  }
  // peti + karung di lantai depan
  b.add(new THREE.BoxGeometry(0.4, 0.32, 0.4).translate(-1.9, 0.16, -1.2), woodM);
  b.add(new THREE.BoxGeometry(0.36, 0.28, 0.36).translate(1.9, 0.14, -1.2), woodM);
  b.build(g, true);
  return g;
};

/** Latar putih bersih (S10 gelembung): lantai + dinding putih tinggi, tanpa dekor */
export const buildTulipWhiteSet = () => {
  const g = new THREE.Group();
  const b = new Batch();
  const floorM = lam("tulipWhiteFloor", () => ({ color: "#f4f2ec" }));
  const wallM = lam("tulipWhiteWall", () => ({ color: "#faf8f2" }));
  const trimM = lam("tulipWhiteTrim", () => ({ color: "#d8d4c8" }));
  b.add(new THREE.BoxGeometry(16, 0.3, 12).translate(0, -0.15, -1.0), floorM);
  b.add(new THREE.BoxGeometry(11.0, 7.6, 0.28).translate(0, 3.8, -3.65), wallM);
  b.add(new THREE.BoxGeometry(0.28, 7.6, 6.5).translate(-2.35, 3.8, -0.8), wallM);
  b.add(new THREE.BoxGeometry(0.28, 7.6, 6.5).translate(2.35, 3.8, -0.8), wallM);
  b.add(new THREE.BoxGeometry(11.0, 0.12, 0.30).translate(0, 0.10, -3.50), trimM);
  b.build(g, true);
  return g;
};

/** Panggung penutup golden (S12): cermin buildFomoStageSet, isinya Tulip */
export const buildTulipGoldenSet = () => {
  const g = new THREE.Group();
  const b = new Batch();
  const floorM = lam("tulipGoldFloor", () => ({ map: rep(marbleTileTex(), 3, 3) }));
  const grassM = lam("tulipGoldGrass", () => ({ map: rep(grassHD(), 4, 4) }));
  const curbM = lam("tulipGoldCurb", () => ({ map: stoneHD("tulipGoldCurbHD") }));
  const plinthLeftM = lam("tulipGoldPlinthL", () => ({ color: "#7b2d26" }));
  const plinthRightM = lam("tulipGoldPlinthR", () => ({ color: "#1e824c" }));
  const pedestalM = lam("tulipGoldPedestal", () => ({ color: "#8e44ad" }));
  const goldM = lam("tulipGoldGold", () => ({ color: "#f1c40f" }));
  const redM = lam("tulipGoldRed", () => ({ color: "#e74c3c" }));
  const greenM = lam("tulipGoldGreen", () => ({ color: "#2ecc71" }));
  const bloomM = lam("tulipGoldBloom", () => ({ map: tulipBloomTex() }));
  const woodM = lam("tulipGoldWood", () => ({ map: beamHD() }));
  const signUmbiM = lam("tulipGoldSignUmbi", () => ({
    map: plinthSignTex("SATU UMBI", "10× GAJI SETAHUN", "#7b2d26", "#ffd43b"),
  }));
  const signNilaiM = lam("tulipGoldSignNilai", () => ({
    map: plinthSignTex("HARGA BUKAN NILAI", "PELAJARAN 1637", "#1e824c", "#2ecc71"),
  }));
  const bannerM = lam("tulipGoldBanner", () => ({
    map: headerBannerTex("TULIP MANIA • 1637", "BUNGA YANG HARGANYA GILA", "#1e272e", "#ffd43b"),
  }));
  b.add(new THREE.BoxGeometry(20, 0.4, 9).translate(0, -0.2, 1.5), floorM);
  b.add(new THREE.BoxGeometry(28, 0.4, 16).translate(0, -0.22, -10.5), grassM);
  b.add(new THREE.BoxGeometry(12, 0.16, 3.6).translate(0, 0.04, -2.1), curbM);
  b.add(new THREE.BoxGeometry(0.14, 3.6, 0.14).translate(-1.85, 1.8, -3.20), woodM);
  b.add(new THREE.BoxGeometry(0.14, 3.6, 0.14).translate(1.85, 1.8, -3.20), woodM);
  b.add(new THREE.BoxGeometry(3.9, 0.16, 0.18).translate(0, 3.55, -3.20), woodM);
  b.add(new THREE.BoxGeometry(1.68, 0.44, 0.08).translate(0, 3.22, -3.12), bannerM);
  // plinth kiri: batang jatuh (merah) + papan SATU UMBI
  const lx = -0.78, lz = -2.20;
  b.add(new THREE.BoxGeometry(1.32, 0.44, 1.24).translate(lx, 0.26, lz), plinthLeftM);
  b.add(new THREE.BoxGeometry(0.15, 1.05, 0.15).translate(lx + 0.30, 0.80, lz + 0.15), redM);
  b.add(new THREE.BoxGeometry(0.15, 0.65, 0.15).translate(lx + 0.46, 0.60, lz + 0.15), redM);
  b.add(new THREE.ConeGeometry(0.30, 0.55, 4).rotateX(Math.PI).translate(lx - 0.16, 1.55, lz - 0.05), redM);
  b.add(new THREE.BoxGeometry(1.10, 0.48, 0.08).translate(lx + 0.05, 2.66, lz + 0.32), signUmbiM);
  // plinth kanan: batang naik (hijau) + papan HARGA BUKAN NILAI
  const rx = 0.78, rz = -2.20;
  b.add(new THREE.BoxGeometry(1.32, 0.44, 1.24).translate(rx, 0.26, rz), plinthRightM);
  b.add(new THREE.BoxGeometry(0.15, 0.65, 0.15).translate(rx - 0.38, 0.60, rz + 0.15), greenM);
  b.add(new THREE.BoxGeometry(0.15, 1.05, 0.15).translate(rx - 0.22, 0.80, rz + 0.15), greenM);
  b.add(new THREE.ConeGeometry(0.30, 0.55, 4).translate(rx + 0.22, 1.55, rz - 0.08), greenM);
  b.add(new THREE.BoxGeometry(1.10, 0.48, 0.08).translate(rx - 0.05, 2.66, rz + 0.32), signNilaiM);
  // tengah: pedestal + bunga tulip raksasa (cermin medali "?" FOMO)
  b.add(new THREE.BoxGeometry(0.9, 0.44, 0.9).translate(0, 0.26, -2.20), pedestalM);
  b.add(new THREE.CylinderGeometry(0.46, 0.46, 0.12, 24).rotateX(Math.PI / 2).translate(0, 1.42, -2.12), goldM);
  b.add(new THREE.BoxGeometry(0.66, 0.66, 0.04).translate(0, 1.42, -2.05), bloomM);
  const confR = rng(7);
  const confCols = ["#e8233a", "#2ecc71", "#f1c40f", "#00d2d3", "#ff8c28", "#9b59b6"];
  const confMats = confCols.map((c, i) => lam("tulipConfetti" + i, () => ({ color: c })));
  for (let i = 0; i < 24; i++) {
    const cx = -1.6 + confR() * 3.2, cz = 0.3 + confR() * 1.3;
    const geo = new THREE.BoxGeometry(0.07, 0.006, 0.05).rotateY(confR() * Math.PI).translate(cx, 0.008, cz);
    b.add(geo, confMats[i % confMats.length]);
  }
  addTree(b, -2.65, 0, -4.8, 3.8, 11);
  addTree(b, 2.65, 0, -4.8, 3.9, 23);
  addTree(b, -3.1, 0, -8.8, 4.3, 37);
  addTree(b, 3.1, 0, -8.8, 4.1, 49);
  b.build(g, true);
  const warmDotMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.4, 0.5), fog: false });
  for (let i = 0; i < 8; i++) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), warmDotMat);
    dot.position.set(-1.7 + i * 0.486, 3.50, -3.05);
    dot.layers.set(NOINK);
    g.add(dot);
  }
  const redGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.4, 0.4), fog: false });
  const greenGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 2.6, 0.8), fog: false });
  const cyanGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.4, 2.8), fog: false });
  const leftStrip = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.05, 0.05), redGlow);
  leftStrip.position.set(lx, 0.50, lz + 0.64); leftStrip.layers.set(NOINK); g.add(leftStrip);
  const rightStrip = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.05, 0.05), greenGlow);
  rightStrip.position.set(rx, 0.50, rz + 0.64); rightStrip.layers.set(NOINK); g.add(rightStrip);
  const bloomRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.03, 10, 28), cyanGlow);
  bloomRing.position.set(0, 1.42, -2.02); bloomRing.layers.set(NOINK); g.add(bloomRing);
  return g;
};
