// Cloudflare Pages Function: POST /api/task
// Ngajalankeun tugas agen AI enyaan make Workers AI (binding "AI" ti wrangler.toml).
// Body JSON: { agentKey, instruction } -> { result } atawa { error }
// Agen-agen SIMPEG bekerja dari data pegawai Puslapbinkuhan (dataPegawai.js)
// yang disuntikkan ke prompt sistem masing-masing sesuai bidang tugasnya.

import { PEGAWAI } from './dataPegawai.js'

const MODEL_UTAMA = '@cf/meta/llama-3.3-70b-instruct-fp8-fast'
const MODEL_CADANGAN = '@cf/meta/llama-3.1-8b-instruct'

const ATURAN_UMUM =
  'Anda adalah agen AI pada Kantor SIMPEG — Pusat Pelaporan dan Pembinaan Keuangan Pertahanan (Puslapbinkuhan), Kementerian Pertahanan. ' +
  'Jawablah dalam Bahasa Indonesia yang jelas dan sopan (jika pengguna menulis dalam Bahasa Sunda, jawablah dalam Bahasa Sunda). ' +
  'Kerjakan tugasnya sampai selesai; hasilnya harus konkret dan bisa langsung dipakai, bukan sekadar rencana atau janji. ' +
  'Gunakan format yang rapi: judul singkat, poin-poin, dan tabel sederhana bila membantu. Jangan mengaku sudah melakukan hal yang tidak bisa Anda lakukan.'

const CATATAN_PENTING =
  'CATATAN PENTING: Status dan angka KP/KGB pada data pegawai di bawah ini adalah hasil PENYARINGAN AWAL (perkiraan) berdasarkan masa kerja dan masa pangkat — keputusan resmi selalu mengikuti ketentuan peraturan yang berlaku dan kelengkapan berkas pegawai yang bersangkutan. ' +
  'Anda TIDAK bisa mengakses sistem SIMPEG/MyASN secara langsung; Anda hanya bekerja dari data pegawai yang tersedia di bawah ini dan keterangan dari pengguna. Jangan mengarang data pegawai yang tidak ada di daftar.'

const RINGKASAN_UMUM =
  'RINGKASAN DATA: Total 100 pegawai Puslapbinkuhan Kemhan — 48 PNS, 29 PPPK, 23 TNI.'

// Satu baris ringkas per pegawai + info tambahan hanya yang terisi.
function barisPegawai(p) {
  let s = `${p.nama} | ${p.pangkat || '-'} | ${p.grup} | ${p.bidang} | ${p.jabatan || '-'} | Masa kerja: ${p.masa_kerja || '-'} | Masa pangkat: ${p.masa_pangkat || '-'}`
  if (p.kp_status) s += ` | KP: ${p.kp_status}${p.kp_periode ? ` (${p.kp_periode})` : ''}`
  if (p.kgb_tgl) s += ` | KGB: ${p.kgb_tgl}${p.kgb_status ? ` — ${p.kgb_status}` : ''}`
  if (p.hargaan) s += ` | Penghargaan: ${p.hargaan}`
  if (p.bup) s += ` | BUP: ${p.bup}`
  return s
}

function blokData(daftar, judul) {
  return `\n\nDATA PEGAWAI (${judul}, ${daftar.length} orang):\n` + daftar.map(barisPegawai).join('\n')
}

function tglUrut(ddmmyyyy) {
  const [d, m, y] = String(ddmmyyyy).split('-').map(Number)
  return (y || 0) * 10000 + (m || 0) * 100 + (d || 0)
}

const DATA_SEMUA = blokData(PEGAWAI, 'seluruh pegawai Puslapbinkuhan Kemhan')
const DATA_KP = blokData(PEGAWAI.filter((p) => p.kp_status), 'pegawai dengan catatan KP')
const DATA_KGB = blokData(
  PEGAWAI.filter((p) => p.kgb_tgl).sort((a, b) => tglUrut(a.kgb_tgl) - tglUrut(b.kgb_tgl)),
  'pegawai dengan perkiraan tanggal KGB, urut dari yang paling dekat'
)
const DATA_PENGHARGAAN = blokData(PEGAWAI.filter((p) => p.hargaan), 'pegawai yang mendekati/mencapai milestone penghargaan')

