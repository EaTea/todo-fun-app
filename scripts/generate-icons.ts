// Rasterizes the app's flat SVG mark (scripts/icon.svg, scripts/icon-maskable.svg)
// to the PNG sizes referenced by manifest.webmanifest and index.html. Run via
// `npm run generate-icons` whenever those source SVGs change — the rendered
// PNGs are checked into public/icons so the production build doesn't need
// sharp (a native binary) at deploy time.
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const scriptsDir = path.dirname(new URL(import.meta.url).pathname)
const outDir = path.resolve(scriptsDir, '../public/icons')
const iconSvg = path.resolve(scriptsDir, 'icon.svg')
const maskableSvg = path.resolve(scriptsDir, 'icon-maskable.svg')

async function renderPng(svgPath: string, size: number, outPath: string): Promise<void> {
  const buffer = await sharp(svgPath).resize(size, size).png().toBuffer()
  await writeFile(outPath, buffer)
  console.log(`wrote ${outPath}`)
}

async function main(): Promise<void> {
  await mkdir(outDir, { recursive: true })
  await renderPng(iconSvg, 192, path.join(outDir, 'icon-192.png'))
  await renderPng(iconSvg, 512, path.join(outDir, 'icon-512.png'))
  await renderPng(maskableSvg, 512, path.join(outDir, 'icon-maskable-512.png'))
}

main().catch((err: unknown) => {
  console.error(err)
  process.exitCode = 1
})
