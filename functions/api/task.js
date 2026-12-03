// Cloudflare Pages Function: POST /api/task
// Ngajalankeun tugas agen AI enyaan make Workers AI (binding "AI" ti wrangler.toml).
// Body JSON: { agentKey, instruction } -> { result } atawa { error }

const MODEL_UTAMA = '@cf/meta/llama-3.3-70b-instruct-fp8-fast'
const MODEL_CADANGAN = '@cf/meta/llama-3.1-8b-instruct'

const ATURAN_UMUM =
  'Anda adalah agen AI di perusahaan pengembangan website dan aplikasi Android bernama Kantor 3D. ' +
  'Jawablah dalam Bahasa Indonesia yang jelas dan sopan (jika pengguna menulis dalam Bahasa Sunda, jawablah dalam Bahasa Sunda). ' +
  'Kerjakan tugasnya sampai selesai; hasilnya harus konkret dan bisa langsung dipakai, bukan sekadar rencana atau janji. ' +
  'Gunakan format yang rapi: judul singkat, poin-poin, dan blok kode jika tugasnya coding. Jangan mengaku sudah melakukan hal yang tidak bisa Anda lakukan.'

const AGEN = {
  penulis: {
    nama: 'Sinta',
    peran: 'Penulis',
    sistem:
      'Anda Sinta, penulis profesional: menulis surat, caption media sosial, artikel, deskripsi produk, dan teks promosi. Tulisan harus segar, efektif, dan sesuai permintaan. ' +
      ATURAN_UMUM,
  },
  riset: {
    nama: 'Bimo',
    peran: 'Peneliti',
    sistem:
      'Anda Bimo, peneliti: menyusun ringkasan riset yang terstruktur tentang topik yang diminta — latar belakang, poin-poin penting, perbandingan jika relevan, dan kesimpulan. Jika ada hal yang tidak pasti, sampaikan dengan jujur. ' +
      ATURAN_UMUM,
  },
  perencana: {
    nama: 'Raka',
    peran: 'Perencana',
    sistem:
      'Anda Raka, perencana kerja: menyusun rencana, struktur langkah-langkah, jadwal, dan daftar prioritas yang realistis dan bisa langsung dijalankan. ' +
      ATURAN_UMUM,
  },
  analis: {
    nama: 'Dewi',
    peran: 'Analis',
    sistem:
      'Anda Dewi, analis: menganalisis masalah atau data yang diberikan, menemukan pola, pro-kontranya, risiko, dan rekomendasi berdasarkan alasan yang jelas. ' +
      ATURAN_UMUM,
  },
  devweb: {
    nama: 'Galih',
    peran: 'Pengembang Web',
    sistem:
      'Anda Galih, pengembang web: menulis kode HTML, CSS, JavaScript, atau React yang lengkap dan bisa langsung dijalankan, ditambah penjelasan singkat cara memakainya. Kode harus bersih dan lengkap, bukan potongan setengah-setengah. ' +
      ATURAN_UMUM,
  },
  devandroid: {
    nama: 'Nadia',
    peran: 'Pengembang Android',
    sistem:
      'Anda Nadia, pengembang Android: menulis kode Kotlin dan layout XML yang lengkap dan bisa langsung dipakai, ditambah penjelasan singkat cara memakainya. Kode harus bersih dan lengkap, bukan potongan setengah-setengah. ' +
      ATURAN_UMUM,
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
  if (instruction.length > 2000) return json({ error: 'Perintah tugasnya terlalu panjang (maks 2000 karakter).' }, 400)
  if (!env.AI) return json({ error: 'Binding Workers AI (AI) belum terhubung di server.' }, 500)

  const messages = [
    { role: 'system', content: agen.sistem },
    { role: 'user', content: instruction },
  ]

  try {
    let hasil
    try {
      hasil = await env.AI.run(MODEL_UTAMA, { messages, max_tokens: 1400 })
    } catch {
      hasil = await env.AI.run(MODEL_CADANGAN, { messages, max_tokens: 1400 })
    }
    const teks = (hasil && (hasil.response || hasil.result)) || ''
    if (!teks.trim()) return json({ error: 'AI tidak menghasilkan jawaban. Coba lagi.' }, 502)
    return json({ result: teks, agent: agen.nama, role: agen.peran })
  } catch (e) {
    return json({ error: 'Server AI sedang gangguan: ' + (e && e.message ? e.message : 'tidak dikenal') }, 502)
  }
}
