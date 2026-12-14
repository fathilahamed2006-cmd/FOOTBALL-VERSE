import { useMemo, useState, type FormEvent } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { ALL_JERSEY_SIZES, type JerseySize } from '../../types';
import { resolveStockLevel, StatusBadge } from '../components/AdminBadges';
import {
  AdminSectionHeader,
  ModalDialog,
  Pagination,
  SearchFilterBar,
} from '../components/AdminControls';
import { DataTable, type DataColumn } from '../components/DataTable';
import { getTotalProductStock } from '../data/mockAdminData';
import { useAdminStore } from '../hooks/useAdminStore';
import type { AdminProduct, AdminStockLevel } from '../types/admin';

const PAGE_SIZE = 10;

export function InventoryPage() {
  const { products, settings, updateProductStock } = useAdminStore();
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | AdminStockLevel>('all');
  const [page, setPage] = useState(1);

  const [adjusting, setAdjusting] = useState<AdminProduct | null>(null);
  const [draftStock, setDraftStock] = useState<Record<JerseySize, number>>({
    S: 0,
    M: 0,
    L: 0,
    XL: 0,
    XXL: 0,
  });

  const openAdjustModal = (product: AdminProduct) => {
    setAdjusting(product);
    setDraftStock({ ...product.sizeStock });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const total = getTotalProductStock(p);
      const level = resolveStockLevel(total, settings.lowStockThreshold);
      if (stockFilter !== 'all' && level !== stockFilter) return false;
      if (
        q &&
        !(
          p.name.toLowerCase().includes(q) ||
          p.club.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [products, search, stockFilter, settings.lowStockThreshold]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleSaveStock = (e: FormEvent) => {
    e.preventDefault();
    if (!adjusting) return;
    updateProductStock(adjusting.id, draftStock);
    setAdjusting(null);
  };

  const columns: DataColumn<AdminProduct>[] = [
    {
      key: 'product',
      header: 'Product',
      render: (row) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <img
            src={row.img}
            alt={row.name}
            className="w-9 h-10 rounded border border-slate-200 bg-slate-50 object-contain p-0.5 shrink-0"
          />
          <div className="min-w-0">
            <p className="font-medium text-slate-900 truncate">{row.name}</p>
            <p className="text-[11px] font-mono text-slate-500">{row.sku}</p>
          </div>
        </div>
      ),
    },
    ...ALL_JERSEY_SIZES.map(
      (sz): DataColumn<AdminProduct> => ({
        key: `sz-${sz}`,
        header: sz,
        align: 'right',
        render: (row) => {
          const enabled = row.availableSizes.includes(sz);
          const count = row.sizeStock[sz] ?? 0;
          if (!enabled) return <span className="text-slate-300 text-[12px]">—</span>;
          return (
            <span
              className={`font-mono text-[12px] tabular-nums ${
                count === 0
                  ? 'text-red-600 font-semibold'
                  : count <= 3
                    ? 'text-amber-700 font-semibold'
                    : 'text-slate-700'
              }`}
            >
              {count}
            </span>
          );
        },
      }),
    ),
    {
      key: 'total',
      header: 'Total',
      align: 'right',
      render: (row) => (
        <span className="font-mono font-semibold text-slate-900 tabular-nums">
          {getTotalProductStock(row)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => {
        const total = getTotalProductStock(row);
        return <StatusBadge label={resolveStockLevel(total, settings.lowStockThreshold)} />;
      },
    },
    {
      key: 'actions',
      header: 'Adjust',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={() => openAdjustModal(row)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-[12px] font-medium text-slate-700 hover:border-blue-500 hover:text-blue-700"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Adjust</span>
        </button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <AdminSectionHeader
        title="Inventory Management"
        subtitle={`Size-wise jersey stock breakdown. Low-stock alert threshold is ${settings.lowStockThreshold} units.`}
      />

      <SearchFilterBar
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search inventory by SKU, club, or jersey name..."
      >
        <select
          aria-label="Filter by stock status"
          value={stockFilter}
          onChange={(e) => {
            setStockFilter(e.target.value as typeof stockFilter);
            setPage(1);
          }}
          className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[12px] text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="all">All Stock Levels</option>
          <option value="In Stock">In Stock</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>
      </SearchFilterBar>

      <DataTable
        columns={columns}
        rows={paginated}
        rowKey={(r) => r.id}
        compact={settings.compactTables}
        footer={
          <Pagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        }
      />

      <ModalDialog
        open={Boolean(adjusting)}
        onClose={() => setAdjusting(null)}
        title={adjusting ? `Adjust Stock — ${adjusting.name}` : 'Adjust Stock'}
        subtitle={adjusting ? `${adjusting.sku} · Local frontend preview state` : undefined}
        maxWidthClass="max-w-md"
      >
        {adjusting && (
          <form onSubmit={handleSaveStock} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2.5">
              {adjusting.availableSizes.map((sz) => (
                <div
                  key={sz}
                  className="flex items-center justify-between gap-3 px-3 py-2 rounded-md border border-slate-200 bg-slate-50"
                >
                  <span className="text-[13px] font-semibold text-slate-800">Size {sz}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDraftStock((prev) => ({ ...prev, [sz]: Math.max(0, (prev[sz] ?? 0) - 1) }))
                      }
                      aria-label={`Decrease size ${sz}`}
                      className="w-8 h-8 rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min={0}
                      value={draftStock[sz] ?? 0}
                      onChange={(e) =>
                        setDraftStock((prev) => ({
                          ...prev,
                          [sz]: Math.max(0, Number(e.target.value) || 0),
                        }))
                      }
                      aria-label={`Quantity for size ${sz}`}
                      className="w-16 text-center py-1 rounded border border-slate-200 bg-white font-mono text-[13px] tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraftStock((prev) => ({ ...prev, [sz]: (prev[sz] ?? 0) + 1 }))
                      }
                      aria-label={`Increase size ${sz}`}
                      className="w-8 h-8 rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between text-[12px] text-slate-600 pt-2 border-t border-slate-200">
              <span>New Total Units</span>
              <strong className="font-mono text-[14px] text-slate-900">
                {getTotalProductStock({
                  availableSizes: adjusting.availableSizes,
                  sizeStock: draftStock,
                })}
              </strong>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setAdjusting(null)}
                className="px-4 py-2 rounded-md border border-slate-200 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700"
              >
                Save Stock
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
}
