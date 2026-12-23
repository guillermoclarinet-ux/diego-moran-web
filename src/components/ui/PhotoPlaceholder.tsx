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
  /** Estado del disco de vinilo: gira cuando es true y se detiene (en su ángulo) cuando es false. */
  vinylPlaying?: boolean;
  /** Si se define, el disco de vinilo actúa como botón para reproducir o pausar la música. */
  onVinylClick?: () => void;
  /** Etiqueta accesible del botón del vinilo. */
  vinylAriaLabel?: string;
  /** Texto de ayuda (title) del botón del vinilo. */
  vinylTitle?: string;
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
  vinylPlaying,
  onVinylClick,
  vinylAriaLabel,
  vinylTitle,
}: PhotoPlaceholderProps) {
  const isLarge = variant === 'hero' || variant === 'banner';
  const monogramColor =
    tone === 'ivory' || tone === 'gold' ? 'text-red-dark/80' : 'text-cream/90';
  const eqStyle =
    vinylPlaying === undefined
      ? undefined
      : { animationPlayState: vinylPlaying ? ('running' as const) : ('paused' as const) };

  const vinylClassName = cn(
    'absolute rounded-full border border-white/10 shadow-[0_35px_80px_-20px_rgba(0,0,0,0.8)]',
    variant === 'hero'
      ? '-right-20 top-14 h-[22rem] w-[22rem] sm:-right-24 sm:h-[30rem] sm:w-[30rem] lg:-right-28 lg:top-12'
      : variant === 'banner'
        ? '-right-20 top-1/2 h-[26rem] w-[26rem] -translate-y-1/2 opacity-80'
        : '-right-12 -top-14 h-56 w-56 opacity-80',
    variant === 'hero' && 'vinyl-disc',
    variant === 'hero' && vinylPlaying === true && 'is-spinning',
    onVinylClick && 'cursor-pointer transition-[filter] duration-300 hover:brightness-110',
  );

  const vinylContent = (
    <>
      {/* Brillos que evidencian el giro del disco */}
      <span
        className="vinyl-sheen pointer-events-none absolute inset-0 rounded-full"
        aria-hidden="true"
      />
      {/* Marca dorada junto al borde */}
      <span
        className="pointer-events-none absolute top-[6%] left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-gold shadow-[0_0_12px_rgba(233,182,77,0.9)]"
        aria-hidden="true"
      />
      {/* Etiqueta central */}
      <span
        className="pointer-events-none absolute inset-[38%] rounded-full border border-gold/40 bg-gradient-to-br from-gold via-red to-red-dark shadow-inner"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute inset-[48%] rounded-full bg-ink"
        aria-hidden="true"
      />
    </>
  );

  return (
    <div
      className={cn('art-base', `art-${tone}`, className)}
      role={onVinylClick ? 'group' : 'img'}
      aria-label={ariaLabel ?? label ?? 'Diego Morán'}
    >
      <div
        className="pattern-rays pointer-events-none absolute inset-0 opacity-70"
        aria-hidden="true"
      />

      {showBorder && (
        <div
          className="pointer-events-none absolute inset-4 rounded-[1.6rem] border border-white/20 sm:inset-5 sm:rounded-[2rem]"
          aria-hidden="true"
        />
      )}

      {/* Disco de vinilo (gira con la música en el hero) */}
      {onVinylClick ? (
        <button
          type="button"
          onClick={onVinylClick}
          tabIndex={-1}
          aria-label={vinylAriaLabel}
          title={vinylTitle}
          className={vinylClassName}
          style={vinylStyle}
        >
          {vinylContent}
        </button>
      ) : (
        <div className={vinylClassName} style={vinylStyle} aria-hidden="true">
          {vinylContent}
        </div>
      )}

      {/* Monograma central */}
      <div
        className="pointer-events-none absolute inset-0 grid place-items-center"
        aria-hidden="true"
      >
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
          'pointer-events-none absolute right-6 left-6 flex items-end justify-between gap-4 sm:right-8 sm:left-8',
          variant === 'banner' ? 'bottom-7' : 'bottom-7 sm:bottom-9',
        )}
        aria-hidden="true"
      >
        {label ? (
          <span className="inline-flex max-w-[85%] items-center gap-2 rounded-full border border-white/25 bg-ink/65 px-4 py-2 text-[0.62rem] font-extrabold tracking-[0.18em] text-cream uppercase backdrop-blur-md sm:text-[0.68rem]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
            {label}
          </span>
        ) : (
          <span />
        )}

        {isLarge && (
          <span className="hidden items-end gap-1 text-gold sm:flex" aria-hidden="true">
            <span className="eq-bar h-5" style={eqStyle} />
            <span className="eq-bar h-8" style={eqStyle} />
            <span className="eq-bar h-4" style={eqStyle} />
            <span className="eq-bar h-7" style={eqStyle} />
            <span className="eq-bar h-6" style={eqStyle} />
          </span>
        )}
      </div>
    </div>
  );
}
