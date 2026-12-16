# SoT — Teknis (Arsitektur & Konvensi)

Dokumen ini adalah acuan tunggal untuk batasan teknis, struktur kode, dan konvensi pengembangan.

## 1. Batasan Proyek

- **Vanilla HTML, CSS, JavaScript** — tanpa framework, tanpa library runtime, tanpa build step.
- Harus dapat dijalankan sebagai situs statis (deploy Vercel) dan tetap berfungsi saat dibuka langsung dari `file://`.
- Karena itu: **tidak memakai ES module** (`type="module"` diblokir di `file://`); gunakan classic script.
- Target browser: versi modern Chrome, Safari (iOS), Firefox, Edge. Tidak perlu dukungan IE.
- Tidak ada backend; semua data tersimpan di perangkat lewat `localStorage`.

## 2. Struktur File

```
index.html
src/
  assets/
    images/
      background.jpg
      gems/<file>.png
    sounds/<file>.mp3|wav
  scripts/
    scripts.js
  styles/
    styles.css
docs/
  PLAN-V2.md
  sot/
    README.md
    GAME-RULES.md
    CONTENT.md
    UX-UI.md
    TECH.md
README.md
```

- Selama V2, JavaScript tetap satu file `src/scripts/scripts.js` dan CSS satu file `src/styles/styles.css`, diorganisir per seksi dengan komentar header.
- Folder `src/assets/images/gems/unused/` dihapus setelah semua aset special dipindahkan.

## 3. Arsitektur JavaScript

### 3.1 Struktur Dasar

- Satu IIFE di dalam `DOMContentLoaded`.
- Urutan seksi di dalam file:
  1. `CONFIG` — seluruh konstanta aturan (waktu, bobot, poin, durasi, ukuran, storage key)
  2. `STATE` — state permainan tunggal
  3. `STORAGE` — baca/tulis rekor & pengaturan
  4. `AUDIO` — kontrol musik & SFX
  5. `UI` — referensi elemen & navigasi layar
  6. `SPAWNER` — pemilihan & penempatan permata
  7. `LOOP` — game loop dan update
  8. `FEEDBACK` — partikel, floating score, shake, getar
  9. `INPUT` — listener tombol & permata
  10. `INIT` — inisialisasi

### 3.2 Konstanta (`CONFIG`)

- Semua angka aturan dari SoT **wajib** didefinisikan di `CONFIG` (satu sumber angka).
- Dilarang menulis angka aturan langsung di fungsi (magic number).
- `CONFIG` mengelompokkan: `difficulty`, `scoring`, `combo`, `special`, `spawn`, `timing`, `storage`.

### 3.3 State Machine

- **Fase permainan (`phase`)**: `idle` | `playing` | `paused` | `gameover`.
- **Layar (`screen`)**: `menu` | `difficulty` | `howto` | `settings` | `credits` | `gameplay`.
- Perpindahan layar hanya melalui satu fungsi `showScreen(name)` yang mengatur atribut `hidden` pada `<section data-screen>`.
- Overlay Pause dan Game Over adalah lapisan terpisah yang tampil di atas layar `gameplay` sesuai `phase`.
- Saat fase `gameover` atau keluar ke menu, seluruh permata dihapus dan listener permata dibersihkan.

### 3.4 Game Loop

- Satu loop `requestAnimationFrame` menggerakkan seluruh simulasi.
- Delta waktu dihitung dari `performance.now()` dan **di-clamp maksimal 100ms** untuk mencegah lonjakan saat tab kembali aktif.
- **Semua timer gameplay disimpan sebagai sisa durasi** (detik) dan hanya dikurangi saat `phase === playing`:
  - sisa waktu sesi
  - interval spawn berikutnya
  - sisa umur tiap permata
  - sisa jendela kombo
  - sisa durasi freeze & double
  - sisa durasi efek visual (partikel, floating score, shake)
- Dilarang memakai `setTimeout`/`setInterval` untuk timer gameplay (spawn, umur permata, kombo, efek, waktu habis).
- Pause/auto-pause cukup berhenti mengurangi delta; tidak perlu menggeser timestamp.
- Saat `document.hidden` dan fase `playing` → otomatis `paused`.

### 3.5 Bentuk Data Permata

```js
{
  id: number,
  type: string,        // "amber" | ... | "stone" | "ruby" | ...
  el: HTMLButtonElement,
  remaining: number,   // sisa umur (detik)
  collected: boolean,
}
```

