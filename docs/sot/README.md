# Source of Truth (SoT) — Gem Game

Folder ini berisi **aturan bisnis dan spesifikasi resmi** proyek Gem Game.

## Peringkat Acuan

1. **SoT (folder ini) adalah sumber kebenaran tertinggi** untuk aturan permainan, konten, UX, dan arsitektur.
2. Jika kode berbeda dengan SoT, kode dianggap salah atau tertinggal.
3. Setiap perubahan aturan bisnis **wajib mengubah SoT pada commit yang sama**.
4. Semua angka aturan di SoT harus punya pasangan di objek `CONFIG` pada `src/scripts/scripts.js`. Tidak boleh ada angka aturan yang di-hardcode di tempat lain.

> **Status dokumen:** berlaku untuk kode V2.0.0. Seluruh aturan di folder ini
> sudah diterapkan di kode. Selisih historis dari V1.2 dicatat di [`../PLAN-V2.md`](../PLAN-V2.md).

## Daftar Dokumen

| File | Isi |
|---|---|
| [`GAME-RULES.md`](GAME-RULES.md) | Mekanik inti: waktu, spawn, skor, combo, special gem, batu, difficulty, pause, akhir permainan, rekor |
| [`CONTENT.md`](CONTENT.md) | Katalog permata, katalog audio, aturan copy & bahasa |
| [`UX-UI.md`](UX-UI.md) | Daftar layar, alur navigasi, layout mobile-first, design token, motion, aksesibilitas |
| [`TECH.md`](TECH.md) | Batasan teknis, struktur file, state machine, game loop, storage, konvensi kode, deploy |

## Glosarium

| Istilah | Definisi |
|---|---|
| **Permata** | Semua objek yang muncul di area permainan (termasuk batu dan special gem) |
| **Permata biasa** | Amber, Diamond, Emerald, Sapphire, Amethyst |
| **Special gem** | Ruby, Pearl, Aquamarine, Tanzanite |
| **Batu (stone)** | Permata bahaya dengan poin negatif |
| **Sesi** | Satu permainan dari mulai sampai waktu habis |
| **Kombo** | Jumlah permata non-batu yang dikumpulkan berturut-turut dalam jendela waktu kombo |
| **Multiplier** | Pengali skor berdasarkan level kombo (`x1`–`x5`) |
| **Freeze** | Efek Aquamarine: hitungan waktu berhenti sementara |
| **Double** | Efek Tanzanite: skor permata dikali 2 |
| **Rekor** | Skor tertinggi per difficulty yang tersimpan di perangkat |
| **Rekor Baru** | Kondisi saat skor akhir sesi melebihi rekor sebelumnya |
| **HUD** | Panel informasi di atas area permainan (skor, waktu, kombo, pause) |
