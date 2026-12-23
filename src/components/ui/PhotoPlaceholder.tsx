import { cn } from '@/lib/cn';
import type { ArtTone } from '@/types/content';

type PhotoPlaceholderProps = {
  tone?: ArtTone;
  variant?: 'hero' | 'portrait' | 'gallery' | 'banner';
  label?: string;
  ariaLabel?: string;
  monogram?: string;
  className?: string;
  showBorder?: boolean;
};

const vinylStyle = {
  background:
    'repeating-radial-gradient(circle at center, #1d1416 0px, #1d1416 3px, #2c1e21 4px, #130c0e 6px)',
};

/**
 * Marcador de diseño propio para los espacios reservados a fotografía oficial.
 * No utiliza imágenes de terceros.
 */
export function PhotoPlaceholder({
  tone = 'red',
  variant = 'hero',
  label,
  ariaLabel,
  monogram = 'DM',
  className,
  showBorder = true,
}: PhotoPlaceholderProps) {
  const isLarge = variant === 'hero' || variant === 'banner';
  const monogramColor =
    tone === 'ivory' || tone === 'gold' ? 'text-red-dark/80' : 'text-cream/90';

  return (
    <div
      className={cn('art-base', `art-${tone}`, className)}
      role="img"
      aria-label={ariaLabel ?? label ?? 'Diego Morán'}
    >
      <div className="pattern-rays absolute inset-0 opacity-70" aria-hidden="true" />

      {showBorder && (
        <div
          className="absolute inset-4 rounded-[1.6rem] border border-white/20 sm:inset-5 sm:rounded-[2rem]"
          aria-hidden="true"
        />
      )}

      {/* Disco de vinilo decorativo */}
      <div
        className={cn(
          'absolute rounded-full border border-white/10 shadow-[0_35px_80px_-20px_rgba(0,0,0,0.8)]',
          variant === 'hero'
            ? '-right-20 top-14 h-[22rem] w-[22rem] sm:-right-24 sm:h-[30rem] sm:w-[30rem] lg:-right-28 lg:top-12'
            : variant === 'banner'
              ? '-right-20 top-1/2 h-[26rem] w-[26rem] -translate-y-1/2 opacity-80'
              : '-right-12 -top-14 h-56 w-56 opacity-80',
        )}
        style={vinylStyle}
        aria-hidden="true"
      >
        <div className="absolute inset-[38%] rounded-full border border-gold/40 bg-gradient-to-br from-gold via-red to-red-dark shadow-inner" />
        <div className="absolute inset-[48%] rounded-full bg-ink" />
      </div>

      {/* Monograma central */}
      <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
        <span
          className={cn(
            'font-display leading-none drop-shadow-[0_20px_45px_rgba(0,0,0,0.5)]',
            monogramColor,
            variant === 'hero'
              ? 'text-[clamp(11rem,30vw,22rem)] lg:text-[clamp(15rem,24vw,23rem)]'
              : variant === 'banner'
                ? 'text-[clamp(9rem,22vw,15rem)] -translate-x-[18%]'
                : 'text-[clamp(7rem,18vw,12rem)]',
          )}
        >
          {monogram}
        </span>
      </div>

      {/* Línea decorativa inferior */}
      <div
        className={cn(
          'absolute left-6 right-6 flex items-end justify-between gap-4 sm:left-8 sm:right-8',
          variant === 'banner' ? 'bottom-7' : 'bottom-7 sm:bottom-9',
        )}
        aria-hidden="true"
      >
        {label ? (
          <span className="inline-flex max-w-[85%] items-center gap-2 rounded-full border border-white/25 bg-ink/65 px-4 py-2 text-[0.62rem] font-extrabold uppercase tracking-[0.18em] text-cream backdrop-blur-md sm:text-[0.68rem]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
            {label}
          </span>
        ) : (
          <span />
        )}

        {isLarge && (
          <span className="hidden items-end gap-1 text-gold sm:flex" aria-hidden="true">
            <span className="eq-bar h-5" />
            <span className="eq-bar h-8" />
            <span className="eq-bar h-4" />
            <span className="eq-bar h-7" />
            <span className="eq-bar h-6" />
          </span>
        )}
      </div>
    </div>
  );
}
