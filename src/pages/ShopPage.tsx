import { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { TeamLogo } from '../components/TeamLogo';
import { ALL_CLUBS, PRODUCTS } from '../data/catalog';
import {
  ALL_JERSEY_SIZES,
  type JerseySize,
  type JerseyVersion,
  type KitType,
  type ProductCategory,
} from '../types';
import {
  formatINR,
  getPriceRange,
  getVariantPrice,
  isSizeAvailable,
} from '../utils/pricing';

const COLLECTION_META: Record<
  string,
  { title: string; subtitle: string; category?: ProductCategory }
> = {
  'club-kits': {
    title: 'European Club Kits',
    subtitle: '2025/26 Home, Away, Third & Full Sets across Europe’s premier clubs.',
    category: 'club',
  },
  'national-teams': {
    title: 'National Team Collection',
    subtitle: 'Inspired international jerseys for Argentina, Brazil, Portugal, France, and Germany.',
    category: 'national',
  },
  'retro-classics': {
    title: '1990–2008 Retro Archive',
    subtitle: 'Heavyweight jacquard re-issues and iconic championship silhouettes.',
    category: 'retro',
  },
  'limited-edition': {
    title: 'Special & Collector Drops',
    subtitle: 'Small-batch numbered releases and rare collector editions.',
    category: 'limited',
  },
};

const KIT_TYPES: KitType[] = ['Home', 'Away', 'Third', 'Retro', 'Limited', 'Kit Set'];
const JERSEY_VERSIONS: JerseyVersion[] = [
  'Standard Fan Version',
  'Player Version',
  'Retro Edition',
  'Special Edition',
  'Jersey + Shorts Set',
];

export function ShopPage() {
  const { slug, clubSlug } = useParams<{ slug?: string; clubSlug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<'all' | ProductCategory>('all');
  const [selectedVersions, setSelectedVersions] = useState<JerseyVersion[]>([]);
  const [selectedTeams, setSelectedTeams] = useState<string[]>([]);
  const [selectedKitTypes, setSelectedKitTypes] = useState<KitType[]>([]);
  const [selectedSizeFilter, setSelectedSizeFilter] = useState<JerseySize | null>(null);
  const [maxPrice, setMaxPrice] = useState<number>(2100);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'season'>(
    'featured',
  );
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync route collection or club param
  useEffect(() => {
    const paramQ = searchParams.get('q') || '';
    setQuery(paramQ);

    if (clubSlug) {
      const matchedClub = ALL_CLUBS.find((c) => c.slug === clubSlug);
      setSelectedCategory('all');
      setSelectedTeams(matchedClub ? [matchedClub.name] : []);
    } else if (slug && COLLECTION_META[slug]?.category) {
      setSelectedCategory(COLLECTION_META[slug].category!);
      setSelectedTeams([]);
    } else {
      setSelectedCategory('all');
      setSelectedTeams([]);
    }
  }, [slug, clubSlug, searchParams]);

  const activeClubMeta = clubSlug ? ALL_CLUBS.find((c) => c.slug === clubSlug) : undefined;
  const activeCollectionMeta = slug ? COLLECTION_META[slug] : undefined;

  const pageTitle = activeClubMeta
    ? `${activeClubMeta.name} Jerseys`
    : activeCollectionMeta
      ? activeCollectionMeta.title
      : 'Shop All Jerseys';

  const pageSubtitle = activeClubMeta
    ? `${activeClubMeta.league} club & archive jersey collection for ${activeClubMeta.name}.`
    : activeCollectionMeta
      ? activeCollectionMeta.subtitle
      : `Explore our complete ${PRODUCTS.length}-kit catalog across clubs, national teams, retro heritage, and kit sets.`;

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (selectedVersions.length > 0 && !selectedVersions.includes(p.jerseyVersion)) return false;
      if (selectedTeams.length > 0 && !selectedTeams.includes(p.club)) return false;
      if (selectedKitTypes.length > 0 && !selectedKitTypes.includes(p.kitType)) return false;
      if (selectedSizeFilter && !isSizeAvailable(p, selectedSizeFilter)) return false;

      const referencePrice = selectedSizeFilter
        ? getVariantPrice(p, selectedSizeFilter)
        : getPriceRange(p).min;
      if (referencePrice > maxPrice) return false;
      if (inStockOnly && p.stockStatus !== 'In Stock') return false;

      if (
        q &&
        !(
          p.club.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.jerseyVersion.toLowerCase().includes(q) ||
          p.fitLabel.toLowerCase().includes(q) ||
          p.kitType.toLowerCase().includes(q) ||
          p.season.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const priceA = selectedSizeFilter ? getVariantPrice(a, selectedSizeFilter) : getPriceRange(a).min;
      const priceB = selectedSizeFilter ? getVariantPrice(b, selectedSizeFilter) : getPriceRange(b).min;

      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'season') return b.season.localeCompare(a.season);
      return a.featuredRank - b.featuredRank;
    });
  }, [
    query,
    selectedCategory,
    selectedVersions,
    selectedTeams,
    selectedKitTypes,
    selectedSizeFilter,
    maxPrice,
    inStockOnly,
    sortBy,
  ]);

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    selectedVersions.length +
    selectedTeams.length +
    selectedKitTypes.length +
    (selectedSizeFilter ? 1 : 0) +
    (maxPrice < 2100 ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setSelectedVersions([]);
    setSelectedTeams([]);
    setSelectedKitTypes([]);
    setSelectedSizeFilter(null);
    setMaxPrice(2100);
    setInStockOnly(false);
    setSortBy('featured');
    if (searchParams.has('q')) {
      setSearchParams({});
    }
  };

  const toggleTeam = (team: string) => {
    setSelectedTeams((prev) =>
      prev.includes(team) ? prev.filter((t) => t !== team) : [...prev, team],
    );
  };

  const toggleVersion = (ver: JerseyVersion) => {
    setSelectedVersions((prev) =>
      prev.includes(ver) ? prev.filter((v) => v !== ver) : [...prev, ver],
    );
  };

  const toggleKitType = (kitType: KitType) => {
    setSelectedKitTypes((prev) =>
      prev.includes(kitType) ? prev.filter((k) => k !== kitType) : [...prev, kitType],
    );
  };

  const renderFilterControls = () => (
    <div className="flex flex-col gap-6">
      {/* Category */}
      <div className="flex flex-col gap-2">
        <h3 className="font-label text-[12px] font-semibold uppercase tracking-wider text-light-on-surface">
          Category
        </h3>
        <div className="flex flex-col gap-1">
          {(
            [
              { id: 'all', label: 'All Kits' },
              { id: 'club', label: 'Club Kits' },
              { id: 'national', label: 'National Teams' },
              { id: 'retro', label: 'Retro Classics' },
              { id: 'limited', label: 'Special Edition' },
            ] as const
          ).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`text-left px-3 py-1.5 rounded text-[13px] font-medium transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Jersey Version */}
      <div className="flex flex-col gap-2 border-t border-light-outline-variant pt-4">
        <h3 className="font-label text-[12px] font-semibold uppercase tracking-wider text-light-on-surface">
          Jersey Version
        </h3>
        <div className="flex flex-col gap-1.5">
          {JERSEY_VERSIONS.map((ver) => {
            const checked = selectedVersions.includes(ver);
            return (
              <label key={ver} className="flex items-center gap-2 cursor-pointer text-[13px]">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleVersion(ver)}
                  className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
                <span className="text-light-on-surface flex-1">{ver}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Kit Type */}
      <div className="flex flex-col gap-2 border-t border-light-outline-variant pt-4">
        <h3 className="font-label text-[12px] font-semibold uppercase tracking-wider text-light-on-surface">
          Kit Edition
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {KIT_TYPES.map((kt) => {
            const active = selectedKitTypes.includes(kt);
            return (
              <button
                key={kt}
                type="button"
                aria-pressed={active}
                onClick={() => toggleKitType(kt)}
                className={`px-2.5 py-1 rounded-[2px] border font-label text-[11px] font-semibold transition-colors ${
                  active
                    ? 'border-light-primary bg-light-primary text-light-on-primary'
                    : 'border-light-outline-variant text-light-on-surface-variant hover:border-light-primary'
                }`}
              >
                {kt}
              </button>
            );
          })}
        </div>
      </div>

      {/* Size */}
      <div className="flex flex-col gap-2 border-t border-light-outline-variant pt-4">
        <h3 className="font-label text-[12px] font-semibold uppercase tracking-wider text-light-on-surface">
          Size In Stock
        </h3>
        <div className="grid grid-cols-5 gap-1.5">
          {ALL_JERSEY_SIZES.map((sz) => {
            const active = selectedSizeFilter === sz;
            return (
              <button
                key={sz}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedSizeFilter(active ? null : sz)}
                className={`py-1.5 rounded-[2px] border font-label text-[11px] font-semibold transition-colors ${
                  active
                    ? 'border-light-primary bg-light-primary text-light-on-primary'
                    : 'border-light-outline-variant text-light-on-surface-variant hover:border-light-primary'
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Cap */}
      <div className="flex flex-col gap-2 border-t border-light-outline-variant pt-4">
        <div className="flex items-center justify-between">
          <h3 className="font-label text-[12px] font-semibold uppercase tracking-wider text-light-on-surface">
            Max Price
          </h3>
          <span className="font-mono text-[12px] text-light-primary font-semibold tabular-nums">
            {maxPrice >= 2100 ? 'All' : formatINR(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={899}
          max={2100}
          step={50}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          aria-label="Maximum jersey price in INR"
          className="w-full accent-light-primary"
        />
      </div>

      {/* Club & National Teams */}
      <div className="flex flex-col gap-2 border-t border-light-outline-variant pt-4">
        <h3 className="font-label text-[12px] font-semibold uppercase tracking-wider text-light-on-surface">
          Club / Country
        </h3>
        <div className="flex flex-col gap-1.5 max-h-56 overflow-y-auto pr-1">
          {ALL_CLUBS.map((club) => {
            const checked = selectedTeams.includes(club.name);
            return (
              <label key={club.code} className="flex items-center gap-2 cursor-pointer text-[13px]">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleTeam(club.name)}
                  className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
                <span className="text-light-on-surface flex-1">{club.name}</span>
                <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                  {club.kitCount}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Stock Status */}
      <div className="border-t border-light-outline-variant pt-4">
        <label className="flex items-center gap-2 cursor-pointer text-[13px]">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
          />
          <span className="font-medium text-light-on-surface">In Stock Only</span>
        </label>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full py-2 border border-light-outline-variant rounded font-label text-[12px] font-semibold text-light-on-surface hover:border-light-primary transition-colors"
        >
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <main className="flex-1 px-4 md:px-12 py-6 md:py-10">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        {/* Breadcrumb & Header */}
        <div className="flex flex-col gap-2 border-b border-light-outline-variant pb-4">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[12px] text-light-on-surface-variant"
          >
            <Link to="/" className="hover:text-light-primary">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link to="/shop" className="hover:text-light-primary">
              Shop
            </Link>
            {(activeClubMeta || activeCollectionMeta) && (
              <>
                <span aria-hidden="true">/</span>
                <span className="text-light-on-surface font-medium">{pageTitle}</span>
              </>
            )}
          </nav>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
            <div className="flex items-center gap-3.5">
              {activeClubMeta && <TeamLogo club={activeClubMeta} size="lg" />}
              <div>
                <h1 className="font-headline text-[32px] md:text-[44px] leading-[34px] md:leading-[46px] font-bold text-light-on-surface uppercase">
                  {pageTitle}
                </h1>
                <p className="font-body text-[13px] md:text-[14px] text-light-on-surface-variant mt-1">
                  {pageSubtitle}
                </p>
              </div>
            </div>
            <span className="font-mono text-[13px] text-light-on-surface-variant tabular-nums shrink-0">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'Kit' : 'Kits'}
            </span>
          </div>
        </div>

        {/* Sort + Active Search Query + Mobile Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="md:hidden inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-light-surface-container-lowest border border-light-outline-variant rounded font-label text-[12px] font-semibold text-light-on-surface whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
            </button>

            {query.trim() && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  if (searchParams.has('q')) setSearchParams({});
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary rounded font-label text-[12px] font-medium text-light-on-surface"
              >
                <span>Search: &ldquo;{query.trim()}&rdquo;</span>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="shop-sort"
              className="font-label text-[12px] text-light-on-surface-variant whitespace-nowrap"
            >
              Sort by:
            </label>
            <select
              id="shop-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="px-3 py-2 bg-light-surface-container-lowest border border-light-outline-variant rounded text-[13px] text-light-on-surface focus:border-light-primary focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="season">Season: Newest</option>
            </select>
          </div>
        </div>

        {/* Main Content: Desktop Sidebar + Responsive Product Grid */}
        <div className="flex items-start gap-8">
          <aside
            aria-label="Product Filters"
            className="hidden md:block w-64 shrink-0 bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 sticky top-24"
          >
            {renderFilterControls()}
          </aside>

          <div className="flex-1 min-w-0">
            {filteredProducts.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-10 text-center flex flex-col items-center gap-3">
                <p className="font-title text-[16px] font-semibold text-light-on-surface">
                  No jerseys match your active filters.
                </p>
                <p className="font-body text-[13px] text-light-on-surface-variant">
                  Try widening your price range or clearing version/club filters.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 bg-light-primary text-light-on-primary rounded font-label text-[13px] font-semibold"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 md:gap-6 items-stretch">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter jerseys"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileFilterOpen(false);
          }}
          className="fixed inset-0 z-50 bg-light-scrim/45 flex justify-end md:hidden"
        >
          <div className="w-80 max-w-full bg-light-surface-container-lowest border-l border-light-outline-variant p-4 flex flex-col justify-between h-full overflow-y-auto">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
                <h2 className="font-headline text-[20px] font-bold text-light-on-surface">
                  Filter Jerseys
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Close filters"
                  className="w-9 h-9 rounded border border-light-outline-variant flex items-center justify-center"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              {renderFilterControls()}
            </div>
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-6 w-full py-3 bg-light-primary text-light-on-primary rounded font-label text-[13px] font-semibold"
            >
              Show {filteredProducts.length} Results
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
