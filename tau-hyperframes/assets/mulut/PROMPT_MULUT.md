# Variasi mulut Tau: panduan + prompt

Tujuan: setiap pose bicara punya **3 bentuk mulut** tambahan. Mulut tertutup = gambar asli.
Nanti saya ambil **bagian mulutnya saja** lalu tempel rapi ke gambar asli. Jadi kalau rambut, tangan
atau warna sedikit bergeser, tidak masalah, asal wajah dan posisi kepala sama.

## 8 gambar referensi (folder `referensi/`)

| No | File | Kenapa dipilih |
|---|---|---|
| 1 | `01_netral.png` | penjelasan umum, jeda |
| 2 | `02_senyum.png` | menyapa, menutup |
| 3 | `03_penasaran.png` | bertanya ke penonton |
| 4 | `04_berpikir.png` | "kalau...?", menimbang |
| 5 | `05_menemukan-ide.png` | poin kunci, tips |
| 6 | `06_oh-begitu.png` | menjelaskan "jadi begini..." |
| 7 | `07_menganalisis.png` | detail teknis |
| 8 | `08_ragu.png` | peringatan, hal yang perlu diwaspadai |

Pose `khawatir` tidak ikut karena tangannya menutup mulut. Untuk kalimat peringatan saya pakai `ragu`.

## Cara membuat (per pose = 3 gambar)

1. Unggah satu gambar referensi ke generator (mode **edit gambar / image-to-image**).
2. Tempel **prompt dasar** di bawah, ganti `[BENTUK MULUT]` dengan salah satu dari 3 bentuk dan
   `[EKSPRESI]` dengan baris pose tersebut.
3. Ulangi untuk 3 bentuk mulut, lalu pose berikutnya. Total 8 × 3 = **24 gambar**.
4. Nama file: `<pose>_a.png`, `<pose>_e.png`, `<pose>_o.png` (contoh `netral_a.png`).
   Kalau sulit diberi nama, cukup kirim berurutan, nanti saya kenali.

Tips: kalau hasilnya mengubah wajah terlalu banyak, ulangi saja (generate ulang). Yang penting:
**mata, alis, hidung, bentuk kepala, dan posisi kepala sama persis.**

## Prompt dasar (bahasa Inggris, lebih dipahami generator)

```
Edit this image. Keep EVERYTHING exactly the same: same boy character, same 3D Pixar-like render style,
same face, eyes, eyebrows, nose, hair, skin tone, clothes, pose, hands, camera angle, framing, size,
position and lighting, plain white background. Change ONLY the mouth.

New mouth: [BENTUK MULUT]
Keep the facial expression: [EKSPRESI]

The mouth must match the original render style (soft 3D shading, natural lips, same skin color),
centered in the same place as the original mouth, mid-speech, natural for a kid talking.
No text, no extra objects, no changes outside the mouth area.
```

### `[BENTUK MULUT]`: pakai satu per gambar

- **a** (buka sedang, bunyi "a"):
  `mouth open medium as if saying "ah", upper teeth slightly visible, tongue visible at the bottom`
- **e** (buka sedikit lebar, bunyi "e / i"):
  `mouth slightly open and stretched wider as if saying "eh", upper and lower teeth visible, small gap between them`
- **o** (bulat kecil, bunyi "o / u"):
  `lips rounded into a small "o" shape as if saying "oh", small dark opening, no teeth visible`

### `[EKSPRESI]`: sesuai pose

| Pose | Isi `[EKSPRESI]` |
|---|---|
| netral | `calm, friendly, relaxed eyes looking at the viewer` |
| senyum | `warm and happy, cheeks slightly raised, smiling while talking` |
| penasaran | `curious, eyes looking up to the side, hand on chin` |
| berpikir | `thinking, one eyebrow raised, hand on chin, serious` |
| menemukan-ide | `excited "aha!" moment, bright eyes, finger pointing up` |
| oh-begitu | `explaining, eyebrows raised, open palms` |
| menganalisis | `focused, one eye closed looking through the magnifying glass, slight smile` |
| ragu | `slightly worried and unsure, eyebrows tilted, arms crossed` |

## Contoh prompt lengkap (netral, bentuk "a")

```
Edit this image. Keep EVERYTHING exactly the same: same boy character, same 3D Pixar-like render style,
same face, eyes, eyebrows, nose, hair, skin tone, clothes, pose, hands, camera angle, framing, size,
position and lighting, plain white background. Change ONLY the mouth.

New mouth: mouth open medium as if saying "ah", upper teeth slightly visible, tongue visible at the bottom
Keep the facial expression: calm, friendly, relaxed eyes looking at the viewer

The mouth must match the original render style (soft 3D shading, natural lips, same skin color),
centered in the same place as the original mouth, mid-speech, natural for a kid talking.
No text, no extra objects, no changes outside the mouth area.
```

## Alternatif: satu gambar berisi 3 mulut (kalau generatormu lebih cocok begini)

```
Create a character expression sheet from this image: 3 identical copies of this exact boy side by side
on a plain white background, same pose, same size, same lighting, same 3D Pixar-like style.
Only the mouth differs:
left = mouth open medium saying "ah" (teeth and tongue slightly visible),
middle = mouth slightly open and wide saying "eh" (teeth visible),
right = lips rounded in a small "o" saying "oh".
Facial expression for all three: [EKSPRESI]. No text, no labels.
```
Cara ini lebih cepat (8 gambar saja), tapi biasanya wajah antar-kolom sedikit berbeda.
Cara per gambar lebih aman.
