import { useState } from 'react'

export interface SafeImageProps {
  src?: string | null
  alt: string
  className?: string
  onLoadError?: () => void
}

export function SafeImage({ src, alt, className, onLoadError }: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  if (!src || failedSrc === src) {
    return null
  }

  return (
    <img
      className={['safe-image', className ?? ''].filter(Boolean).join(' ')}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => {
        setFailedSrc(src)
        onLoadError?.()
      }}
    />
  )
}