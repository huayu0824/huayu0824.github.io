import { getAllNotes, type NoteData } from './notes';
import { getAllPosts, getPostBySlug } from './posts';
import { getPostUrl } from '../urls';

/**
 * Notes stay flat files in content/notes/. `source` names the lesson or post
 * they belong to, and both the notes index and that lesson read the same
 * field. There is no second copy.
 *
 *   source: sports-rehab/ankle-foot-structure
 *   source: posts/why-this-blog
 */
export const SPORTS_REHAB_SERIES = 'sports-rehab';

const SOURCE_RE = /^([a-z0-9-]+)\/([a-z0-9-]+)$/;

export interface ResolvedNoteSource {
  raw: string;
  title: string;
  href: string;
  seriesTitle?: string;
  category?: string;
  /** Chip text: module, then lesson title. */
  label: string;
}

export function sourceKeyForPost(post: { slug: string; series?: string }): string {
  return post.series ? `${post.series}/${post.slug}` : `posts/${post.slug}`;
}

export function resolveNoteSource(raw: string, locale: string): ResolvedNoteSource | null {
  const match = raw.trim().match(SOURCE_RE);
  if (!match) return null;
  const [, head, slug] = match;
  const post = head === 'posts'
    ? getPostBySlug(slug, locale)
    : getAllPosts(locale).find(item => item.series === head && item.slug === slug) ?? null;
  if (!post) return null;
  if (head !== 'posts' && post.series !== head) return null;

  const category = post.category && post.category !== 'Uncategorized' ? post.category : undefined;
  return {
    raw: raw.trim(),
    title: post.title,
    href: getPostUrl(post),
    seriesTitle: post.seriesTitle,
    category,
    label: category ? `${category} · ${post.title}` : post.title,
  };
}

/** Throws when `source` is set but does not name a real post. Missing source is fine. */
export function requireNoteSource(note: Pick<NoteData, 'slug' | 'source'>, locale: string): ResolvedNoteSource | null {
  if (!note.source) return null;
  const resolved = resolveNoteSource(note.source, locale);
  if (!resolved) {
    throw new Error(
      `[amytis] Note "${note.slug}" source "${note.source}" does not match a post. ` +
      `Use "<series-slug>/<post-slug>" or "posts/<post-slug>".`
    );
  }
  return resolved;
}

export function getNotesForPost(post: { slug: string; series?: string }, locale: string): NoteData[] {
  const key = sourceKeyForPost(post);
  return getAllNotes(locale).filter(note => note.source === key);
}
