import { randomUUID } from 'node:crypto'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const supabaseUrl = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '')
const serviceKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'kotobk-files'

if (!supabaseUrl || !serviceKey) {
  throw new Error('Set SUPABASE_URL and SUPABASE_SECRET_KEY before running this migration.')
}

const uploadthingHost = host => host === 'utfs.io' || host.endsWith('.utfs.io') ||
  host === 'ufs.sh' || host.endsWith('.ufs.sh') ||
  host === 'uploadthing.com' || host.endsWith('.uploadthing.com')

function extensionFor(contentType, sourceUrl) {
  const known = {
    'application/pdf': 'pdf',
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
  }
  if (known[contentType]) return known[contentType]
  const ext = new URL(sourceUrl).pathname.split('.').pop()?.toLowerCase()
  return ext && /^[a-z0-9]{1,8}$/.test(ext) ? ext : 'bin'
}

async function migrateAsset(source, folder, isBookFile = false) {
  if (!source || source.startsWith('supabase:') || source.startsWith('/api/media/')) return source
  if (!source.startsWith('https://')) return source
  const sourceUrl = new URL(source.split('#')[0])
  if (sourceUrl.protocol !== 'https:' || !uploadthingHost(sourceUrl.hostname.toLowerCase())) return source

  const download = await fetch(sourceUrl)
  if (!download.ok) throw new Error(`Could not download ${sourceUrl.hostname}: HTTP ${download.status}`)
  const contentType = (download.headers.get('content-type') || 'application/octet-stream').split(';')[0]
  const ext = extensionFor(contentType, sourceUrl)
  const objectKey = `${folder}/${randomUUID()}.${ext}`
  const uploadUrl = `${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${objectKey}`
  const upload = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': contentType,
      'x-upsert': 'false',
    },
    body: await download.arrayBuffer(),
  })
  if (!upload.ok) throw new Error(`Could not upload ${objectKey}: HTTP ${upload.status} ${await upload.text()}`)

  if (isBookFile) {
    const imageFile = contentType.startsWith('image/') || ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)
    return `supabase:${objectKey}${imageFile ? '#image' : ''}`
  }
  return `/api/media/${objectKey.split('/').map(encodeURIComponent).join('/')}`
}

try {
  const books = await prisma.book.findMany({ select: { id: true, pdfFile: true, cover: true } })
  for (const book of books) {
    const pdfFile = await migrateAsset(book.pdfFile, 'books', true)
    const cover = await migrateAsset(book.cover, 'covers')
    if (pdfFile !== book.pdfFile || cover !== book.cover) {
      await prisma.book.update({ where: { id: book.id }, data: { pdfFile, cover } })
      console.log(`Migrated book ${book.id}`)
    }
  }

  const categories = await prisma.category.findMany({ select: { id: true, image: true } })
  for (const category of categories) {
    const image = await migrateAsset(category.image, 'categories')
    if (image !== category.image) {
      await prisma.category.update({ where: { id: category.id }, data: { image } })
      console.log(`Migrated category ${category.id}`)
    }
  }
} finally {
  await prisma.$disconnect()
}
