# SoT — Konten (Permata, Audio, Bahasa)

Dokumen ini adalah acuan tunggal untuk katalog aset dan aturan penulisan UI.

## 1. Katalog Permata

Semua aset gambar berada di `src/assets/images/gems/` dengan nama file sesuai kolom **File**.

### Permata Biasa (pool normal)

| File | Nama | Poin dasar | Bobot spawn | Kelangkaan |
|---|---|---|---|---|
| `amber.png` | Amber | 10 | 30 | Umum |
| `diamond.png` | Diamond | 20 | 22 | Umum |
| `emerald.png` | Emerald | 25 | 18 | Umum |
| `sapphire.png` | Sapphire | 30 | 12 | Tidak umum |
| `amethyst.png` | Amethyst | 50 | 8 | Langka |

### Batu (bahaya, pool normal)

| File | Nama | Efek | Bobot spawn | Kelangkaan |
|---|---|---|---|---|
| `stone.png` | Batu | -30 poin (tetap), reset kombo | 10 | Cukup sering |

### Special Gem (peluang 8% per spawn berkala)

| File | Nama | Efek | Durasi | Kelangkaan |
|---|---|---|---|---|
| `ruby.png` | Ruby | +100 poin dasar | Instan | Sangat langka |
| `pearl.png` | Pearl | +3 detik waktu | Instan | Langka |
| `aquamarine.png` | Aquamarine | Freeze waktu | 3 detik (maks. 6) | Langka |
| `tanzanite.png` | Tanzanite | Double poin | 5 detik (maks. 10) | Langka |

### Aturan Aset Gambar

- Saat implementasi V2, pindahkan `ruby.png`, `pearl.png`, `aquamarine.png`, `tanzanite.png` dari `gems/unused/` ke `gems/`, lalu hapus folder `unused/` jika kosong.
- Semua gambar direferensikan relatif terhadap `index.html`: `src/assets/images/gems/<file>`.
- Setiap permata wajib punya pembeda visual selain warna:
  - Special gem: aura/glow berdenyut.
  - Batu: tampilan gelap dengan glow bahaya (merah) agar tidak tertukar dengan permata.
- `alt` / `aria-label` permata menyebut nama dan nilainya, contoh: `"Amber, 10 poin"`, `"Batu, kurangi 30 poin"`, `"Ruby, bonus 100 poin"`.

## 2. Katalog Audio

Semua aset audio berada di `src/assets/sounds/`.

| File | Fungsi | Aturan pemutaran |
|---|---|---|
| `background-music.mp3` | Musik latar | Loop; hanya saat `PLAYING`; dijeda saat `PAUSED`/tab tidak aktif; berhenti saat Game Over/menu; mengikuti toggle Musik |
| `sci-fi-click.wav` | Suara klik UI | Tombol navigasi/menu; mengikuti toggle Efek Suara |
| `select-click.wav` | Suara pilih | Memilih difficulty, mengubah toggle pengaturan; mengikuti toggle Efek Suara |
| `collect-click.mp3` | Suara kumpul permata | Pitch naik mengikuti kombo: `rate = 1 + 0,05 × min(kombo - 1, 8)` (maks. 1,4); batu memakai rate `0,5`; mengikuti toggle Efek Suara |
| `end-sound.mp3` | Suara akhir permainan | Diputar saat Game Over; mengikuti toggle Efek Suara |

Aturan umum audio:

- Audio di-unlock pada gestur pengguna pertama (klik/tap) sesuai kebijakan autoplay browser mobile.
- Sebelum memutar SFX, `currentTime` direset ke 0.
- Semua pemanggilan `play()` harus menangani Promise rejection tanpa error di console.
- Toggle Musik hanya memengaruhi musik latar; toggle Efek Suara hanya memengaruhi SFX.

## 3. Aturan Copy & Bahasa

- **Bahasa UI: Indonesia.** Nama permata tetap bahasa Inggris (Amber, Amethyst, Diamond, Emerald, Sapphire, Ruby, Pearl, Aquamarine, Tanzanite, Stone → ditampilkan sebagai "Batu").
- Nada teks: singkat, arcade, ramah, tidak berlebihan.
- Label difficulty di UI: **Mudah**, **Sedang**, **Sulit**. Kunci internal tetap `easy`, `medium`, `hard`.

### Istilah Baku

| Gunakan | Jangan gunakan |
|---|---|
| Skor | Score / Poin total |
| Waktu | Time |
| Kombo | Combo / Streak |
| Rekor | High score |
| Permata | Gem (di teks UI) |
| Batu | Stone (di teks UI) |
| Kesulitan | Difficulty (di teks UI) |
| Mulai | Start |
| Cara Bermain | How to Play |
| Pengaturan | Settings |
| Kredit | Credits |
| Menu Utama | Main Menu |
| Main Lagi | Restart |
| Ganti Kesulitan | Change Difficulty |
| Lanjutkan | Resume |
| Ulangi | Retry |

### Konten Wajib di Layar Cara Bermain

- Tujuan permainan dalam 1–2 kalimat.
- Daftar seluruh permata biasa beserta poinnya.
- Daftar seluruh special gem beserta efeknya.
- Penjelasan batu (pengurangan poin + reset kombo).
- Penjelasan kombo & multiplier (tabel/ringkasan).
- Penjelasan bahwa permainan berakhir saat waktu habis.

Semua teks Cara Bermain harus konsisten dengan [`GAME-RULES.md`](GAME-RULES.md).
