import { OfficialPhoto } from '@/components/ui/OfficialPhoto';
import type { Release } from '@/data/artist';
import { cn } from '@/lib/cn';

const vinylStyle = {
  background:
    'repeating-radial-gradient(circle at center, #1d1416 0px, #1d1416 3px, #2c1e21 4px, #130c0e 6px)',
};

type ReleaseCoverProps = {
  release: Release;
  pendingLabel: string;
  className?: string;
  sizes?: string;
};

/**
 * Portada de un lanzamiento. Si release.coverImage tiene una ruta oficial,
 * se muestra la imagen; si no, se crea una portada tipográfica propia.
 */
export function ReleaseCover({
  release,
  pendingLabel,
  className,
  sizes = '(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 92vw',
}: ReleaseCoverProps) {
  const lightTone = release.tone === 'gold';
  const textColor = lightTone ? 'text-ink' : 'text-cream';
  const subtleColor = lightTone ? 'text-ink/70' : 'text-cream/70';
  const alt = `${release.title} (${release.year}) — Diego Morán`;

  return (
    <div
      className={cn(
        'group relative aspect-square overflow-hidden rounded-2xl border border-white/10',
        className,
      )}
    >
      <div className="absolute inset-0">
        <OfficialPhoto
          src={release.coverImage}
          alt={alt}
          className="h-full w-full"
          sizes={sizes}
          imageClassName="transition-transform duration-700 group-hover:scale-[1.04]"
        >
          <div
            className={cn('art-base absolute inset-0', `art-${release.tone}`)}
            role="img"
            aria-label={`${alt}. ${pendingLabel}`}
          >
            <div className="pattern-rays absolute inset-0 opacity-70" aria-hidden="true" />

            <div
              aria-hidden="true"
              className="absolute -right-14 -bottom-16 h-56 w-56 rounded-full border border-white/15 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.75)] opacity-90 transition-transform duration-700 group-hover:rotate-12"
              style={vinylStyle}
            >
              <div className="absolute inset-[34%] rounded-full bg-gradient-to-br from-gold via-red to-red-dark" />
              <div className="absolute inset-[46%] rounded-full bg-ink" />
            </div>

            <div
              aria-hidden="true"
              className={cn(
                'absolute top-5 left-5 text-[0.58rem] font-extrabold uppercase tracking-[0.22em]',
                subtleColor,
              )}
            >
              Diego Morán
            </div>

            <div className="absolute inset-x-5 top-1/2 -translate-y-1/2">
              <p
                className={cn(
                  'font-display text-[clamp(2.2rem,5vw,3.4rem)] leading-[0.9] tracking-[0.02em]',
                  textColor,
                )}
              >
                {release.title}
              </p>
            </div>

            <div
              className={cn(
                'absolute inset-x-5 bottom-5 flex items-end justify-between gap-3 text-[0.62rem] font-bold uppercase tracking-[0.16em]',
                subtleColor,
              )}
            >
              <span className="max-w-[70%] leading-snug">{pendingLabel}</span>
              <span className={cn('font-display text-2xl leading-none tracking-[0.08em]', textColor)}>
                {release.year}
              </span>
            </div>
          </div>
        </OfficialPhoto>
      </div>
    </div>
  );
}
