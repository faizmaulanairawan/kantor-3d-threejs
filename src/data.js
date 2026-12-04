// Data agen & stasiun kerja — dipakai scene 3D dan panel info UI
// 6 agen di meja adalah agen AI SUNGGUHAN: bisa diberi tugas lewat panel info,
// hasilnya muncul di daftar Hasil Pekerjaan. Agen berjalan & berdiri adalah staf pendukung.

export const WORKSTATIONS = [
  {
    id: 'meja-1', kind: 'meja', hasAgent: true, chairColor: '#43434a',
    agentKey: 'penulis',
    name: 'Sinta Maharani', role: 'Penulis',
    skill: 'Menulis surat, caption, artikel, deskripsi produk, dan teks promosi.',
    skills: ['Surat & Dokumen', 'Caption Promosi', 'Artikel & Blog'],
    tools: ['Penulis AI', 'Pemeriksa Ejaan'],
    status: 'Siaga — menunggu tugas menulis dari Anda',
    shirt: '#b83280', pants: '#3b2f4a', skin: '#d99e73', hairColor: '#241611',
    position: [-3.6, 0, -4.6],
  },
  {
    id: 'meja-2', kind: 'meja', hasAgent: true, chairColor: '#43434a',
    agentKey: 'riset',
    name: 'Bimo Prasetyo', role: 'Peneliti',
    skill: 'Menyusun riset dan ringkasan topik secara terstruktur.',
    skills: ['Riset Topik', 'Ringkasan', 'Perbandingan'],
    tools: ['Mesin Pencari', 'Perangkum'],
    status: 'Siaga — menunggu topik riset dari Anda',
    shirt: '#2b6cb0', pants: '#2d3748', skin: '#c68863', hairColor: '#1a1512', glasses: true,
    position: [0.6, 0, -4.6],
  },
  {
    id: 'meja-3', kind: 'meja', hasAgent: true, chairColor: '#43434a',
    agentKey: 'perencana',
    name: 'Raka Aditya', role: 'Perencana',
    skill: 'Menyusun rencana kerja, langkah-langkah, jadwal, dan prioritas.',
    skills: ['Rencana Kerja', 'Penjadwalan', 'Prioritas'],
    tools: ['Papan Tugas', 'Kalender'],
    status: 'Siaga — menunggu rencana yang akan disusun',
    shirt: '#6b46c1', pants: '#2d3748', skin: '#c68863', hairColor: '#1a1512',
    position: [4.8, 0, -4.6],
  },
  {
    id: 'meja-4', kind: 'meja', hasAgent: true, chairColor: '#43434a',
    agentKey: 'analis',
    name: 'Dewi Anggraini', role: 'Analis',
    skill: 'Menganalisis masalah/data, pro-kontra, risiko, dan rekomendasi.',
    skills: ['Analisis Data', 'Pro & Kontra', 'Rekomendasi'],
    tools: ['Lembar Data', 'Kalkulator'],
    status: 'Siaga — menunggu bahan analisis dari Anda',
    shirt: '#2c7a7b', pants: '#1f2a33', skin: '#a96f43', hairColor: '#100d0b',
    position: [-3.6, 0, -0.9],
  },
  {
    id: 'meja-5', kind: 'meja', hasAgent: true, chairColor: '#43434a',
    agentKey: 'devweb',
    name: 'Galih Nugraha', role: 'Pengembang Web',
    skill: 'Menulis kode HTML, CSS, JavaScript, dan React yang lengkap.',
    skills: ['HTML & CSS', 'JavaScript', 'React'],
    tools: ['Editor Kode', 'Pratinjau Web'],
    status: 'Siaga — menunggu tugas coding web dari Anda',
    shirt: '#c05621', pants: '#33302b', skin: '#e0aa7e', hairColor: '#2d1a10', glasses: true,
    position: [0.6, 0, -0.9],
  },
  {
    id: 'meja-6', kind: 'meja', hasAgent: true, chairColor: '#43434a',
    agentKey: 'devandroid',
    name: 'Nadia Safitri', role: 'Pengembang Android',
    skill: 'Menulis kode aplikasi Android dengan Kotlin dan XML.',
    skills: ['Kotlin', 'XML Layout', 'Android'],
    tools: ['Editor Kode', 'Emulator'],
    status: 'Siaga — menunggu tugas coding Android dari Anda',
    shirt: '#285e61', pants: '#22303a', skin: '#e0aa7e', hairColor: '#17120e',
    position: [4.8, 0, -0.9],
  },
]

