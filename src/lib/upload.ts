import path from 'path'
import fs from 'fs'

export const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads')

export function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

export function getUploadPath(type: 'books' | 'covers' | 'videos' | 'categories' | 'avatars') {
  const dir = path.join(UPLOAD_DIR, type)
  ensureDir(dir)
  return dir
}

export function deleteFile(filePath: string) {
  try {
    const fullPath = path.join(process.cwd(), 'public', filePath)
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath)
    }
  } catch (error) {
    console.error('Error deleting file:', error)
  }
}

export function getFileUrl(filePath: string) {
  if (!filePath) return null
  if (filePath.startsWith('http')) return filePath
  return `/${filePath.replace(/^\//, '')}`
}

export const MAX_FILE_SIZE = 100 * 1024 * 1024 // 100MB
export const MAX_IMAGE_SIZE = 10 * 1024 * 1024  // 10MB
export const ALLOWED_PDF_TYPES = ['application/pdf']
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
export const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/ogg']
