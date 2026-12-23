'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { LuMenu, LuShoppingBag, LuX } from 'react-icons/lu';
import { Link, usePathname } from '@/i18n/navigation';
import { useCart } from '@/lib/cart-store';
import { cn } from '@/lib/cn';
import { LanguageSwitcher } from './LanguageSwitcher';

const navItems = [
  { href: '/', key: 'home' },
  { href: '/biografia', key: 'biography' },
  { href: '/musica', key: 'music' },
  { href: '/videos', key: 'videos' },
  { href: '/tienda', key: 'store' },
  { href: '/galeria', key: 'gallery' },
  { href: '/contacto', key: 'booking' },
] as const;

export function Header() {
  const t = useTranslations('nav');
  const tCommon = useTranslations('common');
  const pathname = usePathname();
  const cart = useCart();

  // Guardamos la ruta en la que se abrió el menú: si la ruta cambia, se cierra solo.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const menuOpen = openPath === pathname;

  useEffect(() => {
    if (!menuOpen) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpenPath(null);
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  function isActive(href: string): boolean {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const cartCount = cart.ready ? cart.count : 0;
  const cartLabel = cartCount > 0 ? `${t('cart')} (${cartCount})` : t('cart');

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink/90 backdrop-blur-xl">
      <div className="h-[3px] w-full bg-gradient-to-r from-red via-gold to-red" aria-hidden="true" />

      <div className="container-site flex h-[4.75rem] items-center justify-between gap-3">
        <Link
          href="/"
          aria-label={`Diego Morán — ${t('home')}`}
          className="group flex min-h-12 shrink-0 items-center gap-3"
        >
          <span className="grid h-11 w-11 place-items-center rounded-full border border-gold/60 bg-gradient-to-br from-red to-red-dark font-display text-2xl leading-none text-cream shadow-[0_0_28px_-8px_rgba(201,20,38,0.9)] transition-transform duration-300 group-hover:scale-105">
            DM
          </span>
          <span className="leading-none">
            <span className="block font-display text-[1.65rem] tracking-[0.08em] text-cream">
              Diego Morán
            </span>
            <span className="mt-0.5 block text-[0.56rem] font-bold uppercase tracking-[0.24em] text-gold">
              El Salsero Colombiano
            </span>
          </span>
        </Link>

        <nav aria-label={tCommon('mainNav')} className="hidden xl:block">
          <ul className="flex items-center gap-5 2xl:gap-7">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative inline-flex min-h-11 items-center text-[0.76rem] font-extrabold uppercase tracking-[0.12em] transition-colors duration-200',
                      active ? 'text-gold' : 'text-cream/80 hover:text-cream',
                    )}
                  >
                    {t(item.key)}
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute inset-x-0 -bottom-0.5 h-0.5 origin-left rounded-full bg-gold transition-transform duration-300',
                        active ? 'scale-x-100' : 'scale-x-0',
                      )}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <LanguageSwitcher />

          <Link
            href="/tienda/carrito"
            aria-label={cartLabel}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-cream transition hover:border-gold hover:text-gold"
          >
            <LuShoppingBag aria-hidden="true" className="h-5 w-5" />
            {cartCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[0.66rem] font-extrabold leading-none text-ink"
              >
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setOpenPath(menuOpen ? null : pathname)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? tCommon('closeMenu') : tCommon('openMenu')}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-cream transition hover:border-gold hover:text-gold xl:hidden"
          >
            {menuOpen ? (
              <LuX aria-hidden="true" className="h-5 w-5" />
            ) : (
              <LuMenu aria-hidden="true" className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full max-h-[calc(100svh-4.75rem)] overflow-y-auto border-b border-white/10 bg-coal/98 shadow-[0_35px_80px_rgba(0,0,0,0.65)] backdrop-blur-xl xl:hidden"
        >
          <nav aria-label={tCommon('mobileNav')} className="container-site py-6">
            <ul className="divide-y divide-white/10">
              {navItems.map((item, index) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpenPath(null)}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex min-h-14 items-center justify-between gap-4 py-3 font-display text-3xl tracking-[0.04em] transition-colors',
                        active ? 'text-gold' : 'text-cream hover:text-gold-soft',
                      )}
                    >
                      <span>{t(item.key)}</span>
                      <span
                        aria-hidden="true"
                        className="font-sans text-[0.65rem] font-bold tracking-[0.2em] text-sand/50"
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/contacto" onClick={() => setOpenPath(null)} className="btn-gold flex-1">
                {tCommon('hire')}
              </Link>
              <Link href="/musica" onClick={() => setOpenPath(null)} className="btn-outline flex-1">
                {tCommon('listen')}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
