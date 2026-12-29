import type { Metadata } from 'next';
import { COPY } from './copy';
import { PAGES } from './share';
import type { Lang } from './words';

const SITE = 'https://vlayer.app';

export function luzMetadata(lang: Lang): Metadata {
  const { title, description } = COPY[lang];
  const url = `${SITE}${PAGES[lang]}`;
  return {
    metadataBase: new URL(SITE),
    title: `${title} | vlayer`,
    description,
    alternates: {
      canonical: url,
      languages: { en: `${SITE}${PAGES.en}`, es: `${SITE}${PAGES.es}` },
    },
    openGraph: { title, description, url, siteName: 'vlayer', type: 'website', locale: lang === 'es' ? 'es_US' : 'en_US' },
    twitter: { card: 'summary_large_image', title, description },
  };
}
