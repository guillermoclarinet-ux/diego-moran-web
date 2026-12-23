import { releases } from '@/data/artist';
import { siteConfig } from '@/data/site';
import type { AppLocale } from '@/types/content';
import { siteUrl } from '@/lib/seo';

type ArtistJsonLdProps = {
  locale: AppLocale;
};

/**
 * Datos estructurados schema.org MusicGroup con la información confirmada
 * del artista, sus álbumes recientes y sus perfiles oficiales.
 */
export function ArtistJsonLd({ locale }: ArtistJsonLdProps) {
  const description =
    locale === 'es'
      ? 'Diego Morán, El Bravo de la Salsa Colombiana, es un cantante de salsa nacido en Barranquilla, Colombia. Inició su carrera a mediados de los 90 con Los Tímidos y ha participado en The Latin Brothers, Fruko y sus Tesos, Grupo Galé, Los Titanes y Juventino Ojito y su Son Mocaná, entre otros.'
      : 'Diego Morán, El Bravo de la Salsa Colombiana, is a salsa singer born in Barranquilla, Colombia. He began his career in the mid-1990s with Los Tímidos and has performed with The Latin Brothers, Fruko y sus Tesos, Grupo Galé, Los Titanes and Juventino Ojito y su Son Mocaná, among others.';

  const data = {
    '@context': 'https://schema.org',
    '@type': 'MusicGroup',
    '@id': `${siteUrl}/#artist`,
    name: 'Diego Morán',
    alternateName: [siteConfig.nickname, siteConfig.fullName],
    description,
    url: siteUrl,
    genre: ['Salsa', 'Salsa colombiana'],
    foundingLocation: {
      '@type': 'Place',
      name: 'Barranquilla',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Barranquilla',
        addressCountry: 'CO',
      },
    },
    member: {
      '@type': 'Person',
      name: siteConfig.fullName,
    },
    sameAs: siteConfig.socials.map((social) => social.href),
    image: `${siteUrl}/api/og?locale=${locale}`,
    album: releases.map((release) => ({
      '@type': 'MusicAlbum',
      name: release.title,
      datePublished: String(release.year),
      byArtist: { '@id': `${siteUrl}/#artist` },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}
