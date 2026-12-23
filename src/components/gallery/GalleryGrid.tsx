import { getTranslations } from 'next-intl/server';
import { OfficialPhoto } from '@/components/ui/OfficialPhoto';
import { PhotoPlaceholder } from '@/components/ui/PhotoPlaceholder';
import { gallery } from '@/data/gallery';
import { cn } from '@/lib/cn';
import type { AppLocale } from '@/types/content';
import { pickLocalized } from '@/types/content';

type GalleryGridProps = {
  locale: AppLocale;
  limit?: number;
  columnsClassName?: string;
  className?: string;
};

const aspectClasses: Record<(typeof gallery)[number]['shape'], string> = {
  tall: 'aspect-[3/4]',
  wide: 'aspect-[4/3]',
  square: 'aspect-square',
};

/**
 * Galería tipo mosaico. Usa las fotos oficiales definidas en src/data/gallery.ts
 * y, mientras falten, muestra marcadores de diseño propio.
 */
export async function GalleryGrid({
  locale,
  limit,
  columnsClassName = 'sm:columns-2 lg:columns-3',
  className,
}: GalleryGridProps) {
  const t = await getTranslations({ locale, namespace: 'gallery' });
  const items = typeof limit === 'number' ? gallery.slice(0, limit) : gallery;

  return (
    <div className={cn('columns-1 gap-5', columnsClassName, className)}>
      {items.map((item, index) => {
        const caption = pickLocalized(item.caption, locale);
        const alt = pickLocalized(item.alt, locale);

        return (
          <figure
            key={item.id}
            className="group relative mb-5 break-inside-avoid overflow-hidden rounded-3xl border border-white/10 bg-coal shadow-[0_30px_60px_-40px_rgba(0,0,0,0.95)]"
          >
            <OfficialPhoto
              src={item.image}
              alt={alt}
              className={cn('w-full', aspectClasses[item.shape])}
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              imageClassName="transition-transform duration-700 group-hover:scale-[1.04]"
            >
              <PhotoPlaceholder
                tone={item.tone}
                variant="gallery"
                label={t('pending')}
                ariaLabel={alt}
                monogram="DM"
                className="h-full w-full"
              />
            </OfficialPhoto>

            <figcaption className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 bg-gradient-to-b from-black/60 to-transparent p-5">
              <span className="text-sm font-bold text-cream drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
                {caption}
              </span>
              <span
                aria-hidden="true"
                className="font-display text-xl leading-none text-gold/85"
              >
                {String(index + 1).padStart(2, '0')}
              </span>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
