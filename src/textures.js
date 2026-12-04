import * as THREE from 'three'

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  draw(ctx, w, h)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

/** Lantai papan kayu prosedural */
export function woodTexture(dark = false) {
  const tex = canvasTexture(512, 512, (ctx, w, h) => {
    const browns = dark
      ? ['#2e2e33', '#2a2a2f', '#323238', '#2c2c31', '#28282d']
      : ['#c9a26d', '#c09a5f', '#d2ab74', '#c59e66', '#bb9257']
    const rows = 6
    const rh = h / rows
    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = browns[r % browns.length]
      ctx.fillRect(0, r * rh, w, rh)
      // serat kayu
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.05)' : 'rgba(70,45,20,0.25)'
      for (let i = 0; i < 14; i++) {
        ctx.beginPath()
        const y = r * rh + Math.random() * rh
        ctx.moveTo(0, y)
        ctx.bezierCurveTo(w * 0.3, y + 3, w * 0.7, y - 3, w, y)
        ctx.stroke()
      }
      // sambungan papan
      ctx.fillStyle = dark ? 'rgba(8,8,10,0.6)' : 'rgba(50,30,12,0.55)'
      ctx.fillRect(0, r * rh, w, 2)
      const joint = ((r * 197) % 380) + 40
      ctx.fillRect(joint, r * rh, 2, rh)
    }
  })
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(5, 3.5)
  return tex
}

/** Layar monitor: kode atau dasbor */
export function screenTexture(variant = 'code') {
  return canvasTexture(256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#0d1522'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#1b2a42'
    ctx.fillRect(0, 0, w, 18)
    ;['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => {
      ctx.fillStyle = col
      ctx.beginPath()
      ctx.arc(12 + i * 14, 9, 4, 0, Math.PI * 2)
      ctx.fill()
    })
    if (variant === 'dash') {
      ctx.fillStyle = '#22365a'
      ctx.fillRect(10, 26, 110, 52)
      ctx.fillRect(130, 26, 116, 52)
      const bars = [26, 44, 34, 58, 48, 66]
      bars.forEach((b, i) => {
        ctx.fillStyle = ['#4cc9f0', '#80ed99', '#ffd166'][i % 3]
        ctx.fillRect(18 + i * 17, 74 - b * 0.62, 11, b * 0.62)
      })
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? '#33507e' : '#2a4470'
        ctx.fillRect(10, 90 + i * 13, w - 20, 8)
      }
    } else {
      const colors = ['#7ee787', '#79c0ff', '#ffa657', '#d2a8ff', '#a5d6ff']
      let y = 28
      let indent = 0
      for (let i = 0; i < 11; i++) {
        indent = [0, 1, 1, 2, 1, 0, 1, 2, 2, 1, 0][i]
        let x = 12 + indent * 16
        const segs = 2 + (i % 3)
        for (let s = 0; s < segs; s++) {
          const len = 22 + ((i * 37 + s * 53) % 46)
          ctx.fillStyle = colors[(i + s) % colors.length]
          ctx.fillRect(x, y, len, 6)
          x += len + 8
        }
        y += 12
      }
    }
  })
}

/** Layar ultrawide: dua tampilan berdampingan (kode + dasbor) */
export function ultraTexture(flipped = false) {
  const code = screenTexture('code').image
  const dash = screenTexture('dash').image
  return canvasTexture(512, 160, (ctx, w, h) => {
    const [a, b] = flipped ? [dash, code] : [code, dash]
    ctx.drawImage(a, 0, 0, w / 2, h)
    ctx.drawImage(b, w / 2, 0, w / 2, h)
    ctx.fillStyle = 'rgba(0,0,0,0.4)'
    ctx.fillRect(w / 2 - 1, 0, 2, h)
  })
}

/** Langit gradasi senja (untuk kubah langit di luar kantor) */
export function skyTexture() {
  return canvasTexture(64, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#33415e')
    g.addColorStop(0.4, '#5d7191')
    g.addColorStop(0.54, '#a8b6c2')
    g.addColorStop(0.59, '#e8c9a0')
    g.addColorStop(0.65, '#8a6a4d')
    g.addColorStop(1, '#2a2320')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  })
}

/** Fasad gedung perkotaan: grid jendela, sebagian menyala */
export function buildingTexture(base = '#8fa3b5', seed = 1, lit = 0.3) {
  let s = seed * 7919 + 13
  const rnd = () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
  return canvasTexture(128, 256, (ctx, w, h) => {
    ctx.fillStyle = base
    ctx.fillRect(0, 0, w, h)
    const cols = 6
    const rows = 12
    const cw = w / cols
    const ch = h / rows
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const r = rnd()
        ctx.fillStyle = r < lit ? '#ffd98a' : r < lit + 0.32 ? '#26313f' : '#5a6c80'
        ctx.fillRect(x * cw + 3, y * ch + 4, cw - 6, ch - 8)
      }
    }
    ctx.fillStyle = 'rgba(0,0,0,0.16)'
    ctx.fillRect(0, 0, w, 5)
  })
}