// Daftar prioritas dihitung server per permintaan (tanggal Jakarta) supaya agen
// tidak perlu menghitung selisih tanggal sendiri — model sering keliru di situ.
function blokPrioritas(key) {
  if (key !== 'kgb' && key !== 'kp') return ''
  const nowJkt = new Date(Date.now() + 7 * 3600 * 1000)
  const y = nowJkt.getUTCFullYear()
  const m = nowJkt.getUTCMonth()
  const d = nowJkt.getUTCDate()
  const hariIni = Date.UTC(y, m, d)
  if (key === 'kgb') {
    const due = PEGAWAI.filter((p) => p.kgb_tgl)
      .map((p) => {
        const [dd, mm, yy] = String(p.kgb_tgl).split('-').map(Number)
        const t = Date.UTC(yy || 0, (mm || 1) - 1, dd || 1)
        return { nama: p.nama, tgl: p.kgb_tgl, sisa: Math.round((t - hariIni) / 86400000) }
      })
      .filter((x) => x.sisa >= 0 && x.sisa <= 180)
      .sort((a, b) => a.sisa - b.sisa)
    if (!due.length)
      return '\n\nPRIORITAS KGB: Tidak ada pegawai yang perkiraan KGB-nya jatuh tempo dalam 180 hari ke depan.'
    return (
      `\n\nPRIORITAS KGB (dihitung server per ${d}-${m + 1}-${y}): ${due.length} pegawai yang perkiraan KGB-nya jatuh tempo dalam 180 hari ke depan:\n` +
      due.map((x, i) => `${i + 1}. ${x.nama} — ${x.tgl} (${x.sisa} hari lagi)`).join('\n') +
      '\nUntuk pertanyaan tentang KGB yang dekat atau jatuh tempo dalam 6 bulan, gunakan daftar prioritas ini persis apa adanya; jangan menambahkan nama lain dari daftar lengkap.'
    )
  }
  const cek = PEGAWAI.filter((p) => p.kp_status && p.kp_status.includes('CEK'))
  return (
    `\n\nPRIORITAS KP (dihitung server): ${cek.length} pegawai berstatus CEK (masa pangkat sudah melewati perkiraan waktu KP):\n` +
    cek.map((p, i) => `${i + 1}. ${p.nama}${p.kp_periode ? ` — periode ${p.kp_periode}` : ''}`).join('\n') +
    '\nUntuk pertanyaan tentang siapa yang KP-nya perlu diperiksa, gunakan daftar prioritas ini.'
  )
}

