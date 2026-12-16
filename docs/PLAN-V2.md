# Rencana Pengembangan Gem Game V2

> **Status:** Selesai diimplementasikan (V2.0.0)
> **Versi sebelumnya:** V1.2.0
> **Target rilis:** V2.0.0 ("Gem Rush")
> **Acuan aturan:** Semua angka dan aturan bisnis mengacu ke [`docs/sot/`](sot/README.md). Jika dokumen ini berbeda dengan SoT, **SoT yang berlaku**.

## Keputusan dari Diskusi

| Topik | Keputusan |
|---|---|
| Prioritas utama | Gameplay lebih seru, lalu tampilan lebih menarik |
| Teknologi | Tetap vanilla HTML/CSS/JS, tanpa framework/library runtime |
| Target perangkat | Mobile-first (desktop tetap didukung) |
| Bahasa UI | Bahasa Indonesia (nama permata tetap Inggris) |
| Fitur spesifik | Belum ditentukan; mengikuti usulan di dokumen ini |

## Tujuan

1. Membuat loop permainan lebih hidup: combo, special gem, eskalasi, dan feedback instan.
2. Tampilan lebih menarik dan konsisten, nyaman dimainkan di HP.
3. Fondasi teknis rapi agar mudah dikembangkan tanpa bug timer.
4. Menambah retensi ringan: rekor per difficulty dan pengaturan audio.

## Ruang Lingkup

**Termasuk:**
- Combo & multiplier skor
- 4 special gem dari aset yang belum terpakai (Ruby, Pearl, Aquamarine, Tanzanite)
- Pause manual & otomatis, HUD baru, layar pengaturan
- Rekor per difficulty di `localStorage`
- Refactor CSS (token + satu class tombol) dan refactor JS (state machine + game loop)
- Layout mobile-first, aksesibilitas dasar, `prefers-reduced-motion`

**Tidak termasuk (di luar lingkup V2):**
- Backend, akun, login, leaderboard online
- Multiplayer
- Framework/build tool
- PWA/offline mode
- IAP atau iklan

## Tahapan Pengerjaan

### Tahap 1 — Fondasi & Refactor

- [x] Susun ulang `src/scripts/scripts.js`: `CONFIG`, state machine, game loop `requestAnimationFrame`
- [x] Hilangkan `setTimeout`/`setInterval` untuk timer gameplay; semua durasi dihitung di loop
- [x] Perbaiki path aset (`src/assets/...`, bukan `../src/...`)
- [x] Render permata sebagai `<button>` yang bisa difokus (keyboard + touch)
- [x] Layout mobile-first: `100dvh`, safe-area, `clamp()`, tanpa scroll horizontal
- [x] CSS: variabel token di `:root`, satu `.btn` + modifier, hapus duplikasi style tombol
- [x] Gunakan atribut native `hidden` untuk berpindah layar

**Kriteria selesai:** seluruh perilaku V1.2 berjalan setara (menu → difficulty → main → game over → restart), tidak ada timer menumpuk saat restart, nyaman di lebar 360px.

### Tahap 2 — Gameplay

- [x] Combo & multiplier (`x1`–`x5`) + combo bar yang menyusut
- [x] Special gem: Ruby, Pearl, Aquamarine, Tanzanite (efek, bobot spawn, aura visual)
- [x] Batu: `-30` poin, reset combo, skor minimum 0, screen shake, getaran
- [x] Tuning difficulty & eskalasi sesuai tabel SoT
- [x] Floating score, partikel pecahan, pitch suara collect naik mengikuti combo
- [x] HUD: skor, waktu, kombo, tombol pause, peringatan waktu rendah (≤5 detik)
- [x] Pause manual + auto-pause saat tab tidak aktif, overlay pause

**Kriteria selesai:** semua aturan di `GAME-RULES.md` terpenuhi; contoh perhitungan skor di SoT menghasilkan angka yang sama di game.

### Tahap 3 — UI & Fitur

- [x] Main menu baru: judul, ringkasan rekor, tombol Mulai / Cara Bermain / Pengaturan / Kredit
- [x] Layar difficulty: kartu Mudah / Sedang / Sulit berisi waktu & rekor
- [x] Cara Bermain baru: legenda semua permata + efeknya
- [x] Layar Pengaturan: toggle Musik & Efek Suara (tersimpan)
- [x] Rekor per difficulty + badge "Rekor Baru!" + statistik akhir
- [x] Game over: Main Lagi / Ganti Kesulitan / Menu Utama
- [x] Kredit & konsistensi Bahasa Indonesia di seluruh UI

**Kriteria selesai:** semua layar di `UX-UI.md` ada dan dapat dinavigasi; rekor & pengaturan bertahan setelah refresh.

### Tahap 4 — Polish & Rilis

- [x] Tuning animasi, partikel, dan suara
- [x] Aksesibilitas: `aria-label`, focus ring, keyboard, kontras
- [x] Uji manual di 360×640, 390×844, tablet, dan desktop
- [x] Uji `prefers-reduced-motion` dan `localStorage` yang diblokir
- [x] Update README + How to Play + versi rilis V2.0.0

**Kriteria selesai:** checklist Definition of Done di bawah terpenuhi.

## Definition of Done (V2.0.0)

- Semua aturan di `docs/sot/` terpenuhi.
- Tidak ada timer bocor: pause, restart, auto-pause, dan game over bersih.
- Tidak ada scroll horizontal di lebar 360px; semua tap target ≥ 44×44px.
- Game tetap berjalan normal jika `localStorage` tidak tersedia.
- Tidak ada error di console; animasi lancar di HP kelas menengah.
- UI konsisten berbahasa Indonesia; nama permata tetap Inggris.

## Perubahan dari V1.2

| Aspek | V1.2 | V2 |
|---|---|---|
| Waktu Easy / Medium / Hard | 20 / 15 / 10 dtk | 30 / 25 / 20 dtk |
| Max gem | 5 / 5 / 7 | 5 / 6 / 7 |
| Umur gem | 2,5 / 2,0 / 1,5 dtk | 2,8 / 2,2 / 1,7 dtk |
| Spawn | per permata dihapus | interval tetap + eskalasi |
| Skor | bisa negatif | minimum 0 |
| Permata | 6 aktif | 10 aktif (4 special) |
| Timer | `setInterval` + `setTimeout` | satu game loop |
| Skor tertinggi | tidak ada | tersimpan per difficulty |
| Bahasa UI | campur | Indonesia |

## Risiko & Mitigasi

| Risiko | Mitigasi |
|---|---|
| Posisi permata overlap di layar sempit | Cek jarak minimal 12px + batas percobaan + fallback |
| Audio diblokir autoplay di mobile | Unlock audio pada gestur pengguna pertama |
| Partikel berat di HP | Batasi maksimal 60 partikel, animasi `transform`/`opacity` |
| Satu file JS membengkak | Seksi jelas + semua angka di `CONFIG` |
| `localStorage` diblokir | Bungkus `try/catch`, fallback ke memori |
