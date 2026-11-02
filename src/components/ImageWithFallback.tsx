'use client'

import Image from 'next/image'
import { useState, type ReactNode } from 'react'

interface ImageWithFallbackProps {
  src: string
  alt: string
  className?: string
  fallback: ReactNode
}

export default function ImageWithFallback({
  src,
  alt,
  className,
  fallback,
}: ImageWithFallbackProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  if (failedSrc === src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="absolute inset-0 flex items-center justify-center"
      >
        {fallback}
      </div>
    )
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      className={className}
      onError={() => setFailedSrc(src)}
    />
  )
}
