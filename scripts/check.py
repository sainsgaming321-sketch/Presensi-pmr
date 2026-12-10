#!/usr/bin/env python3
"""Pemeriksaan dasar repo Presensi PMR (dipakai GitHub Actions dan lokal).

Memeriksa:
1. Nomor versi di public/index.html (const VERSI) sama dengan public/version.json.
2. Semua file JSON di public/ valid.
3. File penting PWA/TWA tidak hilang.
Keluar dengan kode 1 bila ada yang gagal.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
errors = []

index = PUB / "index.html"
if not index.exists():
    errors.append("public/index.html tidak ditemukan")
    text = ""
else:
    text = index.read_text(encoding="utf-8", errors="ignore")

m = re.search(r'VERSI\s*=\s*"([0-9][0-9.]*)"', text)
versi_html = m.group(1) if m else None
if not versi_html:
    errors.append("const VERSI tidak ditemukan di public/index.html")

try:
    versi_json = json.loads((PUB / "version.json").read_text(encoding="utf-8"))["v"]
except Exception as e:  # noqa: BLE001
    versi_json = None
    errors.append(f"public/version.json tidak valid: {e}")

if versi_html and versi_json and versi_html != versi_json:
    errors.append(
        f"Versi tidak sinkron: index.html={versi_html} version.json={versi_json}. "
        "Naikkan versi dengan scripts/bump-version.sh"
    )

for jf in sorted(PUB.glob("*.json")):
    try:
        json.loads(jf.read_text(encoding="utf-8"))
    except Exception as e:  # noqa: BLE001
        errors.append(f"{jf.name} bukan JSON valid: {e}")

for required in ["manifest.json", "assetlinks.json", "icon-192.png", "icon-512.png"]:
    if not (PUB / required).exists():
        errors.append(f"File penting hilang: public/{required}")

if errors:
    print("PEMERIKSAAN GAGAL:")
    for e in errors:
        print(" -", e)
    sys.exit(1)
print(f"Semua pemeriksaan lolos. Versi aplikasi: {versi_json}")
