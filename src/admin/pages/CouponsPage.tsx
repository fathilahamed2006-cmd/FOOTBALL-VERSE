import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { formatINR } from '../../utils/pricing';
import { StatusBadge } from '../components/AdminBadges';
import {
  AdminSectionHeader,
  ConfirmDialog,
  ModalDialog,
} from '../components/AdminControls';
import { DataTable, type DataColumn } from '../components/DataTable';
import { useAdminStore } from '../hooks/useAdminStore';
import type { AdminCoupon, DiscountType } from '../types/admin';

export function CouponsPage() {
  const { coupons, settings, createCoupon, updateCoupon, toggleCouponActive, deleteCoupon } =
    useAdminStore();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCoupon | null>(null);
  const [deleting, setDeleting] = useState<AdminCoupon | null>(null);

  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<DiscountType>('percentage');
  const [discountValue, setDiscountValue] = useState('10');
  const [expiryDate, setExpiryDate] = useState('2027-03-31');
  const [usageLimit, setUsageLimit] = useState('200');
  const [active, setActive] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const openModal = (coupon: AdminCoupon | null) => {
    setEditing(coupon);
    if (coupon) {
      setCode(coupon.code);
      setDescription(coupon.description);
      setDiscountType(coupon.discountType);
      setDiscountValue(String(coupon.discountValue));
      setExpiryDate(coupon.expiryDate);
      setUsageLimit(String(coupon.usageLimit));
      setActive(coupon.active);
    } else {
      setCode('');
      setDescription('');
      setDiscountType('percentage');
      setDiscountValue('10');
      setExpiryDate('2027-03-31');
      setUsageLimit('200');
      setActive(true);
    }
    setError(null);
    setFormOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase().replace(/\s+/g, '');
    const val = Number(discountValue);
    const limit = Number(usageLimit);

    if (!cleanCode) {
      setError('Coupon code is required.');
      return;
    }
    if (!Number.isFinite(val) || val <= 0) {
      setError('Discount value must be greater than 0.');
      return;
    }
    if (discountType === 'percentage' && val > 90) {
      setError('Percentage discount cannot exceed 90%.');
      return;
    }
    if (!Number.isFinite(limit) || limit < 1) {
      setError('Usage limit must be at least 1.');
      return;
    }

    const payload: Omit<AdminCoupon, 'id' | 'usedCount'> = {
      code: cleanCode,
      description: description.trim() || `${cleanCode} promotional code`,
      discountType,
      discountValue: Math.round(val),
      expiryDate: expiryDate || '2027-03-31',
      usageLimit: Math.round(limit),
      active,
    };
    if (editing) updateCoupon(editing.id, payload);
    else createCoupon(payload);
    setFormOpen(false);
  };

  const columns: DataColumn<AdminCoupon>[] = [
    {
      key: 'code',
      header: 'Coupon Code',
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-mono text-[13px] font-semibold text-slate-900">{row.code}</span>
          <span className="text-[11px] text-slate-500">{row.description}</span>
        </div>
      ),
    },
    {
      key: 'discount',
      header: 'Discount',
      render: (row) => (
        <span className="font-mono text-[13px] font-medium text-slate-800">
          {row.discountType === 'percentage'
            ? `${row.discountValue}% Off`
            : `${formatINR(row.discountValue)} Off`}
        </span>
      ),
    },
    {
      key: 'expiry',
      header: 'Expiry Date',
      render: (row) => <span className="text-[12px] text-slate-600 tabular-nums">{row.expiryDate}</span>,
    },
    {
      key: 'usage',
      header: 'Usage',
      render: (row) => (
        <span className="font-mono text-[12px] text-slate-700 tabular-nums">
          {row.usedCount} / {row.usageLimit}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <button
          type="button"
          onClick={() => toggleCouponActive(row.id)}
          title="Toggle active status"
          className="cursor-pointer"
        >
          <StatusBadge label={row.active ? 'Active' : 'Inactive'} />
        </button>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => openModal(row)}
            aria-label={`Edit ${row.code}`}
            className="w-8 h-8 rounded-md text-slate-500 hover:text-blue-600 hover:bg-blue-50 inline-flex items-center justify-center"
          >
            <Pencil className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setDeleting(row)}
            aria-label={`Delete ${row.code}`}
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
        title="Coupons & Promotions"
        subtitle="Create, edit, and toggle promotional codes in local preview state."
        actions={
          <button
            type="button"
            onClick={() => openModal(null)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Create Coupon</span>
          </button>
        }
      />

      <DataTable
        columns={columns}
        rows={coupons}
        rowKey={(r) => r.id}
        compact={settings.compactTables}
      />

      <ModalDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit Coupon — ${editing.code}` : 'Create Coupon'}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <div className="px-3 py-2 rounded-md bg-red-50 border border-red-200 text-[12px] text-red-700">
              {error}
            </div>
          )}

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-slate-700">Coupon Code *</span>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. UCL20"
              className="px-3 py-2 rounded-md border border-slate-200 font-mono text-[13px] uppercase focus:border-blue-500 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-slate-700">Description</span>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description of offer"
              className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Discount Type</span>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as DiscountType)}
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">
                Discount Value ({discountType === 'percentage' ? '%' : '₹'}) *
              </span>
              <input
                type="number"
                min={1}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Expiry Date</span>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Usage Limit *</span>
              <input
                type="number"
                min={1}
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
              />
            </label>
          </div>

          <label className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>Active coupon</span>
          </label>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-md border border-slate-200 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700"
            >
              {editing ? 'Save Coupon' : 'Create Coupon'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Coupon?"
        message={`Delete coupon "${deleting?.code}" from local admin preview state?`}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteCoupon(deleting.id);
        }}
      />
    </div>
  );
}
