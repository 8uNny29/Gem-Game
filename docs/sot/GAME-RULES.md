# SoT — Aturan Permainan (Game Rules)

Dokumen ini adalah acuan tunggal untuk seluruh mekanik permainan.

## 1. Tujuan Permainan

Pemain mengumpulkan permata sebanyak mungkin untuk mendapat skor tertinggi sebelum waktu habis. Permata muncul acak di area permainan, memiliki umur terbatas, dan hilang sendiri jika tidak dikumpulkan.

## 2. Alur Sesi

1. Pemain memilih **Mulai** dari menu utama.
2. Pemain memilih difficulty: **Mudah**, **Sedang**, atau **Sulit**.
3. Sesi dimulai: waktu, skor, kombo, dan statistik direset; permata awal diisi; musik latar diputar.
4. Sesi berjalan sampai waktu habis.
5. Layar Game Over tampil dengan skor akhir, status rekor, dan statistik.
6. Pemain dapat memilih **Main Lagi** (difficulty sama), **Ganti Kesulitan**, atau **Menu Utama**.

## 3. Waktu

| Aturan | Nilai |
|---|---|
| Waktu awal | Lihat tabel difficulty (§10) |
| Pengurangan | 1 detik per detik waktu aktif bermain |
| Tampilan | `ceil(timeLeft)`, minimum 0 |
| Freeze (Aquamarine) | Hitungan waktu berhenti; spawn dan umur permata tetap berjalan |
| Pearl | Menambah 3 detik; batas atas waktu 99 detik |
| Peringatan waktu rendah | Aktif saat tampilan waktu ≤ 5 detik (HUD berdenyut & berubah warna) |
| Waktu habis | Sesi berakhir, fase menjadi `GAMEOVER` |

Waktu **tidak** berkurang saat fase `PAUSED` atau saat tab tidak aktif.

## 4. Spawn & Posisi

- Jumlah permata di area permainan tidak pernah melebihi `maxGems` difficulty (special gem dan batu ikut dihitung).
- **Isi awal:** saat sesi dimulai, langsung diisi `maxGems` permata dari pool normal (tanpa special gem).
- **Spawn berkala:** setiap `spawnInterval` selama fase `PLAYING` dan `timeLeft > 0`, spawn 1 permata jika jumlah di layar < `maxGems`.
- **Pool normal** (bobot total 100):

| Permata | Bobot |
|---|---|
| Amber | 30 |
| Diamond | 22 |
| Emerald | 18 |
| Sapphire | 12 |
| Amethyst | 8 |
| Batu | 10 |

- **Special gem:** setiap spawn berkala (bukan isi awal) punya peluang **8%** menjadi special gem. Jika terpilih, jenisnya dipilih seragam di antara Ruby, Pearl, Aquamarine, Tanzanite (25% masing-masing).
- **Umur permata** dihitung sejak permata selesai ditempatkan dan dihitung hanya selama fase `PLAYING` (freeze tidak menghentikan umur permata).
- Permata yang umurnya habis tanpa dikumpulkan: memudar lalu dihapus, **tidak** memberi skor, dan **tidak** mereset kombo.
- **Penempatan:**
  - Di dalam area permainan dengan padding: kiri/kanan/bawah 12px; atas 64px di bawah area HUD.
  - Jarak minimal antar permata 12px.
  - Maksimal 60 percobaan posisi acak; jika gagal, gunakan posisi acak tanpa cek overlap.
  - Saat layar di-resize/rotasi, posisi permata yang ada di-clamp agar tetap berada di dalam area.

## 5. Interaksi

- Permata dikumpulkan dengan **tap/klik** atau aktivasi keyboard (Enter/Space) pada tombol permata.
- Satu permata hanya bisa dikumpulkan satu kali.
- Interaksi permata diabaikan saat fase `PAUSED` atau `GAMEOVER`.
- Permata yang sudah dikumpulkan langsung dinonaktifkan (tidak bisa diklik lagi) dan memudar sebelum dihapus.
- Drag gambar dicegah; zoom double-tap dan seleksi teks dimatikan di area permainan.

## 6. Skor & Multiplier

**Rumus skor permata non-batu:**

```
poin = poinDasar × multiplierKombo × (doubleAktif ? 2 : 1)
```

- `poinDasar` mengikuti katalog permata di [`CONTENT.md`](CONTENT.md).
- `multiplierKombo` mengikuti tabel kombo di §7 dan dihitung **setelah** kombo bertambah.
- Skor tidak pernah turun di bawah 0.
- Pembulatan: hasil selalu bilangan bulat.

**Batu:**

```
poin = -30 (tetap, tidak dikali multiplier maupun double)
skor = max(0, skor - 30)
```

## 7. Kombo

| Aturan | Nilai |
|---|---|
| Jendela kombo | 1,5 detik sejak pengumpulan sukses terakhir |
| Penambahan | Setiap permata non-batu yang dikumpulkan (termasuk special gem) menambah kombo +1 |
| Reset | Batu dikumpulkan, atau jendela kombo habis |
| Tidak mereset | Permata yang hilang karena umur habis |
| Tampilan | Angka kombo + multiplier + bar yang menyusut sesuai sisa jendela (100% → 0%) |

**Tingkat multiplier:**

| Jumlah kombo | Multiplier |
|---|---|
| 0–2 | x1 |
| 3–5 | x2 |
| 6–8 | x3 |
| 9–11 | x4 |
| ≥ 12 | x5 |

Kombo dihitung ulang dari 0 setelah reset. Jika jendela kombo sudah habis sebelum tap berikutnya, kombo direset ke 0 lalu tap tersebut dihitung sebagai kombo 1.

