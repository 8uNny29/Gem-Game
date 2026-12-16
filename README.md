# Gem Game

Game arcade tap berbasis web: kumpulkan permata sebanyak mungkin sebelum waktu
habis, kejar kombo, manfaatkan permata spesial, dan hindari batu.

**Live Demo:** [gem-game.vercel.app](https://gem-game.vercel.app)

## Fitur

- 3 tingkat kesulitan: Mudah, Sedang, Sulit
- Sistem kombo & multiplier skor hingga x5
- Permata spesial: Ruby (+100), Pearl (+3 detik), Aquamarine (bekukan waktu), Tanzanite (poin x2)
- Batu (-30 poin & reset kombo)
- Rekor tersimpan per kesulitan di perangkat
- Pengaturan Musik & Efek Suara
- Jeda manual & otomatis
- Tampilan mobile-first dengan efek partikel, floating score, dan getaran
- Vanilla HTML, CSS, JavaScript — tanpa framework

## Cara Bermain

1. Pilih **Mulai**, lalu pilih kesulitan.
2. Tap permata untuk mengumpulkannya sebelum menghilang.
3. Kumpulkan beruntun dalam 1,5 detik untuk menaikkan kombo dan pengali poin.
4. Hindari **Batu** — mengurangi 30 poin dan mereset kombo.
5. Permainan berakhir saat waktu habis.

## Aturan & Spesifikasi

Seluruh aturan bisnis dan spesifikasi resmi proyek ada di [`docs/sot/`](docs/sot/README.md):

- [`GAME-RULES.md`](docs/sot/GAME-RULES.md) — mekanik, skor, kombo, special gem, difficulty
- [`CONTENT.md`](docs/sot/CONTENT.md) — katalog permata, audio, aturan bahasa
- [`UX-UI.md`](docs/sot/UX-UI.md) — layar, navigasi, layout, design token, aksesibilitas
- [`TECH.md`](docs/sot/TECH.md) — arsitektur, state machine, storage, konvensi kode

Rencana pengembangan ada di [`docs/PLAN-V2.md`](docs/PLAN-V2.md).

## Menjalankan

Buka `index.html` langsung di browser, atau jalankan server statis lokal:

```bash
npx serve .
```

## Tech Stack

- **HTML** — struktur layar
- **CSS** — token desain, animasi, layout mobile-first
- **JavaScript** — state machine, game loop `requestAnimationFrame`, Web Audio, localStorage

## Author

Muhammad Rafi Rabani
