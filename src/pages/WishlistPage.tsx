import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/catalog';

export function WishlistPage() {
  const { wishlistIds } = useStore();
  const savedProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  return (
    <main className="flex-1 px-4 md:px-12 py-6 md:py-10">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-light-outline-variant pb-4">
          <div>
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-[12px] text-light-on-surface-variant mb-1.5"
            >
              <Link to="/" className="hover:text-light-primary">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-light-on-surface font-medium">Saved Kits</span>
            </nav>
            <h1 className="font-headline text-[32px] md:text-[44px] leading-[34px] md:leading-[46px] font-bold text-light-on-surface uppercase">
              Saved Kits
            </h1>
            <p className="font-body text-[13px] md:text-[14px] text-light-on-surface-variant mt-1">
              Your shortlisted club, national team, and retro football jerseys.
            </p>
          </div>
          <span className="font-mono text-[13px] text-light-on-surface-variant tabular-nums">
            {savedProducts.length} {savedProducts.length === 1 ? 'Kit Saved' : 'Kits Saved'}
          </span>
        </div>

        {savedProducts.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-10 text-center flex flex-col items-center gap-3">
            <Heart className="w-8 h-8 text-light-on-surface-variant" aria-hidden="true" />
            <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
              Your wishlist is currently empty
            </h2>
            <p className="font-body text-[13px] text-light-on-surface-variant max-w-md">
              Tap the heart icon on any club, national team, or archive jersey to save it here for
              quick comparison.
            </p>
            <Link
              to="/shop"
              className="mt-1 px-6 py-2.5 bg-light-primary text-light-on-primary rounded font-label text-[13px] font-semibold hover:bg-light-primary-container transition-colors"
            >
              Explore All Jerseys
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 items-stretch">
            {savedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
