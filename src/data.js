// Data agen & stasiun kerja — dipakai scene 3D dan panel info UI
// 6 agen di meja téh agen AI ENYAAN: bisa dibéré tugas lewat panel info,
// hasilna nembong dina daptar Hasil pekerjaan. Agen leumpang mah staf pendukung.

export const WORKSTATIONS = [
  {
    id: 'meja-1', kind: 'meja', hasAgent: true, chairColor: '#5b3a5e',
    agentKey: 'penulis',
    name: 'Sinta Maharani', role: 'Penulis',
    skill: 'Nulis surat, caption, artikel, déskripsi produk, jeung teks promosi.',
    status: 'Sayaga — ngantosan tugas tulisan ti anjeun',
    shirt: '#b83280', pants: '#3b2f4a', skin: '#d99e73', hairColor: '#241611',
    position: [-5.6, 0, -4],
  },
  {
    id: 'meja-2', kind: 'meja', hasAgent: true, chairColor: '#34506b',
    agentKey: 'riset',
    name: 'Bimo Prasetyo', role: 'Peneliti',
    skill: 'Nyusun riset jeung ringkesan topik anu terstruktur.',
    status: 'Sayaga — ngantosan topik riset ti anjeun',
    shirt: '#2b6cb0', pants: '#2d3748', skin: '#c68863', hairColor: '#1a1512', glasses: true,
    position: [0, 0, -4],
  },
  {
    id: 'meja-3', kind: 'meja', hasAgent: true, chairColor: '#34506b',
    agentKey: 'perencana',
    name: 'Raka Aditya', role: 'Perencana',
    skill: 'Nyusun rencana gawé, léngkah-léngkah, jadwal, jeung prioritas.',
    status: 'Sayaga — ngantosan rencana anu rék disusun',
    shirt: '#6b46c1', pants: '#2d3748', skin: '#c68863', hairColor: '#1a1512',
    position: [5.6, 0, -4],
  },
  {
    id: 'meja-4', kind: 'meja', hasAgent: true, chairColor: '#2f4f4f',
    agentKey: 'analis',
    name: 'Dewi Anggraini', role: 'Analis',
    skill: 'Nganalisis masalah/data, pro-kontra, résiko, jeung rékoméndasi.',
    status: 'Sayaga — ngantosan bahan analisis ti anjeun',
    shirt: '#2c7a7b', pants: '#1f2a33', skin: '#a96f43', hairColor: '#100d0b',
    position: [-5.6, 0, -0.5],
  },
  {
    id: 'meja-5', kind: 'meja', hasAgent: true, chairColor: '#6b3a2a',
    agentKey: 'devweb',
    name: 'Galih Nugraha', role: 'Pengembang Web',
    skill: 'Ngoding HTML, CSS, JavaScript, jeung React anu lengkep.',
    status: 'Sayaga — ngantosan tugas ngoding web ti anjeun',
    shirt: '#c05621', pants: '#33302b', skin: '#e0aa7e', hairColor: '#2d1a10', glasses: true,
    position: [0, 0, -0.5],
  },
  {
    id: 'meja-6', kind: 'meja', hasAgent: true, chairColor: '#2f4f4f',
    agentKey: 'devandroid',
    name: 'Nadia Safitri', role: 'Pengembang Android',
    skill: 'Ngoding aplikasi Android ku Kotlin jeung XML.',
    status: 'Sayaga — ngantosan tugas ngoding Android ti anjeun',
    shirt: '#285e61', pants: '#22303a', skin: '#e0aa7e', hairColor: '#17120e',
    position: [5.6, 0, -0.5],
  },
]

export const WALKERS = [
  {
    id: 'andi', kind: 'agen', name: 'Andi Kurnia', role: 'Office Support',
    status: 'Keur ngider nganteurkeun map dokumen',
    shirt: '#d69e2e', pants: '#4a3b28', skin: '#b57a4e', hairColor: '#17120e',
    carry: 'folder', speed: 1.1, offset: 0,
    path: [[-8, 2.8], [8, 2.8], [8, 5.4], [-8, 5.4]],
  },
  {
    id: 'rina', kind: 'agen', name: 'Rina Marlina', role: 'Administrasi / HR',
    status: 'Keur mawa kardus perlengkapan kantor ngurilingan ruangan',
    shirt: '#8a5a44', pants: '#2a2438', skin: '#d99e73', hairColor: '#1d130c', glasses: true,
    carry: 'box', speed: 0.95, offset: 16,
    path: [[-8.6, 1.6], [-8.6, -5.6], [8.6, -5.6], [8.6, 1.6]],
  },
  {
    id: 'joko', kind: 'agen', name: 'Joko Susilo', role: 'Teknisi IT',
    status: 'Keur patroli mariksa komputer nu bermasalah',
    shirt: '#4a6741', pants: '#22303a', skin: '#9c6b40', hairColor: '#0f0d0c',
    carry: 'none', speed: 1.25, offset: 7,
    path: [[-7.5, -6.2], [7.5, -6.2], [7.5, 6.1], [-7.5, 6.1]],
  },
]

export const ALL_PEOPLE = [
  ...WORKSTATIONS.filter((w) => w.hasAgent),
  ...WALKERS,
]
