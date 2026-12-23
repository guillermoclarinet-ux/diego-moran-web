'use client';

import Image from 'next/image';
import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

type OfficialPhotoProps = {
  /** Ruta pública de la foto oficial. Si es null se muestra el marcador de diseño. */
  src: string | null;
  alt: string;
  className?: string;
  imageClassName?: string;
  sizes?: string;
  preload?: boolean;
  children: ReactNode;
};

/**
 * Muestra una foto oficial cuando existe en /public y, si falta o falla,
 * presenta el marcador de diseño propio (children) sin romper la página.
 */
export function OfficialPhoto({
  src,
  alt,
  className,
  imageClassName,
  sizes = '100vw',
  preload = false,
  children,
}: OfficialPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <div className={cn('relative overflow-hidden', className)}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          preload={preload}
          className={cn('object-cover', imageClassName)}
          onError={() => setFailed(true)}
        />
      </div>
    );
  }

  return <div className={className}>{children}</div>;
}
