// width x height from the file header, no decode (sharp can't run on Workers)

export type ImageSize = { width: number; height: number }

/** JPEG / PNG / WebP / GIF bytes -> size from the header, null when not found */
export function readImageSize(b: Uint8Array): ImageSize | null {
  const ascii = (start: number, end: number) => String.fromCharCode(...b.subarray(start, end))
  const u16be = (i: number) => (b[i]! << 8) | b[i + 1]!
  const u16le = (i: number) => b[i]! | (b[i + 1]! << 8)
  const u24le = (i: number) => b[i]! | (b[i + 1]! << 8) | (b[i + 2]! << 16)
  const u32be = (i: number) => ((b[i]! << 24) | (b[i + 1]! << 16) | (b[i + 2]! << 8) | b[i + 3]!) >>> 0

  // PNG: IHDR is always the first chunk
  if (b.length >= 24 && b[0] === 0x89 && ascii(12, 16) === 'IHDR') {
    return { width: u32be(16), height: u32be(20) }
  }

  if (b.length >= 10 && ascii(0, 4) === 'GIF8') {
    return { width: u16le(6), height: u16le(8) }
  }

  if (b.length >= 30 && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') {
    const chunk = ascii(12, 16)
    if (chunk === 'VP8 ') return { width: u16le(26) & 0x3fff, height: u16le(28) & 0x3fff }
    if (chunk === 'VP8L') {
      const bits = b[21]! | (b[22]! << 8) | (b[23]! << 16) | (b[24]! << 24)
      return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 }
    }
    if (chunk === 'VP8X') return { width: u24le(24) + 1, height: u24le(27) + 1 }
    return null
  }

  // JPEG: walk the segments to the first SOFn frame header
  if (b.length >= 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) return null
      const marker = b[i + 1]!
      // fill bytes before a marker
      if (marker === 0xff) { i++; continue }
      // standalone markers: no length field
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) { i += 2; continue }
      // SOF0-SOF15 except DHT (C4), JPG (C8), DAC (CC)
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { width: u16be(i + 7), height: u16be(i + 5) }
      }
      i += 2 + u16be(i + 2)
    }
    return null
  }

  return null
}