- Posisi hanya disimpan di style elemen (`left`/`top` atau `transform`), bukan diduplikasi di array posisi terpisah.
- Referensi permata disimpan di array `gems`; penghapusan berdasarkan referensi objek, bukan perbandingan koordinat.

## 4. Penyimpanan (`localStorage`)

| Key | Isi (JSON) | Default |
|---|---|---|
| `gemgame.highscores.v1` | `{"easy":0,"medium":0,"hard":0}` | Semua 0 |
| `gemgame.settings.v1` | `{"music":true,"sfx":true}` | Keduanya `true` |

Aturan:

- Semua akses `localStorage` dibungkus `try/catch`.
- Data divalidasi saat dibaca (tipe angka/boolean); nilai tidak valid diganti default.
- Jika `localStorage` tidak tersedia/diblokir, gunakan penyimpanan memori dengan bentuk data sama.
- Key berversi (`.v1`); perubahan skema wajib menaikkan versi key.

## 5. Aturan Aset & HTML

- Path aset selalu relatif terhadap `index.html`: `src/assets/...` (jangan `../src/...`).
- Setiap layar adalah `<section data-screen="...">` dengan atribut native `hidden`.
- Gunakan `hidden` untuk menyembunyikan elemen; CSS menyediakan `[hidden] { display: none !important; }`.
- Tombol selalu `<button type="button">`; gambar permata berada di dalam `<button class="gem">`.
- Elemen `<audio>` tetap di `index.html` dengan `preload="auto"`; musik latar memakai `loop`.
- Inline style hanya untuk nilai dinamis (posisi permata, partikel, floating score, shake); bukan untuk styling statis.
- `alt` gambar permata deskriptif; gambar dekoratif memakai `alt=""`.

## 6. Aturan CSS

- Semua token warna/font/radius/spacing di `:root`.
- Satu class tombol dasar `.btn` + modifier; dilarang menduplikasi blok style tombol.
- Penamaan komponen memakai pola BEM ringan: `.gem`, `.gem--ruby`, `.combo-bar`, `.hud__score`.
- Mobile-first: style dasar untuk mobile, `@media (min-width: ...)` untuk layar lebih besar.
- Animasi memakai `transform`/`opacity`.
- Sertakan blok `@media (prefers-reduced-motion: reduce)`.
- Gunakan `touch-action: manipulation`, `-webkit-tap-highlight-color: transparent`, dan `user-select: none` pada area permainan.

## 7. Konvensi Kode

- Identifier (variabel/fungsi) berbahasa Inggris, `camelCase`; konstanta `CONFIG` memakai `UPPER_SNAKE_CASE` untuk kunci tingkat atas.
- Teks yang tampil ke pengguna berbahasa Indonesia (lihat `CONTENT.md`).
- Fungsi kecil dengan satu tanggung jawab; hindari variabel global di luar IIFE.
- Tidak ada `console.log` di kode produksi.
- Komentar hanya untuk hal yang tidak jelas dari kode (misal alasan teknis), bukan parafrase kode.

## 8. Performa

- Jumlah permata di DOM ≤ `maxGems` (maks. 7) + permata yang sedang memudar (maks. sebentar).
- Partikel aktif ≤ 60; elemen dihapus setelah animasi selesai.
- Hindari pembacaan layout berulang di dalam loop (ukur ukuran area saat start/resize, simpan di state).
- Loop berhenti atau tidak melakukan update simulasi saat tidak ada fase `playing`.

## 9. Deployment & Pengujian Manual

- Deploy statis ke Vercel; tidak ada environment variable atau server.
- Checklist uji minimum sebelum rilis:
  - Semua layar & navigasi berfungsi.
  - Setiap difficulty: waktu, max permata, umur, spawn sesuai tabel.
  - Combo naik/reset sesuai aturan; contoh perhitungan di `GAME-RULES.md` cocok.
  - Semua special gem & batu bekerja; efek stacking sesuai batas.
  - Pause manual & auto-pause; restart berulang tidak menumpuk timer.
  - Rekor & pengaturan bertahan setelah refresh; aman saat storage diblokir.
  - Lebar 360px, 390px, tablet, desktop: tanpa scroll horizontal, tap target cukup.
  - `prefers-reduced-motion` berfungsi.
  - Tidak ada error di console.