## 8. Efek Special Gem

| Permata | Efek | Durasi | Stacking |
|---|---|---|---|
| **Ruby** | Poin dasar +100 (mengikuti rumus skor §6) | Instan | — |
| **Pearl** | Waktu +3 detik (maks. 99 detik) | Instan | — |
| **Aquamarine** | Freeze: hitungan waktu berhenti | 3 detik | Durasi ditambah, maks. 6 detik |
| **Tanzanite** | Double: poin permata dikali 2 | 5 detik | Durasi ditambah, maks. 10 detik |

- Mengumpulkan special gem dihitung sebagai pengumpulan sukses untuk kombo.
- Efek aktif ditampilkan sebagai badge di HUD beserta sisa durasinya.
- Timer efek (freeze & double) berhenti saat `PAUSED` atau tab tidak aktif.

## 9. Batu (Stone)

Saat batu dikumpulkan:

1. Skor dikurangi 30 (minimum 0).
2. Kombo direset ke 0.
3. Efek visual: getar (screen shake) + partikel gelap.
4. Getaran perangkat (`navigator.vibrate(60)`) jika didukung.
5. Suara dampak rendah dimainkan.

Batu tidak dipengaruhi multiplier, double, maupun freeze.

## 10. Difficulty & Eskalasi

| Parameter | Mudah (`easy`) | Sedang (`medium`) | Sulit (`hard`) |
|---|---|---|---|
| Waktu awal | 30 detik | 25 detik | 20 detik |
| Max permata di layar | 5 | 6 | 7 |
| Umur permata dasar | 2,8 detik | 2,2 detik | 1,7 detik |
| Interval spawn dasar | 0,60 detik | 0,45 detik | 0,35 detik |

**Eskalasi:** dihitung dari waktu aktif bermain (tidak termasuk pause dan freeze). Setiap kelipatan **10 detik** waktu aktif:

- Interval spawn dikali `0,92` (minimum `0,5 ×` nilai dasar).
- Umur permata dikali `0,95` (minimum `0,6 ×` nilai dasar).

Eskalasi direset setiap sesi baru.

## 11. Pause & Visibilitas

- Tombol pause di HUD mengubah fase `PLAYING` → `PAUSED`.
- Saat `PAUSED`: waktu, umur permata, jendela kombo, dan timer efek berhenti; spawn berhenti; permata tidak bisa diklik.
- Overlay pause berisi: **Lanjutkan**, **Ulangi**, **Menu Utama**.
- Jika tab/aplikasi menjadi tidak aktif (`document.hidden`) saat `PLAYING`, game otomatis masuk `PAUSED`.
- Musik latar dijeda saat pause dan dilanjutkan saat lanjut.

## 12. Akhir Permainan & Statistik

Game Over terjadi saat `timeLeft` mencapai 0.

Yang ditampilkan:

- Judul: **"Waktu Habis!"**
- Skor akhir
- Badge **"Rekor Baru!"** jika skor akhir > rekor sebelumnya untuk difficulty tersebut **dan** skor akhir > 0
- Statistik sesi:
  - Permata dikumpulkan (jumlah permata non-batu)
  - Batu terkena
  - Kombo tertinggi (nilai kombo maksimum yang dicapai)
- Rekor terbaik difficulty tersebut
- Tombol: **Main Lagi**, **Ganti Kesulitan**, **Menu Utama**

Saat Game Over: semua permata dihapus, musik latar dihentikan, suara akhir dimainkan.

## 13. Rekor

- Rekor disimpan **per difficulty** di `localStorage` (skema di [`TECH.md`](TECH.md)).
- Rekor diperbarui saat Game Over jika skor akhir > rekor tersimpan.
- Rekor tidak pernah berkurang dan tidak direset oleh restart.
- Jika penyimpanan tidak tersedia, rekor disimpan di memori untuk sesi browser tersebut.

## 14. Kasus Khusus (Edge Cases)

| Kasus | Perilaku |
|---|---|
| Skor 0 lalu kena batu | Skor tetap 0, kombo reset, feedback tetap dimainkan |
| Dua permata dikumpulkan hampir bersamaan | Diproses berurutan sesuai urutan event; masing-masing dihitung |
| Permata kedaluwarsa bersamaan dengan tap | Event yang lebih dulu terjadi yang berlaku |
| Freeze aktif lalu dapat Aquamarine lagi | Durasi ditambah, maks. 6 detik |
| Double aktif lalu dapat Tanzanite lagi | Durasi ditambah, maks. 10 detik |
| Pearl saat waktu mendekati batas | Waktu di-cap 99 detik |
| Restart / Main Lagi | Reset skor, kombo, efek, statistik, permata, waktu, eskalasi; rekor & pengaturan tetap |
| Kembali ke menu saat bermain | Sesi dibatalkan tanpa mencatat rekor |

## 15. Contoh Perhitungan

| Situasi | Perhitungan | Hasil |
|---|---|---|
| Amber (10) dikumpulkan pertama kali | 10 × x1 × 1 | +10 |
| Amber ketiga berturut-turut dalam jendela kombo | kombo 3 → x2: 10 × x2 × 1 | +20 |
| Amethyst (50) saat kombo 4 dan Double aktif | 50 × x2 × 2 | +200 |
| Ruby (100) saat kombo 12, tanpa Double | 100 × x5 × 1 | +500 |
| Batu saat skor 20 | max(0, 20 - 30) | 0 |
| Batu saat Double aktif | tetap -30, tidak dikali 2 | -30 |
