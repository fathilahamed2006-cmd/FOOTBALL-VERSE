import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product } from '../types';
import { ProductCard } from './ProductCard';

interface HorizontalProductRailProps {
  products: Product[];
  ariaLabel: string;
}

/** Horizontally scrollable product rail with touch swipe on mobile and subtle arrows on desktop. */
export function HorizontalProductRail({ products, ariaLabel }: HorizontalProductRailProps) {
  const railRef = useRef<HTMLDivElement>(null);

  const scrollRail = (direction: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    const distance = Math.max(260, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  return (
    <div className="relative group/rail min-w-0">
      <div
        ref={railRef}
        role="region"
        aria-label={ariaLabel}
        className="flex items-stretch gap-3 md:gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-smooth pb-1"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[46.5%] min-w-[164px] sm:w-[220px] md:w-[252px] lg:w-[276px] shrink-0 snap-start"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>

      {products.length > 2 && (
        <>
          <button
            type="button"
            onClick={() => scrollRail(-1)}
            aria-label={`Scroll ${ariaLabel} left`}
            className="hidden md:flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest/90 border border-light-outline-variant text-light-on-surface hover:border-light-primary hover:text-light-primary shadow-sm absolute left-2 top-[38%] -translate-y-1/2 z-10 opacity-0 group-hover/rail:opacity-100 focus-visible:opacity-100 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollRail(1)}
            aria-label={`Scroll ${ariaLabel} right`}
            className="hidden md:flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest/90 border border-light-outline-variant text-light-on-surface hover:border-light-primary hover:text-light-primary shadow-sm absolute right-2 top-[38%] -translate-y-1/2 z-10 opacity-0 group-hover/rail:opacity-100 focus-visible:opacity-100 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
