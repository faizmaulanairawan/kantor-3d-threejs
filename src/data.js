// Data agen & stasiun kerja — dipakai scene 3D dan panel info UI
// 6 agen di meja adalah agen AI SUNGGUHAN: bisa diberi tugas lewat panel info,
// hasilnya muncul di daftar Hasil Pekerjaan. Agen berjalan & berdiri adalah staf pendukung.

export const WORKSTATIONS = [
  {
    id: 'meja-1', kind: 'meja', hasAgent: true, chairColor: '#43434a',
    agentKey: 'data',
    name: 'Asep', role: 'Data & Buku Induk',
    skill: 'Mengelola data induk dan buku induk pegawai',
    skills: ['Buku Induk', 'Verifikasi Data', 'Rekap Pegawai'],
    tools: ['SIMPEG', 'Excel', 'Arsip Digital'],
    status: 'Siaga — menunggu tugas pengelolaan data dari Anda',
    shirt: '#b83280', pants: '#3b2f4a', skin: '#d99e73', hairColor: '#241611',
    position: [-3.6, 0, -4.6],
  },
  {
    id: 'meja-2', kind: 'meja', hasAgent: true, chairColor: '#43434a',
    agentKey: 'kp',
    name: 'Asep', role: 'Kenaikan Pangkat',
    skill: 'Menghitung dan memproses kenaikan pangkat PNS dan TNI',
    skills: ['Perhitungan KP', 'Periode April & Oktober', 'Syarat KP'],
    tools: ['SIMPEG', 'MyASN', 'Kalkulator Masa Kerja'],
    status: 'Siaga — menunggu tugas kenaikan pangkat dari Anda',
    shirt: '#2b6cb0', pants: '#2d3748', skin: '#c68863', hairColor: '#1a1512', glasses: true,
    position: [0.6, 0, -4.6],
  },
  {
    id: 'meja-3', kind: 'meja', hasAgent: true, chairColor: '#43434a',
    agentKey: 'kgb',
    name: 'Asep', role: 'Kenaikan Gaji Berkala',
    skill: 'Menghitung dan memproses KGB pegawai',
    skills: ['Perhitungan KGB', 'Masa Kerja Golongan', 'SK KGB'],
    tools: ['SIMPEG', 'Aplikasi Gaji', 'Excel'],
    status: 'Siaga — menunggu tugas KGB dari Anda',
    shirt: '#6b46c1', pants: '#2d3748', skin: '#c68863', hairColor: '#1a1512',
    position: [4.8, 0, -4.6],
  },
  {
    id: 'meja-4', kind: 'meja', hasAgent: true, chairColor: '#43434a',
    agentKey: 'cuti',
    name: 'Asep', role: 'Cuti & Izin',
    skill: 'Mengelola pengajuan dan sisa cuti pegawai',
    skills: ['Cuti Tahunan', 'Cuti Sakit', 'Cuti Besar'],
    tools: ['SIMPEG', 'Kalender Kerja', 'Formulir Cuti'],
    status: 'Siaga — menunggu pengajuan cuti dari Anda',
    shirt: '#2c7a7b', pants: '#1f2a33', skin: '#a96f43', hairColor: '#100d0b',
    position: [-3.6, 0, -0.9],
  },
  {
    id: 'meja-5', kind: 'meja', hasAgent: true, chairColor: '#43434a',
    agentKey: 'penghargaan',
    name: 'Asep', role: 'Penghargaan',
    skill: 'Mengusulkan tanda jasa dan penghargaan pegawai',
    skills: ['Satyalancana', 'Masa Bakti', 'Usulan Tanda Jasa'],
    tools: ['SIMPEG', 'Arsip', 'Dokumen Usulan'],
    status: 'Siaga — menunggu tugas penghargaan dari Anda',
    shirt: '#c05621', pants: '#33302b', skin: '#e0aa7e', hairColor: '#2d1a10', glasses: true,
    position: [0.6, 0, -0.9],
  },
  {
    id: 'meja-6', kind: 'meja', hasAgent: true, chairColor: '#43434a',
    agentKey: 'surat',
    name: 'Asep', role: 'Surat & Arsip',
    skill: 'Menyusun surat dinas dan mengelola arsip',
    skills: ['Surat Dinas', 'Disposisi', 'Tata Naskah'],
    tools: ['E-Office', 'Arsip Digital', 'Word'],
    status: 'Siaga — menunggu tugas persuratan dari Anda',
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
