export interface Point2D {
  x: number
  y: number
}

/**
 * Solves an 8x8 linear system (Gaussian elimination) to compute a 3x3 homography matrix
 * mapping destination rectangle corners -> source quadrilateral corners.
 */
function computeHomography(
  dst: [Point2D, Point2D, Point2D, Point2D],
  src: [Point2D, Point2D, Point2D, Point2D]
): number[] {
  const A: number[][] = []
  const b: number[] = []

  for (let i = 0; i < 4; i++) {
    const x = dst[i].x
    const y = dst[i].y
    const u = src[i].x
    const v = src[i].y
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y])
    b.push(u)
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y])
    b.push(v)
  }

  // Gaussian elimination with partial pivoting
  const n = 8
  for (let col = 0; col < n; col++) {
    let pivotRow = col
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[pivotRow][col])) {
        pivotRow = row
      }
    }
    ;[A[col], A[pivotRow]] = [A[pivotRow], A[col]]
    ;[b[col], b[pivotRow]] = [b[pivotRow], b[col]]

    const pivot = A[col][col] || 1e-12
    for (let j = col; j < n; j++) A[col][j] /= pivot
    b[col] /= pivot

    for (let row = 0; row < n; row++) {
      if (row === col) continue
      const factor = A[row][col]
      for (let j = col; j < n; j++) A[row][j] -= factor * A[col][j]
      b[row] -= factor * b[col]
    }
  }

  return [...b, 1]
}

/**
 * Warps the 4-corner quadrilateral [TL, TR, BR, BL] (in natural image pixel coordinates)
 * into a clean, straight vertical book spine PNG data URL using bilinear sampling.
 */
export function warpBookSpine(
  img: HTMLImageElement,
  corners: [Point2D, Point2D, Point2D, Point2D],
  outWidth = 140,
  outHeight = 560
): string {
  const srcCanvas = document.createElement('canvas')
  srcCanvas.width = img.naturalWidth
  srcCanvas.height = img.naturalHeight
  const srcCtx = srcCanvas.getContext('2d')!
  srcCtx.drawImage(img, 0, 0)
  const srcData = srcCtx.getImageData(0, 0, srcCanvas.width, srcCanvas.height)
  const sw = srcCanvas.width
  const sh = srcCanvas.height

  const dstCanvas = document.createElement('canvas')
  dstCanvas.width = outWidth
  dstCanvas.height = outHeight
  const dstCtx = dstCanvas.getContext('2d')!
  const dstData = dstCtx.createImageData(outWidth, outHeight)

  const dstCorners: [Point2D, Point2D, Point2D, Point2D] = [
    { x: 0, y: 0 },
    { x: outWidth - 1, y: 0 },
    { x: outWidth - 1, y: outHeight - 1 },
    { x: 0, y: outHeight - 1 },
  ]

  const H = computeHomography(dstCorners, corners)

  for (let y = 0; y < outHeight; y++) {
    for (let x = 0; x < outWidth; x++) {
      const denom = H[6] * x + H[7] * y + H[8]
      const u = (H[0] * x + H[1] * y + H[2]) / denom
      const v = (H[3] * x + H[4] * y + H[5]) / denom

      const x0 = Math.floor(u)
      const y0 = Math.floor(v)
      const dx = u - x0
      const dy = v - y0

      const dstIdx = (y * outWidth + x) * 4

      if (x0 >= 0 && x0 < sw - 1 && y0 >= 0 && y0 < sh - 1) {
        const i00 = (y0 * sw + x0) * 4
        const i10 = (y0 * sw + x0 + 1) * 4
        const i01 = ((y0 + 1) * sw + x0) * 4
        const i11 = ((y0 + 1) * sw + x0 + 1) * 4

        for (let c = 0; c < 3; c++) {
          const top = srcData.data[i00 + c] * (1 - dx) + srcData.data[i10 + c] * dx
          const bot = srcData.data[i01 + c] * (1 - dx) + srcData.data[i11 + c] * dx
          dstData.data[dstIdx + c] = Math.round(top * (1 - dy) + bot * dy)
        }
        dstData.data[dstIdx + 3] = 255
      } else {
        dstData.data[dstIdx] = 240
        dstData.data[dstIdx + 1] = 236
        dstData.data[dstIdx + 2] = 228
        dstData.data[dstIdx + 3] = 255
      }
    }
  }

  dstCtx.putImageData(dstData, 0, 0)
  return dstCanvas.toDataURL('image/jpeg', 0.9)
}

/**
 * Compresses an uploaded image file to a clean JPEG/PNG data URL so it saves
 * smoothly in both localStorage fallback and Supabase Storage.
 */
export function compressImageFile(
  file: File,
  maxDimension = 1200,
  quality = 0.85
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Imagem inválida.'))
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height))
        const w = Math.round(img.width * scale)
        const h = Math.round(img.height * scale)
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')!
        ctx.drawImage(img, 0, 0, w, h)
        const isPng = file.type === 'image/png'
        resolve(
          isPng
            ? canvas.toDataURL('image/png')
            : canvas.toDataURL('image/jpeg', quality)
        )
      }
      img.src = reader.result as string
    }
    reader.readAsDataURL(file)
  })
}
