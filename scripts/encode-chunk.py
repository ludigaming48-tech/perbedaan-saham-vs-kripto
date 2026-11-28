#!/usr/bin/env python3
"""Encode satu chunk frame JPEG (element-NN.jpeg) menjadi mp4 30fps.

Dipakai GitHub Actions (render-chunks.yml) dan lokal. Nama file tidak
diasumsikan zero-padding tetap — diurutkan NUMERIK dari angka di nama file.
Contoh: python3 scripts/encode-chunk.py out/demo/frames-chunk-01 chunk-01.mp4
"""
import glob
import os
import re
import subprocess
import sys

FPS = 30
DUR = 1.0 / FPS


def main() -> int:
    frames_dir, out_mp4 = sys.argv[1], sys.argv[2]
    files = glob.glob(os.path.join(frames_dir, "element-*.jpeg"))

    def num(p: str) -> int:
        m = re.search(r"(\d+)\.jpeg$", p)
        return int(m.group(1)) if m else -1

    files = sorted([f for f in files if num(f) >= 0], key=num)
    if not files:
        print(f"TIDAK ADA frame di {frames_dir}")
        return 1
    print(f"{len(files)} frame: {os.path.basename(files[0])} .. {os.path.basename(files[-1])}")

    # Pendekatan image2 + symlink bernomor 4 digit (BUKAN concat demuxer):
    # concat mengabaikan durasi file TERAKHIR (default 1/25 dtk) sehingga
    # mp4 selalu kelebihan 1 frame (terbukti lokal 28 Nov: 25 frame ->
    # 26 frame / 0,8667 dtk, dan sebelumnya 27 frame dengan duplikat).
    # image2 -framerate 30 membaca tepat N gambar -> tepat N frame.
    import tempfile
    seqdir = tempfile.mkdtemp(prefix="seq-")
    try:
        for i, f in enumerate(files):
            os.symlink(os.path.abspath(f), os.path.join(seqdir, f"element-{i:04d}.jpeg"))
        subprocess.run(
            [
                "ffmpeg", "-y", "-framerate", "30",
                "-i", os.path.join(seqdir, "element-%04d.jpeg"),
                "-pix_fmt", "yuv420p",
                "-c:v", "libx264", "-crf", "18", "-r", "30",
                "-movflags", "+faststart",
                out_mp4,
            ],
            check=True,
        )
    finally:
        import shutil
        shutil.rmtree(seqdir, ignore_errors=True)
    print(f"OK -> {out_mp4} ({os.path.getsize(out_mp4)} byte)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
