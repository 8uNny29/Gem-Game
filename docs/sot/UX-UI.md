# SoT — UX & UI

Dokumen ini adalah acuan tunggal untuk layar, navigasi, tampilan, dan aksesibilitas.

## 1. Prinsip Desain

1. **Mobile-first** — dirancang untuk layar sentuh kecil, lalu mengembang ke tablet/desktop.
2. **Arcade neon** — tema "Neon Crystal Cavern": latar biru gelap, aksen cyan/magenta, panel kaca.
3. **Feedback instan** — setiap aksi pemain (tap, kena batu, combo, rekor) punya respons visual/suara/getar.
4. **Jelas & tidak ramai** — HUD ringkas; informasi penting terbaca sekali lihat.
5. **Aksesibel** — tombol semantik, target sentuh cukup, bisa keyboard, menghormati preferensi gerak.

## 2. Daftar Layar

| Layar / Overlay | ID (`data-screen`) | Isi utama | Aksi |
|---|---|---|---|
| Menu Utama | `menu` | Judul game, ringkasan rekor | Mulai, Cara Bermain, Pengaturan, Kredit |
| Pilih Kesulitan | `difficulty` | 3 kartu: Mudah, Sedang, Sulit (waktu + rekor) | Pilih difficulty, Kembali |
| Cara Bermain | `howto` | Aturan, katalog permata, kombo | Kembali |
| Pengaturan | `settings` | Toggle Musik, toggle Efek Suara | Toggle, Kembali |
| Kredit | `credits` | Tim pengembang, dukungan | Kembali |
| Permainan | `gameplay` | HUD + area permainan | Pause |
| Pause (overlay) | `pause` | Judul "Jeda" | Lanjutkan, Ulangi, Menu Utama |
| Game Over (overlay) | `gameover` | Skor akhir, badge rekor, statistik | Main Lagi, Ganti Kesulitan, Menu Utama |

## 3. Alur Navigasi

```
menu ──> difficulty ──> gameplay ──> gameover ──> gameplay (Main Lagi)
 │           │             │             ├──────> difficulty (Ganti Kesulitan)
 │           │             └──> pause ───┼──────> gameplay (Lanjutkan)
 │           │                    │      └──────> menu (Menu Utama)
 │           └──> menu            └─────────────> menu (Menu Utama)
 ├──> howto ──> menu
 ├──> settings ──> menu
 └──> credits ──> menu
```

- Menu Utama selalu menjadi layar awal saat halaman dibuka.
- Kembali dari layar non-permainan selalu ke Menu Utama.
- Saat bermain, kembali ke menu hanya lewat Pause (atau setelah Game Over).
- Auto-pause saat tab tidak aktif tidak menampilkan layar lain selain overlay Pause.

## 4. Layout & Responsif

- Tinggi viewport memakai `100dvh`; `body` tidak dapat di-scroll; tidak ada scroll horizontal.
- Hormati safe-area: `env(safe-area-inset-top/bottom/left/right)`.
- Semua tap target minimal **44×44px**; jarak antar tombol minimal 12px.
- Tombol menu utama di mobile: lebar penuh, maksimal 320px, tersusun vertikal.
- Ukuran permata: `clamp(88px, 24vmin, 140px)`.
- Area permainan mengisi layar; inset atas area spawn 64px (+ safe-area) untuk HUD.
- Breakpoint:
  - Mobile: `< 768px` (basis)
  - Tablet: `768px–1199px`
  - Desktop: `≥ 1200px`
- Teks memakai `clamp()` agar tetap terbaca di layar kecil; tidak ada teks terpotong.

### HUD Permainan

- Posisi: atas, di dalam safe-area, tinggi ±56px.
- Berisi: **Skor**, **Waktu**, **Kombo** (angka + multiplier + bar), dan tombol **Pause** (≥44×44px).
- Waktu ≤ 5 detik: angka berdenyut dan berubah ke warna bahaya.
- Badge efek aktif (Freeze / x2) tampil di bawah HUD selama efek berjalan.
- HUD tidak menghalangi tap permata (permata tidak di-spawn di area HUD).

## 5. Design Token

Semua nilai warna/font/radius didefinisikan sebagai CSS custom property di `:root`.

### Warna

