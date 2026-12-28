import { u } from '../utils/url';
import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
export async function GET(context) {
  const posts = (await getCollection('journal', ({ data }) => !data.draft)).sort((a, b) => +b.data.date - +a.data.date);
  return rss({
    title: 'Sharvesh Vishnu K — Journal', description: 'Weekly notes on AI, Python and automation.',
    site: context.site,
    items: posts.map(p => ({ title: p.data.title, pubDate: p.data.date, description: p.data.summary, link: u(`/journal/${p.id}/`) })),
  });
}
