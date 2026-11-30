import { describe, expect, test } from 'bun:test';
import { getNoteBySlug } from '../../src/lib/content/notes';
import { getNotesForPost, requireNoteSource } from '../../src/lib/content/note-source';

describe('lesson notes share one source field', () => {
  test('a note on the anatomical-position lesson resolves to that lesson', () => {
    const note = getNoteBySlug('remember-anatomical-position');
    expect(note).not.toBeNull();
    const source = requireNoteSource(note!, 'zh');
    expect(source?.label).toContain('位置、面与轴');
    expect(source?.href).toBe('/sports-rehab/kinesiology-foundations');

    const onLesson = getNotesForPost(
      { series: 'sports-rehab', slug: 'kinesiology-foundations' },
      'zh',
    );
    expect(onLesson.map(item => item.slug)).toContain('remember-anatomical-position');
  });

  test('the ankle-and-foot note names 踝 and the ankle lesson', () => {
    const note = getNoteBySlug('ankle-and-foot-apart');
    expect(note).not.toBeNull();
    expect(note!.title).toContain('踝');
    expect(note!.title.includes('踏')).toBe(false);
    expect(note!.content).toContain('踝');
    expect(note!.content.includes('踏')).toBe(false);
    const source = requireNoteSource(note!, 'zh');
    expect(source?.href).toBe('/sports-rehab/ankle-foot-structure');
    expect(source?.label).toContain('踝和足的结构');
  });
});
