// Minimale PDF-schrijver: één JPEG per A4-pagina. JPEG-data mag ongewijzigd
// in een PDF (DCTDecode), dus hier is geen PDF-library voor nodig.

function jpegInfo(buf: Buffer): { width: number; height: number; components: number } {
  let i = 2
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) { i++; continue }
    const marker = buf[i + 1]
    if (marker === 0xff) { i++; continue }
    // SOF0–SOF15, behalve DHT (C4), JPG (C8) en DAC (CC)
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7), components: buf[i + 9] }
    }
    i += 2 + buf.readUInt16BE(i + 2)
  }
  throw new Error('Geen geldige JPEG')
}

export function jpegsToPdf(images: Buffer[]): Buffer {
  const chunks: Buffer[] = []
  const offsets: number[] = []
  let length = 0
  const push = (data: string | Buffer) => {
    const b = typeof data === 'string' ? Buffer.from(data, 'latin1') : data
    chunks.push(b)
    length += b.length
  }
  const object = (id: number, ...parts: (string | Buffer)[]) => {
    offsets[id] = length
    push(`${id} 0 obj\n`)
    parts.forEach(push)
    push('\nendobj\n')
  }

  push('%PDF-1.4\n')
  object(1, '<< /Type /Catalog /Pages 2 0 R >>')
  object(2, `<< /Type /Pages /Count ${images.length} /Kids [${images.map((_, n) => `${3 + n * 3} 0 R`).join(' ')}] >>`)

  images.forEach((image, n) => {
    const { width, height, components } = jpegInfo(image)
    const pageW = 595 // A4-breedte in punten; hoogte volgt de kaart
    const pageH = Math.round((pageW * height) / width)
    const id = 3 + n * 3
    const content = `q ${pageW} 0 0 ${pageH} 0 0 cm /Im0 Do Q`
    object(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 ${id + 1} 0 R >> >> /Contents ${id + 2} 0 R >>`)
    object(id + 1, `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /${components === 1 ? 'DeviceGray' : 'DeviceRGB'} /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.length} >>\nstream\n`, image, '\nendstream')
    object(id + 2, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`)
  })

  const xref = length
  const count = offsets.length
  push(`xref\n0 ${count}\n0000000000 65535 f \n`)
  for (let id = 1; id < count; id++) push(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`)
  push(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`)
  return Buffer.concat(chunks)
}