| Token | Nilai | Penggunaan |
|---|---|---|
| `--bg-deep` | `#050a1f` | Latar terdalam |
| `--bg-mid` | `#0a1440` | Latar gradien |
| `--cyan` | `#00f0ff` | Aksen utama, border, glow |
| `--magenta` | `#ff33cc` | Aksen angka/nilai |
| `--gold` | `#ffd166` | Rekor, Ruby, highlight |
| `--danger` | `#ff4d6d` | Batu, waktu rendah |
| `--success` | `#3ddc97` | Efek positif (Pearl/Freeze) |
| `--text` | `#e8f6ff` | Teks utama |
| `--text-muted` | `#8fa6c9` | Teks sekunder |
| `--glass-bg` | `rgba(8, 18, 48, 0.72)` | Panel kaca |
| `--glass-border` | `rgba(0, 240, 255, 0.25)` | Border panel kaca |

### Tipografi

| Token | Nilai | Penggunaan |
|---|---|---|
| `--font-display` | `"Orbitron", system-ui, sans-serif` | Judul, angka HUD, tombol |
| `--font-body` | `system-ui, "Segoe UI", Roboto, sans-serif` | Paragraf, daftar, penjelasan |

### Bentuk & Jarak

| Token | Nilai |
|---|---|
| `--radius-sm` | `10px` |
| `--radius-md` | `16px` |
| `--radius-lg` | `24px` |
| `--space-1` s/d `--space-6` | `4px, 8px, 12px, 16px, 24px, 32px` |

### Lapisan (z-index)

| Lapisan | z-index |
|---|---|
| Partikel & efek | 50 |
| HUD | 100 |
| Overlay (Pause, Game Over) | 200 |

## 6. Komponen

- **Tombol**: satu class dasar `.btn` + modifier (`.btn--primary`, `.btn--ghost`, `.btn--icon`). Efek hover/tekan, `:focus-visible` ring jelas.
- **Panel kaca**: latar `--glass-bg`, border `--glass-border`, `backdrop-filter: blur()` (dengan fallback warna solid).
- **Kartu difficulty**: nama, waktu awal, max permata, rekor terbaik; seluruh kartu dapat ditekan.
- **Permata**: elemen `<button class="gem gem--<jenis>">` berisi gambar; state: normal, `:focus-visible`, collected (pop + fade), expiring (fade-out).
- **Combo bar**: bar horizontal yang menyusut sesuai sisa jendela kombo; berubah warna di multiplier tinggi.
- **Floating score**: teks `+N` / `-30` muncul di posisi tap, naik dan memudar.
- **Partikel**: maksimal 60 elemen aktif; dibuat saat permata dikumpulkan, dihapus setelah animasi.
- **Overlay**: latar gelap semi-transparan, panel terpusat, tombol ≥44px.

## 7. Motion & Feedback

| Kejadian | Feedback |
|---|---|
| Tap permata | Pop + partikel + floating score + suara collect (pitch naik) |
| Tap batu | Screen shake ±200ms + partikel gelap + getar 60ms + suara rendah |
| Ruby | Kilau emas + getar 30ms (jika didukung) |
| Combo naik tingkat | Flash singkat pada combo bar |
| Waktu ≤ 5 detik | Denyut HUD |
| Rekor baru | Badge "Rekor Baru!" beranimasi |

- Durasi transisi UI: 200–300ms.
- Animasi memakai `transform` dan `opacity` (hindari animasi properti layout).
- `prefers-reduced-motion: reduce`: matikan screen shake, partikel, dan denyut; transisi dipersingkat/dihilangkan.
- Getaran hanya dipanggil jika `navigator.vibrate` tersedia; kegagalan diabaikan.

## 8. Aksesibilitas

- Semua aksi memakai `<button type="button">`; navigasi layar memakai atribut native `hidden`.
- Permata memiliki `aria-label` deskriptif (lihat [`CONTENT.md`](CONTENT.md)).
- Fokus keyboard terlihat jelas; urutan fokus logis; Enter/Space mengaktifkan tombol.
- Informasi penting tidak hanya disampaikan lewat warna (batu punya bentuk/ikon/glow bahaya + label).
- Kontras teks utama terhadap latar memenuhi WCAG AA.
- Pengaturan suara tersedia dan tersimpan.
- `prefers-reduced-motion` dihormati.
