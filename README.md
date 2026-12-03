# Kantor 3D — Three.js

Proyek Node.js dari nol: **kantor 3D penuh furnitur dengan karakter agen**, dibangun
dengan Three.js lewat React Three Fiber. Semua geometri dibuat prosedural di kode
(meja, komputer, kursi, karakter, props) dan semua tekstur digambar di canvas —
**tidak ada unduhan model/HDR/tekstur eksternal**, jadi scene berjalan penuh offline
setelah dependensi terpasang.

## Isi scene

- Ruangan kantor: lantai papan kayu (tekstur canvas), dinding, jendela kaca besar
  dengan pemandangan kota di luar, balok langit-langit + 6 lampu gantung, karpet.
- Pencahayaan: hemisphere + ambient + directional bercahaya bayangan (shadow map
  1024), 2 point light hangat, ContactShadows. Tanpa file HDR eksternal.
- **6 stasiun kerja**: meja, 2 monitor menyala per meja (layar kode & dasbor digambar
  di canvas), keyboard, mouse, tower PC dengan LED, unit laci, kertas, cangkir.
- **Kursi ergonomis**: dudukan, sandaran tinggi, sandaran kepala (sebagian), sandaran
  lengan, tiang hidrolik, dasar bintang 5 beroda.
- **7 karakter agen** dari primitif (kepala + rambut + mata, kemeja berwarna khas):
  - 4 agen **duduk** di meja dengan animasi mengetik (tangan bergerak bergantian,
    kepala menoleh pelan): Rizky (Developer), Sari (Desainer UI), Budi (Analis Data),
    Dewi (Manajer Proyek).
  - 3 agen **berjalan** mengelilingi kantor di jalur loop dengan ayunan kaki/tangan:
    Andi (membawa map dokumen), Rina (membawa kardus), Joko (patroli IT).
- Props: area rapat (meja bundar + laptop + 4 bangku), sofa santai + meja kopi,
  2 lemari arsip, printer aktif, papan tulis sprint, poster, jam dinding, 5 tanaman.

## Interaksi nyata

- **OrbitControls**: seret = putar, scroll/cubit = zoom, seret kanan = geser (pan),
  dengan damping dan batas jarak/sudut.
- **Hover** agen atau meja → objek tersorot (cincin di lantai + kursor pointer).
- **Klik** agen atau stasiun kerja → panel info (nama, jabatan, status) dalam
  Bahasa Indonesia/Sunda di kiri bawah.
- Tombol **Jeda / Jalankan Animasi** untuk menghentikan semua gerakan agen.
- Tombol preset kamera: **Tampak Umum**, **Meja Kerja**, **Ruang Rapat**
  (kamera bergerak halus ke sudut pandang tersebut).
- HUD legenda kontrol di kanan bawah.

## Tumpukan teknologi

- Node.js (v24) + Vite 7 + React 19
- three 0.180, @react-three/fiber 9, @react-three/drei 10 (OrbitControls, ContactShadows)
- Tanpa backend; state interaksi murni di React.

## Struktur folder

```
kantor-3d-threejs/
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.jsx               # entry React
    ├── App.jsx                # Canvas, OrbitControls, preset kamera, UI overlay
    ├── data.js                # data agen & stasiun kerja
    ├── textures.js            # tekstur canvas: kayu, layar monitor, papan tulis, poster
    └── components/
        ├── OfficeScene.jsx    # ruangan, dinding/jendela, cahaya, props, susunan scene
        ├── Furniture.jsx      # stasiun kerja, kursi ergonomis, sofa, printer, dll.
        └── Agents.jsx         # karakter agen duduk (ngetik) & berjalan (jalur loop)
```

## Cara menjalankan

```bash
cd ~/workspace/kantor-3d-threejs
npm install        # atau: bun install
npm run dev        # atau: bun run dev
```

Lalu buka **http://localhost:5173** di browser.

Build produksi:

```bash
npm run build      # hasil di dist/
```

## Menjalankan ulang dev server (setelah VM/server berhenti)

Proses background di VM ini bisa berhenti setelah beberapa waktu atau saat VM
diganti. File proyek tetap tersimpan, jadi cukup jalankan ulang:

```bash
cd ~/workspace/kantor-3d-threejs && nohup bun run dev > dev-server.log 2>&1 &
```

Kemudian cek: `curl -s -o /dev/null -w "%{http_code}" http://localhost:5173`
(hasil yang benar: `200`). Log server ada di `dev-server.log`.

## Deploy ke Cloudflare Pages (via GitHub)

1. Push repo ini ke GitHub.
2. Di dashboard Cloudflare → Workers & Pages → Create → Pages → Connect to Git.
3. Pilih repo ini, lalu isi:
   - **Framework preset:** Vite
   - **Build command:** `bun run build` (atau `npm run build`)
   - **Build output directory:** `dist`
4. Deploy — situs langsung online di `https://<nama-proyek>.pages.dev`.

## Catatan performa

- `dpr` dibatasi maksimum 1.75 dan shadow map 1024 agar ringan di mesin tanpa GPU.
- Bundle JS produksi ~1,16 MB (gzip ~322 KB) — peringatan ukuran chunk dari Vite
  wajar untuk aplikasi Three.js dan tidak memengaruhi fungsi.

## Website (Cloudflare Pages)

Proyek ini di-deploy otomatis ke Cloudflare Pages dari branch `main`:

- Website: https://kantor-3d-threejs.pages.dev
- Build command: `npm run build`
- Output: `dist`
