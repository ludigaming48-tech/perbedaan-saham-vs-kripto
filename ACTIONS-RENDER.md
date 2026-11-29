# Render DemoShort di GitHub Actions — GRATIS (pengganti VPS)

## Mode v2 — perbaikan kamera (29 Nov 2026, SUDAH SIAP, tinggal push)

V2 = render ulang HANYA 13 beat JELEK dari audit-kamera (594 frame versi
audit; **605 frame yang benar-benar di-render** — audit menghitung selisih
end−start, sedangkan runner render inklusif end; selisih 11 frame = 1 frame
ujung tiap beat, tidak mengubah estimasi waktu).

Yang sudah disiapkan 29 Nov ~05:18 (commit `7cf1a92` di `push-work/repo`):
- `src/videos/demo/story.ts` = story.ts v2 (13 edit CAMS) + `story.ts.orig` (backup v1).
- `scripts/render-frames-fast.mjs` — ditambah `CHROME_EXECUTABLE` dari env
  dulu (di Actions diisi workflow; lokal tetap pakai path lama).
- `.github/workflows/render-chunks.yml` — mode baru `v2`: 13 job paralel,
  satu per beat (S3b full quality, 12 beat lain `{"post":{"dpr":0.5}}` —
  SAMA seperti `run-v2.sh` lokal). Output = frame JPEG per beat, BUKAN mp4.
- `public/demo_mix.wav` (13,5 MB) — di-force-add (`git add -f`) karena
  `.gitignore` mengecualikan `*_mix.wav`; tanpa ini bundle tetap jalan tapi
  langkah browser-upload tidak lagi dibutuhkan.

Cara jalan (setelah repo terisi):
1. Tab Actions > "Render DemoShort chunks" > Run workflow > mode `v2`.
   Beat pertama yang selesai = bukti pipeline jalan (tanpa test terpisah).
   Perkiraan kasar: tiap beat 22–70 frame di runner 4 vCPU → total dinding
   mungkin ~30 menit (BELUM terbukti — beat pertama yang membuktikan).
2. Download 13 artifact `v2-s3b .. v2-s14a`, taruh isinya di
   `skill-repo/out/demo/frames-v2/` (lanjut dari frame lokal yang sudah jadi
   — jangan timpa frame valid), lalu splice + encode seperti biasa.
3. Render lokal (`run-v2.sh`) TETAP jalan sebagai cadangan — hasilnya saling
   menggantikan, tidak bentrok.

Jalur repo (pilih satu, tangan L, ~1 menit):
- A: repo `irfan435y/perbedaan-saham-vs-kripto` (sudah ada, kosong) —
  L buka https://github.com/settings/installations/185952997 → Select
  repositories → pilih repo itu → Save. Lalu AL push + trigger.
- B: L buat repo publik baru di `ludigaming48-tech` (seperti one-id-one-vote
  28 Nov, push via connector sudah terbukti jalan di akun itu); kalau App
  minta repo dipilih, langkahnya sama seperti jalur A.

## Temuan (28 Nov 2026, riset + cek memori)

VPS gratis TANPA kartu yang beneran kuat praktis tidak ada:

- **Altare (altare.gg)** — tanpa kartu, tapi cuma 0,5 vCPU / 512 MB RAM, antrean
  penuh, butuh link Discord. Terlalu kecil buat render (VM ini saja 6 GB masih OOM).
- **VPSWala** — tanpa kartu, tapi 1 vCPU / 2 GB RAM / disk 500 MB. Disk 500 MB
  saja sudah tidak muat node_modules + Chrome + frame.
- **AlaVPS** — klaim 2 vCPU / 8 GB / 128 GB tanpa kartu, tapi situs no-name,
  belum terverifikasi independen, kapasitas waitlist. Jangan andalkan.
- **Modal ($30/bln)** — GUGUR: billing docs-nya mewajibkan payment method on
  file walau pakai kredit gratis. L tidak ada kartu.
- **Oracle / AWS / GCP / Azure biasa, Kamatera** — GUGUR: semua butuh kartu
  (sudah dicoba: GCP OR_BACR2_59; Oracle akun ada tapi kapasitas A1 habis 6x).
- **Azure for Students** — MASIH HIDUP: $100, 12 bulan, TANPA kartu, verifikasi
  email kampus UIN Saizu (tangan L). VM 4 vCPU/16 GB berbulan-bulan. GPU kuota
  $0 default, jadi CPU saja. Opsi #2.

**Pemenang: GitHub Actions, repo PUBLIK — 4 vCPU / 16 GB, gratis tanpa batas.**
Aturan GitHub (dibaca 28 Nov 2026, 3 sumber sepakat): standard runner di repo
publik "free and unlimited", tanpa cap menit. Di repo privat jatahnya cuma
2.000 menit/bulan. Runner publik 4 vCPU/16 GB vs VM ini 1,5 CPU bersama/6 GB.

## Yang sudah disiapkan (28 Nov 2026, tinggal push)

- `.github/workflows/render-chunks.yml` — mode `test` (frame 0-29, validasi
  pipeline) + mode `full` (12 job paralel, 2121 frame, tiap job ~177 frame,
  timeout 330 mnt < batas 360 mnt GitHub).
- `scripts/encode-chunk.py` — gabung frame JPEG satu chunk jadi mp4 (urut
  numerik, tahan nama file tidak rata padding-nya).
- `scripts/render-frames.mjs` — diedit 1 baris: `CHROME_EXECUTABLE` dari env
  dulu, fallback path lokal lama. Kompatibel mundur (lane lokal tidak berubah).

## Cara jalan (butuh 1 keputusan L: repo publik di akun mana)

1. Buat repo GitHub PUBLIK + push repo ini (cek dulu tidak ada secret/.env —
   dicek 28 Nov: tidak ada file env/secret di root).
2. Actions > "Render DemoShort chunks" > Run workflow > mode `test`.
   Kalau test lolos (~30-45 mnt), jalankan mode `full`.
3. Download 12 artifact `chunk-01..12.mp4` (retention 5 hari, total ~60-240 MB).
4. Gabung lokal + audio (sudah jadi `public/demo_mix.wav`):
   `ffmpeg -f concat -safe 0 -i chunks.txt -i public/demo_mix.wav -c:v copy -c:a aac -shortest Demo_Video_Final.mp4`
   (chunks.txt berisi `file 'chunk-01.mp4'` dst urut 01..12).

## Catatan

- Lane lokal (run-chunked.sh, 10 frame bergantian) TETAP jalan sebagai
  cadangan — hasil Actions dan lokal saling menggantikan, tidak bentrok.
- Frame f0-f10 lokal sudah valid; Actions render ulang penuh dari 0 (lebih
  sederhana daripada sinkronisasi parsial).
- Perkiraan kasar: 4 vCPU dedicated ~2-3x lebih cepat dari VM ini
  (151 dtk/frame) → ~50-75 dtk/frame → tiap chunk ~2,5-3,7 jam, dinding total
  ~4 jam. Angka ini PERKIRAAN — test mode yang membuktikan.
- Colab GPU T4 (tes browser lagi jalan 28 Nov ~13:53) tetap jalur paralel:
  kalau GPU jalan, itu lebih cepat lagi dari Actions CPU.
