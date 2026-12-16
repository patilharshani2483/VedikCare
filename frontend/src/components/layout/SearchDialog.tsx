import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useDialog } from '../../hooks/useDialog';
import { search } from '../../lib/search';
import { useUi } from '../../lib/ui';
import { Icon } from '../ui/Icon';

const SUGGESTIONS = ['protein', 'delivery', 'probiotic', 'vegetarian', 'invoice', 'moringa'];

export function SearchDialog() {
  const { searchOpen, setSearch } = useUi();
  const close = () => setSearch(false);
  const ref = useDialog<HTMLDivElement>(searchOpen, close);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const results = useMemo(() => search(q), [q]);
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearch(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [setSearch]);
  useEffect(() => setActive(0), [q]);
  useEffect(() => { if (!searchOpen) setQ(''); }, [searchOpen]);

  const go = (to: string) => { close(); navigate(to); };

  return (
    <div className={`search${searchOpen ? ' is-open' : ''}`} aria-hidden={!searchOpen} inert={!searchOpen}>
      <div className="search__scrim" onClick={close} />
      <div ref={ref} className="search__panel" role="dialog" aria-modal="true" aria-label="Search VedikCare">
        <div className="search__field">
          <Icon name="search" />
          <input
            data-autofocus
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products, ingredients, questions…"
            aria-label="Search"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="search-results"
            aria-activedescendant={results.length ? `sr-${active}` : undefined}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(results.length - 1, a + 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
              else if (e.key === 'Enter' && results[active]) { e.preventDefault(); go(results[active].to); }
            }}
          />
          <button type="button" className="icon-btn" onClick={close} aria-label="Close search"><Icon name="close" /></button>
        </div>
        {q && !results.length && <p className="search__empty">No results for “{q}”. Try “protein” or “delivery”.</p>}
        {results.length > 0 && (
          <ul id="search-results" role="listbox" className="search__results">
            {results.map((r, i) => (
              <li key={r.title + r.to} id={`sr-${i}`} role="option" aria-selected={i === active} className={i === active ? 'is-active' : ''} onMouseEnter={() => setActive(i)} onClick={() => go(r.to)}>
                <span className="search__kind">{r.kind}</span>
                <span className="search__title">{r.title}</span>
                <span className="search__text">{r.text}</span>
              </li>
            ))}
          </ul>
        )}
        {!q && (
          <div className="search__suggest">
            <p className="label">Popular</p>
            <div>{SUGGESTIONS.map((s) => <button key={s} type="button" className="chip" onClick={() => setQ(s)}>{s}</button>)}</div>
          </div>
        )}
      </div>
    </div>
  );
}
