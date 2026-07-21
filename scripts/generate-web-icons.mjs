import sharp from 'sharp'

const src = 'resources/icon.png'

const sizes = [
  [16, 'public/icons/favicon-16x16.png'],
  [32, 'public/icons/favicon-32x32.png'],
  [96, 'public/icons/favicon-96x96.png'],
  [128, 'public/icons/favicon-128x128.png'],
  [192, 'public/icons/icon-192x192.png'],
  [512, 'public/icons/icon-512x512.png']
]

for (const [size, out] of sizes) {
  await sharp(src).resize(size, size, { fit: 'cover' }).png().toFile(out)
  console.log('ok', out)
}

await sharp(src).resize(32, 32, { fit: 'cover' }).png().toFile('public/favicon.png')
console.log('done')
