import Link from 'next/link';
import { getNotesForPost, sourceKeyForPost, SPORTS_REHAB_SERIES } from '@/lib/content/note-source';
import { getTranslator } from '@/lib/i18n';
import { getNoteUrl, localizeUrl } from '@/lib/urls';
import CopyNoteStarter from '@/components/CopyNoteStarter';
import MetaLabel from '@/components/ui/MetaLabel';

interface SourcedNotesProps {
  post: { slug: string; series?: string; title: string };
  locale: string;
}

/**
 * Notes whose `source` is this post. The notes index renders the same files
 * with a source chip, so a note written here shows up in both places.
 */
export default function SourcedNotes({ post, locale }: SourcedNotesProps) {
  const { t } = getTranslator(locale);
  const notes = getNotesForPost(post, locale);
  const isLesson = post.series === SPORTS_REHAB_SERIES;
  if (!isLesson && notes.length === 0) return null;

  const source = sourceKeyForPost(post);
  const lessonSlug = post.slug;
  const template = [
    '---',
    'title: ""',
    'date: "YYYY-MM-DD"',
    'tags: []',
    'aliases: []',
    `source: ${source}`,
    '---',
    '',
    `写在「${post.title}」。`,
    '',
    `[[${lessonSlug}]]`,
    '',
  ].join('\n');

  return (
    <section className="mt-12 pt-12 border-t border-line" aria-label={isLesson ? t('lesson_notes') : t('sourced_notes')}>
      <MetaLabel as="h2" tone="accent" className="mb-4">
        {isLesson ? t('lesson_notes') : t('sourced_notes')}
      </MetaLabel>

      {notes.length === 0 ? (
        <p className="text-sm text-muted">{t('no_lesson_notes')}</p>
      ) : (
        <div className="flex flex-col gap-5">
          {notes.map(note => (
            <article key={note.slug}>
              <time className="text-xs font-mono text-accent">{note.date}</time>
              <h3 className="mt-1 font-serif text-lg font-bold text-heading">
                <Link
                  href={localizeUrl(getNoteUrl(note.slug), locale)}
                  className="no-underline hover:text-accent transition-colors"
                >
                  {note.title}
                </Link>
              </h3>
              {note.excerpt && (
                <p className="mt-1 text-sm text-muted leading-relaxed">{note.excerpt}</p>
              )}
            </article>
          ))}
        </div>
      )}

      <details className="mt-6 rounded-lg border border-line bg-surface-faint px-4 py-3">
        <summary className="cursor-pointer text-sm text-foreground">{t('write_sourced_note')}</summary>
        <div className="mt-3 space-y-3 text-sm text-muted leading-relaxed">
          <p>
            笔记只有仓库里的一份，路径是 <code className="text-foreground">content/notes/你的-slug.md</code>。
            front matter 的 <code className="text-foreground">source</code> 写成 <code className="text-foreground">{source}</code>。
            保存并推上去之后，这一页和「笔记」页读的是同一条，笔记页会标出这篇课文。
          </p>
          <p>slug 用小写英文和连字符，不要和课文的 slug 重复。三种写法落到同一处：</p>
          <ol className="list-decimal pl-5 space-y-1">
            <li>把下面的开头存成那个文件。用 Obsidian 时，打开仓库根目录，也可以插入模板 <code className="text-foreground">templates/lesson-note.md</code>，再把 source 改成这一课。</li>
            <li>
              在仓库根目录运行{' '}
              <code className="text-foreground">bun run new-note &quot;标题&quot; --source {source} --md</code>
            </li>
            <li>写作后台的「笔记」里新建，来源填 <code className="text-foreground">{source}</code>。后台保存会向仓库提交，没有另一份数据库。</li>
          </ol>
          <pre className="overflow-x-auto rounded-md border border-line bg-background p-3 text-xs font-mono text-foreground whitespace-pre-wrap">{template}</pre>
          <CopyNoteStarter template={template} />
        </div>
      </details>
    </section>
  );
}
