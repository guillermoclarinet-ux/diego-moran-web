import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type PageHeroProps = {
  eyebrow: string;
  title: string;
  lead: string;
  children?: ReactNode;
  className?: string;
};

/** Cabecera reutilizable para las páginas internas. */
export function PageHero({ eyebrow, title, lead, children, className }: PageHeroProps) {
  return (
    <section
      className={cn(
        'warm-stage relative overflow-hidden border-b border-white/10',
        className,
      )}
    >
      <div aria-hidden="true" className="pattern-grid absolute inset-0 opacity-35" />
      <div
        aria-hidden="true"
        className="absolute -top-24 right-[-6rem] h-80 w-80 rounded-full bg-red/20 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-40 left-1/3 h-72 w-72 rounded-full bg-gold/10 blur-[110px]"
      />

      <div className="container-site relative py-16 sm:py-20 lg:py-24">
        <p className="eyebrow animate-fade-up">{eyebrow}</p>
        <h1 className="display-title mt-5 max-w-5xl animate-fade-up text-[clamp(3.4rem,9vw,7.2rem)] delay-100">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl animate-fade-up text-base leading-relaxed text-sand delay-200 sm:text-lg">
          {lead}
        </p>
        {children ? (
          <div className="mt-8 animate-fade-up delay-300">{children}</div>
        ) : null}
      </div>
    </section>
  );
}
