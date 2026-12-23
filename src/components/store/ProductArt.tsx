import type { ProductKind } from '@/data/products';
import { cn } from '@/lib/cn';
import type { ArtTone } from '@/types/content';

type ProductArtProps = {
  kind: ProductKind;
  tone: ArtTone;
  /** Nombre accesible de la ilustración (normalmente el nombre del producto). */
  label: string;
  /** Etiqueta visible, por ejemplo "Producto de ejemplo". */
  tag?: string;
  className?: string;
};

const toneClass: Record<ArtTone, string> = {
  red: 'art-red',
  gold: 'art-gold',
  wine: 'art-wine',
  night: 'art-night',
  ember: 'art-ember',
  ivory: 'art-ivory',
};

/**
 * Ilustración gráfica propia para cada producto de ejemplo (camiseta, gorra,
 * CD o álbum digital). No usa fotos ni diseños de terceros; si el producto
 * tiene una imagen oficial, la ficha muestra esa imagen en su lugar.
 */
export function ProductArt({ kind, tone, label, tag, className }: ProductArtProps) {
  const light = tone === 'gold' || tone === 'ivory';
  const silhouette = light ? '#2b0a0f' : '#f8f1e7';
  const detail = light ? 'rgba(247, 217, 146, 0.65)' : 'rgba(23, 16, 18, 0.45)';
  const print = light ? '#e9b64d' : tone === 'red' ? '#c91426' : '#e9b64d';
  const digitalAccent = light ? '#c91426' : '#e9b64d';
  const digitalTriangle = light ? '#f8f1e7' : '#171012';

  return (
    <div
      className={cn('art-base', toneClass[tone], 'select-none', className)}
      role="img"
      aria-label={label}
    >
      <div aria-hidden="true" className="pattern-rays absolute inset-0 opacity-40" />
      <div aria-hidden="true" className="absolute inset-0 grid place-items-center">
        <div className="relative grid aspect-square w-[68%] place-items-center">
          <span className="absolute inset-0 rounded-full border border-white/25 bg-white/[0.08] shadow-[inset_0_0_50px_rgba(0,0,0,0.25)]" />
          <span className="spin-slow absolute -inset-[8%] rounded-full border border-dashed border-white/20" />

          <svg
            viewBox="0 0 200 200"
            aria-hidden="true"
            focusable="false"
            className="relative h-[74%] w-[74%] drop-shadow-[0_18px_24px_rgba(0,0,0,0.45)]"
          >
            {kind === 'tshirt' && (
              <g>
                <path
                  d="M63 36 L88 27 C93 38 107 38 112 27 L137 36 L170 62 L152 86 L138 73 L138 168 C120 173 80 173 62 168 L62 73 L48 86 L30 62 Z"
                  fill={silhouette}
                />
                <path
                  d="M88 27 C93 38 107 38 112 27"
                  fill="none"
                  stroke={detail}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M62 76 L62 166 M138 76 L138 166"
                  fill="none"
                  stroke={detail}
                  strokeWidth="2"
                />
                <circle cx="100" cy="101" r="24" fill={print} />
                <text
                  x="100"
                  y="109"
                  textAnchor="middle"
                  fontFamily="Arial Black, Arial, sans-serif"
                  fontWeight="900"
                  fontSize="20"
                  fill={silhouette}
                >
                  DM
                </text>
                <text
                  x="100"
                  y="145"
                  textAnchor="middle"
                  fontFamily="Arial, sans-serif"
                  fontWeight="700"
                  fontSize="8"
                  letterSpacing="1.7"
                  fill={print}
                >
                  EL SALSERO
                </text>
                <rect x="78" y="152" width="44" height="2.5" rx="1.25" fill={print} opacity="0.85" />
              </g>
            )}

            {kind === 'cap' && (
              <g>
                <path
                  d="M40 118 C40 64 66 44 100 44 C134 44 160 64 160 118 Z"
                  fill={silhouette}
                />
                <path
                  d="M160 104 C188 102 198 114 192 124 C178 137 146 130 122 124 L122 114 Z"
                  fill={silhouette}
                />
                <path
                  d="M160 104 C188 102 198 114 192 124 C178 137 146 130 122 124"
                  fill="none"
                  stroke={detail}
                  strokeWidth="2.5"
                />
                <path
                  d="M100 44 C84 62 78 88 80 118 M100 44 C116 62 122 88 120 118"
                  fill="none"
                  stroke={detail}
                  strokeWidth="2.2"
                />
                <circle cx="100" cy="44" r="5" fill={silhouette} />
                <text
                  x="100"
                  y="104"
                  textAnchor="middle"
                  fontFamily="Arial Black, Arial, sans-serif"
                  fontWeight="900"
                  fontSize="28"
                  fill={print}
                >
                  DM
                </text>
                <rect x="78" y="111" width="44" height="2.5" rx="1.25" fill={print} opacity="0.85" />
              </g>
            )}

            {kind === 'cd' && (
              <g>
                <rect
                  x="22"
                  y="22"
                  width="156"
                  height="156"
                  rx="18"
                  fill="rgba(255,255,255,0.10)"
                  stroke="rgba(255,255,255,0.4)"
                  strokeWidth="3"
                />
                <circle cx="100" cy="100" r="66" fill="#ecdfcf" />
                <circle cx="100" cy="100" r="65" fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth="2" />
                <path d="M100 100 L100 34 A66 66 0 0 1 146.7 53.3 Z" fill="#e9b64d" opacity="0.92" />
                <path d="M100 100 L34 100 A66 66 0 0 0 53.3 146.7 Z" fill="#c91426" opacity="0.78" />
                <path d="M100 100 L166 100 A66 66 0 0 1 146.7 146.7 Z" fill="#ffffff" opacity="0.55" />
                <circle cx="100" cy="100" r="46" fill="none" stroke="rgba(0,0,0,0.22)" strokeWidth="1.5" />
                <circle cx="100" cy="100" r="18" fill="#171012" />
                <circle cx="100" cy="100" r="9" fill="none" stroke="#ecdfcf" strokeWidth="2" opacity="0.8" />
              </g>
            )}

            {kind === 'digital' && (
              <g>
                <rect x="50" y="32" width="100" height="136" rx="20" fill="#f8f1e7" />
                <rect
                  x="50"
                  y="32"
                  width="100"
                  height="136"
                  rx="20"
                  fill="none"
                  stroke="rgba(0,0,0,0.22)"
                  strokeWidth="2"
                />
                <circle cx="100" cy="86" r="25" fill={digitalAccent} />
                <path d="M92 74 L114 86 L92 98 Z" fill={digitalTriangle} />
                {[
                  [68, 10],
                  [76, 18],
                  [84, 26],
                  [92, 16],
                  [100, 24],
                  [108, 12],
                  [116, 20],
                  [124, 14],
                  [132, 8],
                ].map(([x, height]) => (
                  <rect
                    key={x}
                    x={x}
                    y={146 - height}
                    width="5"
                    height={height}
                    rx="2.5"
                    fill={digitalAccent}
                    opacity="0.9"
                  />
                ))}
              </g>
            )}
          </svg>
        </div>
      </div>

      <span
        aria-hidden="true"
        className="absolute top-4 left-4 grid h-10 w-10 place-items-center rounded-full border border-gold/60 bg-ink/75 font-display text-xl leading-none tracking-[0.04em] text-gold backdrop-blur sm:top-5 sm:left-5"
      >
        DM
      </span>

      {tag ? (
        <span className="absolute top-4 right-4 max-w-[62%] rounded-full border border-white/25 bg-ink/70 px-2.5 py-1.5 text-[0.52rem] leading-none font-extrabold tracking-[0.16em] text-cream uppercase backdrop-blur sm:top-5 sm:right-5 sm:text-[0.56rem]">
          {tag}
        </span>
      ) : null}

      <span
        aria-hidden="true"
        className="absolute inset-x-6 bottom-5 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent"
      />
    </div>
  );
}
