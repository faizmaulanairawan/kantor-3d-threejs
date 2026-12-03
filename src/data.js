// Data agen & stasiun kerja — dipakai scene 3D dan panel info UI

export const WORKSTATIONS = [
  {
    id: 'meja-1', kind: 'meja', hasAgent: true, chairColor: '#34506b',
    name: 'Rizky Pratama', role: 'Developer', status: 'Keur ngetik kode — fokus sprint',
    shirt: '#2b6cb0', pants: '#2d3748', skin: '#c68863', hairColor: '#1a1512',
    position: [-5.6, 0, -4],
  },
  {
    id: 'meja-2', kind: 'meja', hasAgent: true, chairColor: '#5b3a5e',
    name: 'Sari Wulandari', role: 'Desainer UI', status: 'Keur ngadamel mockup di monitor kadua',
    shirt: '#b83280', pants: '#3b2f4a', skin: '#d99e73', hairColor: '#241611', glasses: true,
    position: [0, 0, -4],
  },
  {
    id: 'meja-3', kind: 'meja', hasAgent: false, chairColor: '#34506b',
    name: 'Meja Kosong 3', role: 'Stasiun kerja cadangan', status: 'Teu aya nu nempatan — komputer sayaga',
    shirt: '#718096', pants: '#2d3748', skin: '#c68863', hairColor: '#1a1512',
    position: [5.6, 0, -4],
  },
  {
    id: 'meja-4', kind: 'meja', hasAgent: true, chairColor: '#2f4f4f',
    name: 'Budi Santoso', role: 'Analis Data', status: 'Keur mariksa dasbor penjualan',
    shirt: '#2c7a7b', pants: '#1f2a33', skin: '#a96f43', hairColor: '#100d0b',
    position: [-5.6, 0, -0.5],
  },
  {
    id: 'meja-5', kind: 'meja', hasAgent: true, chairColor: '#6b3a2a',
    name: 'Dewi Anggraini', role: 'Manajer Proyek', status: 'Keur marios daptar tugas tim',
    shirt: '#c05621', pants: '#33302b', skin: '#e0aa7e', hairColor: '#2d1a10', glasses: true,
    position: [0, 0, -0.5],
  },
  {
    id: 'meja-6', kind: 'meja', hasAgent: false, chairColor: '#2f4f4f',
    name: 'Meja Kosong 6', role: 'Stasiun kerja cadangan', status: 'Teu aya nu nempatan — komputer sayaga',
    shirt: '#718096', pants: '#2d3748', skin: '#c68863', hairColor: '#1a1512',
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
    shirt: '#6b46c1', pants: '#2a2438', skin: '#d99e73', hairColor: '#1d130c', glasses: true,
    carry: 'box', speed: 0.95, offset: 16,
    path: [[-8.6, 1.6], [-8.6, -5.6], [8.6, -5.6], [8.6, 1.6]],
  },
  {
    id: 'joko', kind: 'agen', name: 'Joko Susilo', role: 'Teknisi IT',
    status: 'Keur patroli mariksa komputer nu bermasalah',
    shirt: '#285e61', pants: '#22303a', skin: '#9c6b40', hairColor: '#0f0d0c',
    carry: 'none', speed: 1.25, offset: 7,
    path: [[-7.5, -6.2], [7.5, -6.2], [7.5, 6.1], [-7.5, 6.1]],
  },
]

export const ALL_PEOPLE = [
  ...WORKSTATIONS.filter((w) => w.hasAgent),
  ...WALKERS,
]
