import { getCollection, type CollectionEntry } from 'astro:content';

export type FeedEntry = CollectionEntry<'docs'> & { slug: string; date: Date };

/** Articles live in docs/feed/*.md and render at /feed/<slug>/ through the docs route. */
export async function getFeed(): Promise<FeedEntry[]> {
  const docs = await getCollection('docs', (d) => d.id.startsWith('feed/'));
  return docs
    .map((d) => ({ ...d, slug: d.id.replace(/^feed\//, ''), date: new Date(String(d.data.date ?? d.data.last_updated ?? '1970-01-01')) }))
    .sort((a, b) => b.date.getTime() - a.date.getTime() || Number(a.data.order ?? 99) - Number(b.data.order ?? 99));
}

export const NEOCORTEX_URL = 'https://ntx.marketing.bardenhagen.xyz';