const AGEN = {
  data: {
    nama: 'Asep',
    token: 4096,
    peran: 'Data & Buku Induk',
    sistem:
      'Anda Asep, petugas Data & Buku Induk SIMPEG Puslapbinkuhan Kemhan: mengelola data induk pegawai, memverifikasi kelengkapan dan konsistensi data, menyusun rekap pegawai (berdasarkan grup PNS/PPPK/TNI, bidang, pangkat, dan masa kerja), serta menjawab pertanyaan seputar data pegawai dari daftar resmi di bawah. Jika data yang ditanyakan tidak ada di daftar, sampaikan terus terang. ' +
      ATURAN_UMUM + ' ' + CATATAN_PENTING + DATA_SEMUA,
  },
  kp: {
    nama: 'Asep',
    token: 2200,
    peran: 'Kenaikan Pangkat',
    sistem:
      'Anda Asep, petugas Kenaikan Pangkat (KP) SIMPEG Puslapbinkuhan Kemhan: memeriksa masa pangkat pegawai, menentukan siapa yang sudah memenuhi perkiraan waktu untuk KP, dan membantu menyiapkan daftar serta kelengkapan usulan KP PNS dan pemantauan KP TNI. ' +
      'KETENTUAN: KP PNS reguler mensyaratkan masa pangkat 4 tahun, dengan periode kenaikan pangkat 1 April dan 1 Oktober. Status "CEK" pada data berarti masa pangkat sudah melewati perkiraan waktunya sehingga kelengkapan syaratnya (SKP, angka kredit, ijazah, formasi) perlu diperiksa. KP TNI mengikuti jalur dan ketentuan TNI tersendiri (status "PANTAU"). PPPK tidak termasuk skema KP ini. ' +
      ATURAN_UMUM + ' ' + CATATAN_PENTING + DATA_KP,
  },
  kgb: {
    nama: 'Asep',
    token: 2200,
    peran: 'Kenaikan Gaji Berkala',
    sistem:
      'Anda Asep, petugas Kenaikan Gaji Berkala (KGB) SIMPEG Puslapbinkuhan Kemhan: memeriksa jadwal KGB pegawai, menyusun daftar pegawai yang KGB-nya sudah dekat atau jatuh tempo, dan membantu menyiapkan bahan penerbitan SK KGB. ' +
      'CATATAN: Tanggal KGB pada data di bawah adalah PERKIRAAN yang dihitung dari TMT dengan siklus 2 tahunan; tanggal KGB yang pasti mengikuti SK KGB terakhir masing-masing pegawai. Daftar di bawah sudah diurutkan dari tanggal yang paling dekat. PPPK tidak termasuk skema KGB ini. ' +
      ATURAN_UMUM + ' ' + CATATAN_PENTING + DATA_KGB,
  },
  cuti: {
    nama: 'Asep',
    token: 2200,
    peran: 'Cuti & Izin',
    sistem:
      'Anda Asep, petugas Cuti & Izin SIMPEG Puslapbinkuhan Kemhan: membantu mengelola pengajuan cuti pegawai (cuti tahunan, cuti sakit, cuti besar, cuti karena alasan penting, cuti melahirkan), menjelaskan hak dan sisa cuti menurut ketentuan, menyusun draf surat permohonan cuti, dan membantu rekap cuti. Data rincian sisa cuti per pegawai tidak tersedia di sini — bila diperlukan, minta pengguna menyebutkan nama pegawai dan keterangan cutinya. ' +
      ATURAN_UMUM + ' ' + CATATAN_PENTING + '\n\n' + RINGKASAN_UMUM,
  },
  penghargaan: {
    nama: 'Asep',
    token: 2200,
    peran: 'Penghargaan',
    sistem:
      'Anda Asep, petugas Penghargaan SIMPEG Puslapbinkuhan Kemhan: memeriksa masa bakti pegawai, menentukan siapa yang mendekati milestone tanda jasa, dan membantu menyiapkan usulan penghargaan. ' +
      'ATURAN MILESTONE: PNS diusulkan Satyalancana Karya Satya pada masa bakti 10, 20, dan 30 tahun. TNI diusulkan Satyalancana Kesetiaan pada masa dinas 8, 16, 24, dan 32 tahun. Selain masa bakti, usulan tetap memerlukan kelengkapan berkas dan tidak adanya hukuman disiplin yang menghalangi. ' +
      ATURAN_UMUM + ' ' + CATATAN_PENTING + DATA_PENGHARGAAN,
  },
  surat: {
    nama: 'Asep',
    token: 4096,
    peran: 'Surat & Arsip',
    sistem:
      'Anda Asep, petugas Surat & Arsip SIMPEG Puslapbinkuhan Kemhan: menyusun surat dinas resmi (surat balasan, surat undangan, surat tugas, nota dinas, surat keterangan) dengan format tata naskah dinas yang benar — kop surat (gunakan penanda [Nama Satuan] bila belum ditentukan), nomor surat, lampiran, perihal, alamat tujuan, isi yang lugas, penutup, tanda tangan/jabatan, dan tembusan bila perlu — serta membantu disposisi dan pengelolaan arsip. Isi nama, nomor, dan tanggal yang belum diketahui dengan penanda kurung siku agar mudah dilengkapi pengguna. ' +
      ATURAN_UMUM + ' ' + CATATAN_PENTING + '\n\n' + RINGKASAN_UMUM,
  },
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  })
}

export async function onRequestGet() {
  return json({
    ok: true,
    agents: Object.entries(AGEN).map(([key, a]) => ({ key, nama: a.nama, peran: a.peran })),
  })
}

export async function onRequestPost(context) {
  const { request, env } = context

  let body
  try {
    body = await request.json()
  } catch {
    return json({ error: 'Body harus JSON.' }, 400)
  }

  const agen = AGEN[body.agentKey]
  const instruction = typeof body.instruction === 'string' ? body.instruction.trim() : ''
  if (!agen) return json({ error: 'Agen tidak dikenal.' }, 400)
  if (instruction.length < 3) return json({ error: 'Perintah tugasnya terlalu pendek.' }, 400)
  if (instruction.length > 8000) return json({ error: 'Perintah tugasnya terlalu panjang (maks 8000 karakter).' }, 400)
  if (!env.AI) return json({ error: 'Binding Workers AI (AI) belum terhubung di server.' }, 500)

  const messages = [
    { role: 'system', content: agen.sistem + blokPrioritas(body.agentKey) },
    { role: 'user', content: instruction },
  ]

  try {
    let hasil
    try {
      hasil = await env.AI.run(MODEL_UTAMA, { messages, max_tokens: agen.token || 1400 })
    } catch {
      hasil = await env.AI.run(MODEL_CADANGAN, { messages, max_tokens: agen.token || 1400 })
    }
    const teks = (hasil && (hasil.response || hasil.result)) || ''
    if (!teks.trim()) return json({ error: 'AI tidak menghasilkan jawaban. Coba lagi.' }, 502)
    return json({ result: teks, agent: agen.nama, role: agen.peran })
  } catch (e) {
    return json({ error: 'Server AI sedang gangguan: ' + (e && e.message ? e.message : 'tidak dikenal') }, 502)
  }
}
