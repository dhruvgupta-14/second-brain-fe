import { X } from 'lucide-react';
import { useState } from 'react';

const clean = (t) => t.trim().toLowerCase().replace(/^#+/, '').replace(/\s+/g, '-').slice(0, 40);

/** Type a tag and press Enter, comma or space. Backspace on an empty field removes the last one. */
export function TagInput({ value = [], onChange, suggestions = [], placeholder = 'Add tags…' }) {
  const [text, setText] = useState('');

  const add = (raw) => {
    const parts = raw.split(/[,\s]+/).map(clean).filter(Boolean);
    if (!parts.length) return;
    onChange([...new Set([...value, ...parts])].slice(0, 30));
    setText('');
  };

  const unused = suggestions.filter((s) => !value.includes(s)).slice(0, 8);

  return (
    <div>
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-xl border border-line bg-bg px-2 py-1.5 focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/15">
        {value.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 rounded-lg bg-accent-soft py-1 pr-1 pl-2 text-[13px] font-semibold text-accent-ink">
            #{t}
            <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((x) => x !== t))} className="rounded p-0.5 hover:bg-black/10">
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          value={text}
          onChange={(e) => {
            const v = e.target.value;
            if (/[,\s]$/.test(v)) add(v);
            else setText(v);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add(text);
            } else if (e.key === 'Backspace' && !text && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={() => add(text)}
          placeholder={value.length ? '' : placeholder}
          className="min-w-24 flex-1 bg-transparent px-1.5 py-1 text-[15px] outline-none placeholder:text-muted/70"
          aria-label="Tags"
        />
      </div>
      {unused.length > 0 && (
        <div className="scrollbar-none mt-2 flex gap-1.5 overflow-x-auto">
          {unused.map((s) => (
            <button key={s} type="button" onClick={() => onChange([...value, s])} className="shrink-0 rounded-lg bg-sunken px-2 py-1 text-[12px] font-medium text-muted hover:text-ink">
              + #{s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
