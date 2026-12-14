import { useEffect, useMemo, useState } from 'react';
import { Eye, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { ALL_CLUBS } from '../../data/catalog';
import type { ProductCategory } from '../../types';
import { formatINR } from '../../utils/pricing';
import { resolveStockLevel, StatusBadge } from '../components/AdminBadges';
import {
  AdminSectionHeader,
  ConfirmDialog,
  Pagination,
  SearchFilterBar,
  SlideOverDrawer,
} from '../components/AdminControls';
import { DataTable, type DataColumn } from '../components/DataTable';
import { ProductFormModal } from '../components/ProductFormModal';
import { getTotalProductStock } from '../data/mockAdminData';
import { useAdminStore } from '../hooks/useAdminStore';
import type { AdminProduct, SortDirection } from '../types/admin';

const PAGE_SIZE = 10;

export function ProductsPage() {
  const {
    products,
    settings,
    globalSearch,
    createProduct,
    updateProduct,
    deleteProduct,
  } = useAdminStore();

  const [search, setSearch] = useState(globalSearch);
  const [categoryFilter, setCategoryFilter] = useState<'all' | ProductCategory>('all');
  const [clubFilter, setClubFilter] = useState('all');
  const [sortKey, setSortKey] = useState<'name' | 'price' | 'stock' | 'updatedAt'>('name');
  const [sortDir, setSortDir] = useState<SortDirection>('asc');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [previewProduct, setPreviewProduct] = useState<AdminProduct | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<AdminProduct | null>(null);

  useEffect(() => {
    if (globalSearch !== search) setSearch(globalSearch);
  }, [globalSearch]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (clubFilter !== 'all' && p.club !== clubFilter) return false;
      if (
        q &&
        !(
          p.name.toLowerCase().includes(q) ||
          p.club.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.season.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1;
      if (sortKey === 'price') return (a.price - b.price) * mul;
      if (sortKey === 'stock') {
        return (getTotalProductStock(a) - getTotalProductStock(b)) * mul;
      }
      if (sortKey === 'updatedAt') return a.updatedAt.localeCompare(b.updatedAt) * mul;
      return a.name.localeCompare(b.name) * mul;
    });
  }, [products, search, categoryFilter, clubFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleSort = (key: string) => {
    const k = key as typeof sortKey;
    if (sortKey === k) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(k);
      setSortDir('asc');
    }
  };

  const columns: DataColumn<AdminProduct>[] = [
    {
      key: 'product',
      header: 'Product',
      sortKey: 'name',
      render: (row) => (
        <div className="flex items-center gap-3 min-w-[220px]">
          <img
            src={row.img}
            alt={row.name}
            className="w-10 h-11 rounded border border-slate-200 bg-slate-50 object-contain p-0.5 shrink-0"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-slate-900 truncate">{row.name}</span>
              {row.featured && (
                <Star
                  className="w-3.5 h-3.5 text-blue-600 fill-blue-600 shrink-0"
                  aria-label="Featured product"
                />
              )}
            </div>
            <span className="text-[11px] text-slate-500">
              {row.sku} · {row.jerseyVersion}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'club',
      header: 'Club / Country',
      render: (row) => (
        <div className="flex flex-col">
          <span className="text-slate-800">{row.club}</span>
          <span className="text-[11px] text-slate-400 uppercase">{row.category}</span>
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Price',
      align: 'right',
      sortKey: 'price',
      render: (row) => (
        <div className="flex flex-col items-end">
          <span className="font-mono font-semibold text-slate-900 tabular-nums">
            {formatINR(row.price)}
          </span>
          {row.originalPrice && (
            <span className="font-mono text-[11px] text-slate-400 line-through tabular-nums">
              {formatINR(row.originalPrice)}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'stock',
      header: 'Stock',
      sortKey: 'stock',
      render: (row) => {
        const total = getTotalProductStock(row);
        return (
          <div className="flex items-center gap-2">
            <span className="font-mono text-[12px] text-slate-700 tabular-nums w-8">{total}</span>
            <StatusBadge label={resolveStockLevel(total, settings.lowStockThreshold)} />
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge label={row.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => setPreviewProduct(row)}
            aria-label={`Preview ${row.name}`}
            className="w-8 h-8 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center justify-center"
          >
            <Eye className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingProduct(row);
              setFormOpen(true);
            }}
            aria-label={`Edit ${row.name}`}
            className="w-8 h-8 rounded-md text-slate-500 hover:text-blue-600 hover:bg-blue-50 inline-flex items-center justify-center"
          >
            <Pencil className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setDeletingProduct(row)}
            aria-label={`Delete ${row.name}`}
            className="w-8 h-8 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 inline-flex items-center justify-center"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <AdminSectionHeader
        title="Product Management"
        subtitle={`Managing ${products.length} jerseys in local admin preview state (storefront catalog.ts remains untouched).`}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Product</span>
          </button>
        }
      />

      <SearchFilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search by jersey name, club, SKU, or season..."
      >
        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value as typeof categoryFilter);
            setPage(1);
          }}
          className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[12px] text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="all">All Categories</option>
          <option value="club">Club Kits</option>
          <option value="national">National Teams</option>
          <option value="retro">Retro Classics</option>
          <option value="limited">Limited Edition</option>
        </select>

        <select
          aria-label="Filter by club or country"
          value={clubFilter}
          onChange={(e) => {
            setClubFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[12px] text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="all">All Clubs &amp; Countries</option>
          {ALL_CLUBS.map((c) => (
            <option key={c.code} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </SearchFilterBar>

      <DataTable
        columns={columns}
        rows={paginated}
        rowKey={(r) => r.id}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={handleSort}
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

      <ProductFormModal
        open={formOpen}
        editingProduct={editingProduct}
        onClose={() => setFormOpen(false)}
        onSubmit={(values) => {
          if (editingProduct) {
            updateProduct(editingProduct.id, values);
          } else {
            createProduct(values);
          }
        }}
      />

      {/* Product Preview Drawer */}
      <SlideOverDrawer
        open={Boolean(previewProduct)}
        onClose={() => setPreviewProduct(null)}
        title={previewProduct?.name || 'Product Preview'}
        subtitle={previewProduct ? `${previewProduct.sku} · ${previewProduct.club}` : undefined}
      >
        {previewProduct && (
          <div className="flex flex-col gap-5">
            <div className="aspect-[4/5] rounded-lg border border-slate-200 bg-slate-50 p-4 flex items-center justify-center overflow-hidden">
              <img
                src={previewProduct.img}
                alt={previewProduct.name}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="text-[20px] font-mono font-semibold text-slate-900">
                  {formatINR(previewProduct.price)}
                </span>
                {previewProduct.originalPrice && (
                  <span className="text-[13px] font-mono text-slate-400 line-through">
                    {formatINR(previewProduct.originalPrice)}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <StatusBadge label={previewProduct.status} />
                {previewProduct.featured && <StatusBadge label="Featured" />}
              </div>
            </div>

            <p className="text-[13px] leading-relaxed text-slate-600">
              {previewProduct.description}
            </p>

            <div className="border-t border-slate-200 pt-4 grid grid-cols-2 gap-3 text-[12px]">
              <div>
                <span className="text-slate-400 block">Category</span>
                <span className="font-medium text-slate-900 uppercase">{previewProduct.category}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Season</span>
                <span className="font-medium text-slate-900">{previewProduct.season}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Kit Type</span>
                <span className="font-medium text-slate-900">{previewProduct.kitType}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Version</span>
                <span className="font-medium text-slate-900">{previewProduct.jerseyVersion}</span>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 flex flex-col gap-2">
              <span className="text-[12px] font-semibold text-slate-800">Size-wise Stock</span>
              <div className="grid grid-cols-5 gap-2">
                {previewProduct.availableSizes.map((sz) => (
                  <div
                    key={sz}
                    className="border border-slate-200 rounded-md p-2 text-center bg-slate-50"
                  >
                    <span className="block text-[11px] font-semibold text-slate-600">{sz}</span>
                    <span className="block font-mono text-[13px] font-semibold text-slate-900 mt-0.5">
                      {previewProduct.sizeStock[sz] ?? 0}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </SlideOverDrawer>

      <ConfirmDialog
        open={Boolean(deletingProduct)}
        title="Delete Product Record?"
        message={`Remove "${deletingProduct?.name}" from the admin preview list? This affects local preview state only.`}
        onCancel={() => setDeletingProduct(null)}
        onConfirm={() => {
          if (deletingProduct) deleteProduct(deletingProduct.id);
        }}
      />
    </div>
  );
}
