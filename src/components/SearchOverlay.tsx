import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/catalog';
import { formatPriceRange } from '../utils/pricing';
import { SafeImage } from './SafeImage';

const POPULAR_CHIPS = [
  { label: 'Real Madrid', query: 'Real Madrid' },
  { label: 'Argentina 3-Star', query: 'Argentina' },
  { label: '1998 Heritage', query: '1998' },
  { label: 'Bayern Munich', query: 'Bayern' },
  { label: 'Portugal', query: 'Portugal' },
];

export function SearchOverlay() {
  const { searchOverlayOpen, setSearchOverlayOpen, setSearchQuery } = useStore();
  const [localQuery, setLocalQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (searchOverlayOpen) {
      setLocalQuery('');
      const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
      return () => window.clearTimeout(timer);
    }
  }, [searchOverlayOpen]);

  if (!searchOverlayOpen) return null;

  const q = localQuery.trim().toLowerCase();
  const matches = q
    ? PRODUCTS.filter(
        (p) =>
          p.club.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.fitLabel.toLowerCase().includes(q) ||
          p.kitType.toLowerCase().includes(q) ||
          p.season.toLowerCase().includes(q),
      )
    : PRODUCTS.slice(0, 6);

  const handleViewAllResults = () => {
    setSearchQuery(localQuery.trim());
    setSearchOverlayOpen(false);
    navigate(`/shop${localQuery.trim() ? `?q=${encodeURIComponent(localQuery.trim())}` : ''}`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search football kits"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSearchOverlayOpen(false);
      }}
      className="fixed inset-0 z-50 bg-light-scrim/45 flex flex-col md:items-center md:pt-20 md:px-12"
    >
      <div className="w-full md:max-w-2xl bg-light-surface-container-lowest border-b md:border border-light-outline-variant md:rounded p-4 md:p-6 flex flex-col gap-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleViewAllResults();
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Search club, national team, or retro jersey..."
              className="w-full pl-10 pr-4 py-2.5 md:py-3 bg-light-surface-container-low text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline-variant rounded text-[14px] focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setSearchOverlayOpen(false)}
            aria-label="Close search"
            className="w-10 h-10 md:w-11 md:h-11 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:border-light-primary transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-1.5 md:gap-2">
          <span className="hidden md:inline font-label text-[11px] text-light-on-surface-variant uppercase tracking-wider">
            Popular:
          </span>
          {POPULAR_CHIPS.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => setLocalQuery(chip.query)}
              className="px-2.5 md:px-3 py-1 rounded-[2px] bg-light-surface-container-low border border-light-outline-variant font-label text-[11px] font-medium text-light-on-surface hover:border-light-primary transition-colors"
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-64 md:max-h-72 overflow-y-auto">
          {matches.length === 0 ? (
            <p className="md:col-span-2 font-body text-[13px] text-light-on-surface-variant py-4 text-center">
              No matching kits found for &ldquo;{localQuery}&rdquo;.
            </p>
          ) : (
            matches.slice(0, 6).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSearchOverlayOpen(false);
                  navigate(`/product/${item.slug}`);
                }}
                className="flex items-center gap-2.5 p-2 md:p-2.5 rounded border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary transition-colors text-left"
              >
                <SafeImage
                  src={item.img}
                  alt={item.name}
                  fallbackLabel={item.club}
                  className="w-10 h-12 md:w-12 md:h-14 object-contain bg-light-surface-container-lowest rounded-[2px] p-0.5 shrink-0"
                />
                <div className="flex flex-col min-w-0">
                  <span className="font-title text-[14px] font-medium text-light-on-surface truncate">
                    {item.cartName}
                  </span>
                  <span className="font-label text-[11px] text-light-on-surface-variant tabular-nums">
                    {item.fitLabel} · {formatPriceRange(item)}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>

        <div className="border-t border-light-outline-variant pt-3 flex items-center justify-between">
          <span className="font-label text-[11px] text-light-on-surface-variant tabular-nums">
            Showing {Math.min(matches.length, 6)} of {matches.length} kits
          </span>
          <button
            type="button"
            onClick={handleViewAllResults}
            className="inline-flex items-center gap-1 font-label text-[12px] font-semibold text-light-primary hover:underline"
          >
            <span>Browse in Shop</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