export const WALKERS = [
  {
    id: 'andi', kind: 'agen', name: 'Andi Kurnia', role: 'Office Support',
    status: 'Sedang berkeliling mengantar map dokumen',
    shirt: '#d69e2e', pants: '#4a3b28', skin: '#b57a4e', hairColor: '#17120e',
    carry: 'folder', speed: 1.1, offset: 0,
    path: [[-5.3, 2.6], [6.4, 2.6], [6.4, 5.15], [-5.3, 5.15]],
  },
  {
    id: 'rina', kind: 'agen', name: 'Rina Marlina', role: 'Administrasi / HR',
    status: 'Sedang membawa kardus perlengkapan kantor berkeliling ruangan',
    shirt: '#8a5a44', pants: '#2a2438', skin: '#d99e73', hairColor: '#1d130c', glasses: true,
    carry: 'box', speed: 0.95, offset: 16,
    path: [[-5.2, 2.45], [-5.2, -7.0], [10.3, -7.0], [10.3, 0.9], [6.9, 0.9], [6.9, 2.45]],
  },
  {
    id: 'joko', kind: 'agen', name: 'Joko Susilo', role: 'Teknisi IT',
    status: 'Sedang patroli memeriksa komputer yang bermasalah',
    shirt: '#4a6741', pants: '#22303a', skin: '#9c6b40', hairColor: '#0f0d0c',
    carry: 'none', speed: 1.25, offset: 7,
    path: [[-5.3, -7.05], [10.15, -7.05], [10.15, 6.6], [-5.3, 6.6]],
  },
]

/** Orang-orang yang berdiri diam: presentasi, mengobrol, minum kopi */
export const STANDERS = [
  {
    id: 'presenter', kind: 'agen', name: 'Tania Putri', role: 'Koordinator Sprint',
    status: 'Sedang presentasi di ruang rapat — menjelaskan papan sprint minggu ini di layar',
    shirt: '#a03d63', pants: '#2e2a33', skin: '#d99e73', hairColor: '#171009',
    armMode: 'point', position: [-10.6, 0, 5.6], rotationY: Math.PI / 2,
  },
  {
    id: 'obrol-1', kind: 'agen', name: 'Fajar Ramadhan', role: 'Desainer Grafis',
    status: 'Sedang mengobrol santai soal desain logo klien',
    shirt: '#33658a', pants: '#2d3748', skin: '#b57a4e', hairColor: '#120e0a',
    armMode: 'chat', position: [-2.6, 0, 6.2], rotationY: 0.95,
  },
  {
    id: 'obrol-2', kind: 'agen', name: 'Laras Ayu', role: 'Marketing',
    status: 'Sedang mengobrol santai soal rencana promosi bulan ini',
    shirt: '#588157', pants: '#33302b', skin: '#e0aa7e', hairColor: '#241611', glasses: true,
    armMode: 'chat', position: [-1.9, 0, 6.95], rotationY: -2.2,
  },
  {
    id: 'kopi', kind: 'agen', name: 'Bagas Wicaksono', role: 'Quality Assurance',
    status: 'Sedang istirahat minum kopi di sudut kopi',
    shirt: '#7f5539', pants: '#22303a', skin: '#c68863', hairColor: '#17120e',
    armMode: 'cup', position: [7.3, 0, 6.6], rotationY: 0,
  },
  {
    id: 'gym', kind: 'agen', name: 'Sari Lestari', role: 'Staf HR',
    status: 'Sedang stretching di pojok gym — jeda sehat dari layar',
    shirt: '#7a5c8f', pants: '#33333a', skin: '#c98d64', hairColor: '#241a14',
    armMode: 'stretch', position: [8.3, 0, 2.9], rotationY: 0.6,
  },
]

export const ALL_PEOPLE = [
  ...WORKSTATIONS.filter((w) => w.hasAgent),
  ...WALKERS,
  ...STANDERS,
]
