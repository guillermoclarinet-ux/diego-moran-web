'use client';

import Image from 'next/image';
import { useState } from 'react';
import { FaYoutube } from 'react-icons/fa6';
import { LuPlay } from 'react-icons/lu';
import { cn } from '@/lib/cn';

type LazyYouTubeProps = {
  youtubeId: string;
  /** Miniatura oficial del video en /public/images/videos (opcional). */
  thumbnailSrc?: string | null;
  title: string;
  subtitle: string;
  playLabel: string;
  iframeTitle: string;
  comingSoonLabel: string;
  comingSoonDescription: string;
  privacyNote: string;
  className?: string;
};

/**
 * Reproductor de YouTube con carga diferida y sin cookies hasta que la persona
 * pulsa "Reproducir". Si el ID está vacío o no es válido, muestra una tarjeta
 * de "Muy pronto" con diseño propio.
 */
export function LazyYouTube({
  youtubeId,
  thumbnailSrc,
  title,
  subtitle,
  playLabel,
  iframeTitle,
  comingSoonLabel,
  comingSoonDescription,
  privacyNote,
  className,
}: LazyYouTubeProps) {
  const [active, setActive] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);

  const cleanId = youtubeId.trim();
  const safeId = /^[A-Za-z0-9_-]{11}$/.test(cleanId) ? cleanId : '';

  if (!safeId) {
    return (
      <article
        className={cn(
          'art-base art-night relative aspect-video overflow-hidden rounded-3xl border border-white/10',
          className,
        )}
      >
        <div className="pattern-rays absolute inset-0 opacity-60" aria-hidden="true" />
        <FaYoutube
          aria-hidden="true"
          className="absolute -right-5 -bottom-8 h-44 w-44 text-white/[0.06] sm:h-56 sm:w-56"
        />

        <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-8">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-gold/35 bg-ink/55 px-4 py-2 text-[0.64rem] font-extrabold uppercase tracking-[0.18em] text-gold backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            {comingSoonLabel}
          </span>

          <div>
            <p className="text-[0.66rem] font-bold uppercase tracking-[0.2em] text-gold/85">
              {subtitle}
            </p>
            <h3 className="mt-2 font-display text-4xl leading-none tracking-[0.03em] text-cream sm:text-5xl">
              {title}
            </h3>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-sand">
              {comingSoonDescription}
            </p>
          </div>
        </div>
      </article>
    );
  }

  if (active) {
    return (
      <div
        className={cn(
          'relative aspect-video overflow-hidden rounded-3xl border border-gold/30 bg-black shadow-[0_35px_70px_-35px_rgba(0,0,0,0.9)]',
          className,
        )}
      >
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${safeId}?autoplay=1&rel=0&modestbranding=1`}
          title={iframeTitle}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    );
  }

  return (
    <article
      className={cn(
        'art-base art-red group relative aspect-video overflow-hidden rounded-3xl border border-white/10 transition duration-500 hover:border-gold/40',
        className,
      )}
    >
      {thumbnailSrc && !thumbFailed ? (
        <>
          <Image
            src={thumbnailSrc}
            alt=""
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            onError={() => setThumbFailed(true)}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/25"
          />
        </>
      ) : (
        <>
          <div className="pattern-grid absolute inset-0 opacity-50" aria-hidden="true" />
          <div
            aria-hidden="true"
            className="absolute -right-12 -bottom-20 h-64 w-64 rounded-full border border-white/10 bg-black/20"
          />
          <FaYoutube
            aria-hidden="true"
            className="absolute -right-4 -bottom-6 h-40 w-40 text-white/[0.08] sm:h-52 sm:w-52"
          />
        </>
      )}

      <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-8">
        <p className="inline-flex w-fit items-center rounded-full border border-gold/35 bg-ink/65 px-3.5 py-1.5 text-[0.64rem] font-extrabold uppercase tracking-[0.18em] text-gold-soft backdrop-blur">
          {subtitle}
        </p>

        <div className="flex items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-4xl leading-none tracking-[0.03em] text-cream drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)] sm:text-5xl">
              {title}
            </h3>
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-cream/80">{privacyNote}</p>
          </div>

          <button
            type="button"
            onClick={() => setActive(true)}
            aria-label={playLabel}
            className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-gold text-ink shadow-[0_18px_40px_-12px_rgba(0,0,0,0.8)] transition duration-300 group-hover:scale-105 group-hover:bg-gold-soft sm:h-20 sm:w-20"
          >
            <LuPlay aria-hidden="true" className="ml-1 h-7 w-7 fill-current sm:h-8 sm:w-8" />
          </button>
        </div>
      </div>
    </article>
  );
}
