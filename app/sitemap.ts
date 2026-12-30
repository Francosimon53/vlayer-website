import type { MetadataRoute } from 'next';
import { getAllPosts } from '@/lib/blog';

const PAGES = [
  '',
  '/crash-test',
  '/crash-test/ai-receptionists',
  '/crash-test/sample-report',
  '/luz',
  '/luz/es',
  '/scanner',
  '/agencies',
  '/blog',
  '/privacy',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts().map((post) => `/blog/${post.slug}`);
  return [...PAGES, ...posts].map((path) => ({ url: `https://vlayer.app${path}` }));
}
