import sharp from 'sharp'

// Read the actual Marcus Vance logo PNG
const logoPath = './public/logo.png'

// Get logo metadata to know its dimensions
const meta = await sharp(logoPath).metadata()
console.log(`Logo size: ${meta.width}x${meta.height}`)

const SIZE = 1024
const BG = { r: 10, g: 10, b: 10, alpha: 1 }

// Create dark square background
async function darkSquare(size) {
  return sharp({
    create: { width: size, height: size, channels: 4, background: BG }
  }).png().toBuffer()
}

// Logo composited on dark square — centered with padding
async function logoOnDark(outputPath, size, logoPct = 0.72) {
  const logoSize = Math.round(size * logoPct)
  const logoResized = await sharp(logoPath)
    .resize(logoSize, logoSize, { fit: 'inside', withoutEnlargement: false })
    .toBuffer()
  const bg = await darkSquare(size)
  // Get actual resized dimensions
  const resizedMeta = await sharp(logoResized).metadata()
  const left = Math.round((size - resizedMeta.width) / 2)
  const top = Math.round((size - resizedMeta.height) / 2)
  await sharp(bg)
    .composite([{ input: logoResized, left, top }])
    .png()
    .toFile(outputPath)
  console.log(`✓ ${outputPath}`)
}

// Main icon + splash (full logo centered)
await logoOnDark('../centurion-mobile/assets/icon.png', SIZE, 0.72)
await logoOnDark('../centurion-mobile/assets/splash-icon.png', SIZE, 0.72)
await logoOnDark('../centurion-mobile/assets/favicon.png', 48, 1.0)

// Android adaptive foreground — logo on transparent bg
const logoSize = Math.round(SIZE * 0.72)
const logoResized = await sharp(logoPath)
  .resize(logoSize, logoSize, { fit: 'inside' })
  .toBuffer()
const resizedMeta = await sharp(logoResized).metadata()
const left = Math.round((SIZE - resizedMeta.width) / 2)
const top = Math.round((SIZE - resizedMeta.height) / 2)
await sharp({ create: { width: SIZE, height: SIZE, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .png()
  .composite([{ input: logoResized, left, top }])
  .toFile('../centurion-mobile/assets/android-icon-foreground.png')
console.log('✓ android-icon-foreground.png')

// Android background — solid dark
await sharp({ create: { width: SIZE, height: SIZE, channels: 4, background: BG } })
  .png()
  .toFile('../centurion-mobile/assets/android-icon-background.png')
console.log('✓ android-icon-background.png')

// Android monochrome — white version of logo on transparent
const logoWhite = await sharp(logoPath)
  .resize(logoSize, logoSize, { fit: 'inside' })
  .greyscale()
  .normalise()
  .toBuffer()
await sharp({ create: { width: SIZE, height: SIZE, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .png()
  .composite([{ input: logoWhite, left, top }])
  .toFile('../centurion-mobile/assets/android-icon-monochrome.png')
console.log('✓ android-icon-monochrome.png')

console.log('\nDone!')
