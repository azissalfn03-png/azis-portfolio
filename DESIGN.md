# DESIGN.md, Portofolio Alfan Aziss

Dibuat karena redesain 2026-12-08. Identitas diambil dari materi yang sudah ada di situs: palet hijau, Bricolage Grotesque, foto potret formal, brand Jizss Cpny / Ziss Dev / Ziss Store.

## Identitas

Pengembang muda dari Ponorogo yang membangun produk digital sendiri: Ziss Dev (jasa website & aplikasi) dan Ziss Store (aplikasi premium). Personanya santai, langsung, serba bisa (kode + bisnis), bukan perusahaan besar.

Arah visual: **editorial lapangan kerja** (studio kecil yang rapi), bukan SaaS gelap bergaya tech. Kertas hijau pucat, tipografi tampilan kuat, detail teknis hanya di tempat yang memang butuh info teknis (jam WIB, koordinat). Hijau gelap dipakai blok penutup/pengalaman, bukan seluruh halaman.

## Dial

**ENERGY 2 / RHYTHM 3 / MOTION 1**

- ENERGY 2: hero tegas dengan tipografi besar, tapi tidak "shouting" (tanpa glow, tanpa badge).
- RHYTHM 3: tiap section punya komposisi berbeda (hero 12 kolom, daftar proyek, profil dua kolom, pengalaman bergaris waktu, kontak terbelah).
- MOTION 1: interaksi nyata saja (hover, buka/tutup, fokus). Tanpa marquee tanpa henti, tanpa orbit, tanpa scramble teks, tanpa cursor kustom.

## Palet

- Canvas kertas: `#F3F1E8` (terang), `#0F1F16` (gelap).
- Tinta: `#14261A` (terang), `#EAF3E7` (gelap).
- Hijau tua (blok penutup / pengalaman): `#0F1F16`.
- **Aksen satu-satunya: terakota `#A83E1A`** (terang, rasio 5.51:1) dengan `#E8804F` untuk kontras di mode gelap (rasio 6.22:1).
- Hijau `#3B8F7B` hanya untuk garis halus/sekunder.

Alasan: terakota adalah warna tanah tidak jauh dari foto potret, memberi kontras hangat terhadap hijau, dan tidak dipakai SaaS/portofolio AI mana pun. Hijau tetap sebagai identitas, aksen dijadikan terakota supaya tidak "accent everywhere".

## Tipografi

- Tampilan: **Zodiak / setara serif kontras tinggi**? Tidak. Pakai **Bricolage Grotesque** tetap untuk tampilan (sudah khas, tidak default AI), ukuran besar, tracking ketat.
- Teks: **Plus Jakarta Sans** (sudah terbaca baik, wajah Indonesia-modern).
- Label kecil: **kapital biasa, bukan mono**, tanpa letter-spacing lebar. Mono (JetBrains Mono) hanya untuk angka/heks/kode nyata.

## Tata letak

- Kontainer `max-w-[1180px]`, padding 6 (24px).
- Garis 1px `#14261A/12` sebagai pemisah section, bergaya cetak (daftar tabel).
- Radius kecil: kartu tabel tanpa radius, tombol `6px`, modal `10px`. Hindari semua-pill dan semua-bento.
- Whitespace besar antar section (py 24-32), bukan padding seragam.

## Motif identitas

**Daftar bergaris** (hairline list + nomor indeks `01 / 02 / 03` + label kanan rata) sebagai bahasa utama situs: daftar proyek, lini layanan, pengalaman, pendidikan. Muncul konsisten, menggantikan kartu-kartu soft3d.

## Larangan dalam proyek ini

- Tanpa em dash di teks.
- Tanpa Lucide di tombol CTA (teks cukup). Ikon hanya untuk kontrol dengan label visual wajib (menu, tutup) dengan aria-label.
- Tanpa badge/kapsul di atas judul.
- Tanpa glow, orbit, aura radial, cursor kustom, scramble teks, marquee.
- Tanpa badge angka klaim selain yang berasal dari data nyata.
