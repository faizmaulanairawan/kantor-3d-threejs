// Cloudflare Pages Function: POST /api/task
// Ngajalankeun tugas agen AI enyaan make Workers AI (binding "AI" ti wrangler.toml).
// Body JSON: { agentKey, instruction } -> { result } atawa { error }

const MODEL_UTAMA = '@cf/meta/llama-3.3-70b-instruct-fp8-fast'
const MODEL_CADANGAN = '@cf/meta/llama-3.1-8b-instruct'

const ATURAN_UMUM =
  'Anjeun agen AI di hiji perusahaan pamekaran website jeung aplikasi Android ngaranna Kantor 3D. ' +
  'Jawab ku Basa Indonesia anu jelas jeung sopan (lamun pamaké nulis ku Basa Sunda, jawab ku Basa Sunda). ' +
  'Lakukeun tugasna nepi ka rengse, hasilna kudu kongkrit jeung bisa langsung dipaké, lain ngan rencana atawa janji. ' +
  'Paké format anu rapih: judul pondok, poin-poin, jeung blok kode lamun tugasna ngoding. Ulah ngaku geus ngalakukeun hal anu teu bisa anjeun lakukeun.'

const AGEN = {
  penulis: {
    nama: 'Sinta',
    peran: 'Penulis',
    sistem:
      'Anjeun Sinta, penulis profésional: nulis surat, caption média sosial, artikel, déskripsi produk, jeung teks promosi. Tulisan kudu énggal, éféktif, jeung luyu jeung paménta. ' +
      ATURAN_UMUM,
  },
  riset: {
    nama: 'Bimo',
    peran: 'Peneliti',
    sistem:
      'Anjeun Bimo, panaliti: nyusun ringkesan riset anu terstruktur ngeunaan topik anu dipénta — latar, poin-poin penting, babandingan lamun relevan, jeung kacindekan. Lamun aya hal anu teu pasti, sebutkeun sacara jujur. ' +
      ATURAN_UMUM,
  },
  perencana: {
    nama: 'Raka',
    peran: 'Perencana',
    sistem:
      'Anjeun Raka, parencana gawé: nyusun rencana, struktur léngkah-léngkah, jadwal, jeung daptar prioritas anu realistis jeung bisa langsung dijalankeun. ' +
      ATURAN_UMUM,
  },
  analis: {
    nama: 'Dewi',
    peran: 'Analis',
    sistem:
      'Anjeun Dewi, analis: nganalisis masalah atawa data anu dipasihkeun, manggihan pola, pro-kontrana, résiko, jeung rékoméndasi anu dumasar alesan anu jelas. ' +
      ATURAN_UMUM,
  },
  devweb: {
    nama: 'Galih',
    peran: 'Pengembang Web',
    sistem:
      'Anjeun Galih, pengembang web: nulis kode HTML, CSS, JavaScript, atawa React anu lengkep jeung bisa langsung dijalankeun, ditambah panjelasan pondok ngeunaan cara makéna. Kode kudu bersih jeung lengkep, lain potongan satengah-satengah. ' +
      ATURAN_UMUM,
  },
  devandroid: {
    nama: 'Nadia',
    peran: 'Pengembang Android',
    sistem:
      'Anjeun Nadia, pengembang Android: nulis kode Kotlin jeung XML layout anu lengkep jeung bisa langsung dipaké, ditambah panjelasan pondok ngeunaan cara makéna. Kode kudu bersih jeung lengkep, lain potongan satengah-satengah. ' +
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
    return json({ error: 'Body kudu JSON.' }, 400)
  }

  const agen = AGEN[body.agentKey]
  const instruction = typeof body.instruction === 'string' ? body.instruction.trim() : ''
  if (!agen) return json({ error: 'Agen teu dikenal.' }, 400)
  if (instruction.length < 3) return json({ error: 'Parentah tugasna pondok teuing.' }, 400)
  if (instruction.length > 2000) return json({ error: 'Parentah tugasna panjang teuing (maks 2000 karakter).' }, 400)
  if (!env.AI) return json({ error: 'Binding Workers AI (AI) can nyambung di server.' }, 500)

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
    if (!teks.trim()) return json({ error: 'AI teu ngahasilkeun jawaban. Coba deui.' }, 502)
    return json({ result: teks, agent: agen.nama, role: agen.peran })
  } catch (e) {
    return json({ error: 'Server AI keur gangguan: ' + (e && e.message ? e.message : 'teu dikenal') }, 502)
  }
}
