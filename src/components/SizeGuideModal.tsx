import { Ruler, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function SizeGuideModal() {
  const { sizeGuideOpen, setSizeGuideOpen } = useStore();

  if (!sizeGuideOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSizeGuideOpen(false);
      }}
      className="fixed inset-0 z-50 bg-light-scrim/45 flex items-end md:items-center justify-center md:p-6"
    >
      <div className="w-full md:max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-t-lg md:rounded p-5 md:p-6 flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
          <h2
            id="size-guide-title"
            className="font-headline text-[22px] leading-[26px] font-bold text-light-on-surface flex items-center gap-2"
          >
            <Ruler className="w-5 h-5 text-light-primary" aria-hidden="true" />
            Jersey Size &amp; Fit Guide
          </h2>
          <button
            type="button"
            onClick={() => setSizeGuideOpen(false)}
            aria-label="Close size guide"
            className="w-9 h-9 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:border-light-primary"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-3">
            <p className="font-title text-[13px] font-semibold text-light-on-surface">
              Slim Player Edition
            </p>
            <p className="font-body text-[12px] text-light-on-surface-variant mt-1">
              Tailored athletic silhouette worn on-pitch with heat-transferred crests. Size up if
              you prefer a looser fit.
            </p>
          </div>
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-3">
            <p className="font-title text-[13px] font-semibold text-light-on-surface">
              Stadium / Retro Edition
            </p>
            <p className="font-body text-[12px] text-light-on-surface-variant mt-1">
              Classic regular cut with embroidered woven crests designed for everyday comfort.
            </p>
          </div>
        </div>

        <table className="w-full text-left border-collapse text-[12px]">
          <thead>
            <tr className="border-b border-light-outline-variant text-light-on-surface-variant">
              <th className="py-2 font-label font-semibold">Size</th>
              <th className="py-2 font-label font-semibold">Chest (in)</th>
              <th className="py-2 font-label font-semibold">Length (in)</th>
              <th className="py-2 font-label font-semibold">Suggested Height</th>
            </tr>
          </thead>
          <tbody className="font-mono tabular-nums">
            <tr className="border-b border-light-outline-variant">
              <td className="py-2 font-semibold">S</td>
              <td className="py-2">36 – 38</td>
              <td className="py-2">27.5</td>
              <td className="py-2">5&apos;5&quot; – 5&apos;8&quot;</td>
            </tr>
            <tr className="border-b border-light-outline-variant">
              <td className="py-2 font-semibold">M</td>
              <td className="py-2">39 – 41</td>
              <td className="py-2">28.5</td>
              <td className="py-2">5&apos;8&quot; – 5&apos;11&quot;</td>
            </tr>
            <tr className="border-b border-light-outline-variant">
              <td className="py-2 font-semibold">L</td>
              <td className="py-2">42 – 44</td>
              <td className="py-2">29.5</td>
              <td className="py-2">5&apos;11&quot; – 6&apos;2&quot;</td>
            </tr>
            <tr className="border-b border-light-outline-variant">
              <td className="py-2 font-semibold">XL</td>
              <td className="py-2">45 – 47</td>
              <td className="py-2">30.5</td>
              <td className="py-2">6&apos;1&quot; – 6&apos;4&quot;</td>
            </tr>
            <tr>
              <td className="py-2 font-semibold">XXL</td>
              <td className="py-2">48 – 50</td>
              <td className="py-2">31.5</td>
              <td className="py-2">6&apos;3&quot;+</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
