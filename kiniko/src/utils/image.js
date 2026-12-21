const MAX_FILE_SIZE = 5 * 1024 * 1024
const MAX_DIMENSION = 960
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']

export const IMAGE_ACCEPT = ACCEPTED_TYPES.join(',')

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Gambar tidak dapat dibaca.'))
    image.src = src
  })
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Gambar tidak dapat dibaca.'))
    reader.readAsDataURL(file)
  })
}

export async function prepareImageFile(file) {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new Error('Format gambar harus PNG, JPG, WEBP, atau GIF.')
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('Ukuran gambar maksimal 5 MB.')
  }

  const original = await readAsDataUrl(file)
  const image = await loadImage(original)
  const scale = Math.min(1, MAX_DIMENSION / Math.max(image.width, image.height))

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  const context = canvas.getContext('2d')
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)

  return canvas.toDataURL('image/jpeg', 0.82)
}