/** Papan tulis rapat */
export function whiteboardTexture() {
  return canvasTexture(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#f7fafc'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#1f3a5f'
    ctx.font = 'bold 30px sans-serif'
    ctx.fillText('SPRINT MINGGU INI', 28, 46)
    ctx.strokeStyle = '#2b6cb0'
    ctx.lineWidth = 3
    const cols = ['TUGAS', 'PROSES', 'SELESAI']
    cols.forEach((t, i) => {
      const x = 28 + i * 158
      ctx.strokeRect(x, 70, 140, 210)
      ctx.fillStyle = '#2b6cb0'
      ctx.font = 'bold 17px sans-serif'
      ctx.fillText(t, x + 12, 96)
      for (let j = 0; j < 3 - i; j++) {
        ctx.fillStyle = ['#ffd166', '#90cdf4', '#a0e7a0'][j]
        ctx.fillRect(x + 12, 112 + j * 52, 116, 40)
      }
    })
    ctx.strokeStyle = '#c53030'
    ctx.beginPath()
    ctx.moveTo(430, 96)
    ctx.lineTo(468, 140)
    ctx.stroke()
  })
}

/** Papan nama perusahaan di dinding */
export function signTexture() {
  return canvasTexture(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#4a3220'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#d9a05b'
    ctx.lineWidth = 6
    ctx.strokeRect(14, 14, w - 28, h - 28)
    ctx.fillStyle = '#ffd9a0'
    ctx.font = 'bold 104px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('KANTOR 3D', w / 2, 128)
    ctx.fillStyle = '#f3e3c8'
    ctx.font = '34px sans-serif'
    ctx.fillText('Pengembangan Website & Aplikasi Android', w / 2, 196)
    ctx.textAlign = 'left'
  })
}

/** Poster dinding */
export function posterTexture() {
  return canvasTexture(256, 340, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#7c4a2d')
    g.addColorStop(1, '#b07a4a')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#fff7ea'
    ctx.font = 'bold 34px sans-serif'
    ctx.fillText('FOKUS', 62, 120)
    ctx.fillText('KERJA', 64, 164)
    ctx.fillText('TIM', 92, 208)
    ctx.font = '16px sans-serif'
    ctx.fillText('Kantor 3D — 2026', 58, 280)
  })
}

/** Logo pausahaan di témbok tukang: ikon oranye + KANTOR 3D */
export function logoTexture() {
  return canvasTexture(1024, 176, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = '#e8762c'
    ctx.beginPath()
    if (ctx.roundRect) ctx.roundRect(6, 22, 132, 132, 26)
    else ctx.rect(6, 22, 132, 132)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = '800 62px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('K3', 72, 92)
    ctx.textAlign = 'left'
    ctx.fillStyle = '#26344d'
    ctx.font = '800 82px system-ui, sans-serif'
    ctx.fillText('KANTOR 3D', 166, 72)
    ctx.fillStyle = '#7a6a55'
    ctx.font = '600 33px system-ui, sans-serif'
    ctx.fillText('S T U D I O   W E B   &   A N D R O I D', 170, 138)
  })
}

/** Pelat ngaran rohangan (RUANG RAPAT, RESEPSI) */
export function plateTexture(text) {
  return canvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#26344d'
    ctx.beginPath()
    if (ctx.roundRect) ctx.roundRect(0, 0, w, h, 24)
    else ctx.rect(0, 0, w, h)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = '700 50px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, w / 2, h / 2 + 2)
  })
}

/** Papan pengumuman: gabus + kertas nu ditempel jeung pin */
export function corkTexture() {
  return canvasTexture(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#a97c50'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = 'rgba(90, 60, 30, 0.25)'
    for (let i = 0; i < 260; i++) ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3)
    const kertas = [
      [36, 34, 120, 150, '#f5f2ea', 'PENGUMUMAN'],
      [176, 52, 104, 128, '#f2e3ac', 'JADWAL'],
      [300, 30, 130, 160, '#f5f2ea', 'SOP'],
      [70, 204, 140, 92, '#d8e2ec', 'DENAH'],
      [238, 210, 110, 84, '#f5f2ea', 'INFO'],
      [372, 214, 104, 82, '#f2e3ac', 'PENTING'],
    ]
    for (const [x, y, pw, ph, c, t] of kertas) {
      ctx.fillStyle = c
      ctx.fillRect(x, y, pw, ph)
      ctx.fillStyle = '#4a4238'
      ctx.font = '700 17px system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(t, x + pw / 2, y + 28)
      ctx.fillStyle = 'rgba(74, 66, 56, 0.5)'
      for (let r = 0; r < 4; r++) ctx.fillRect(x + 12, y + 46 + r * 16, pw - 24, 5)
      ctx.fillStyle = '#b0512f'
      ctx.beginPath()
      ctx.arc(x + pw / 2, y + 8, 6, 0, Math.PI * 2)
      ctx.fill()
    }
  })
}
