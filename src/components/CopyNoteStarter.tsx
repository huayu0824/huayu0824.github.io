'use client';

import { useState } from 'react';

/**
 * Copies a note scaffold. The file still has to be saved into content/notes/
 * (Obsidian, the new-note script, or the admin). Nothing is submitted from
 * the page — this site has no database behind the form.
 */
export default function CopyNoteStarter({ template }: { template: string }) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    const date = new Date().toISOString().slice(0, 10);
    const text = template.replaceAll('YYYY-MM-DD', date);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={onCopy}
      className="mt-3 inline-flex items-center rounded-full border border-line-strong px-3 py-1.5 text-xs font-medium text-foreground hover:border-accent hover:text-accent transition-colors"
    >
      {copied ? '已复制，贴进 content/notes/你的-slug.md' : '复制笔记开头'}
    </button>
  );
}
