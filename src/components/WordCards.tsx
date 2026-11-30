import React from 'react';

function flatten(node: React.ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string') return node;
  if (typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(flatten).join('');
  if (React.isValidElement(node)) {
    const children = (node.props as { children?: React.ReactNode }).children;
    return flatten(children);
  }
  return '';
}

/**
 * `<word-cards>` in lesson markdown. One card per line, `english|中文`.
 * A checkbox drives the flip in CSS, so it works on the static site without
 * waiting for a client bundle.
 */
export default function WordCards(props: {
  children?: React.ReactNode;
  'data-title'?: string;
}) {
  const title = props['data-title'] || '本图单词卡 · 点击翻转';
  const cards = flatten(props.children)
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const splitAt = line.indexOf('|');
      if (splitAt <= 0) return null;
      const en = line.slice(0, splitAt).trim();
      const zh = line.slice(splitAt + 1).trim();
      if (!en || !zh) return null;
      return { en, zh };
    })
    .filter((card): card is { en: string; zh: string } => card !== null);

  if (!cards.length) return null;

  return (
    <div className="not-prose my-6">
      <p className="mb-3 text-[10px] font-sans font-bold uppercase tracking-widest text-muted">
        {title}
      </p>
      <div className="flex flex-wrap gap-2">
        {cards.map(card => (
          <label key={`${card.en}-${card.zh}`} className="word-flip">
            <input
              type="checkbox"
              className="word-flip-input"
              aria-label={`${card.en}，${card.zh}。点击翻转`}
            />
            <span className="word-flip-inner">
              <span className="word-flip-face">{card.en}</span>
              <span className="word-flip-face word-flip-back">{card.zh}</span>
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
