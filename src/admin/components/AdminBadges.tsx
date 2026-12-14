import type { AdminStockLevel } from '../types/admin';

type BadgeTone = 'neutral' | 'blue' | 'green' | 'amber' | 'red';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  red: 'bg-red-50 text-red-700 border-red-200',
};

const STATUS_TONE_MAP: Record<string, BadgeTone> = {
  Published: 'green',
  Active: 'green',
  Paid: 'green',
  Delivered: 'green',
  Approved: 'green',
  'In Stock': 'green',
  VIP: 'blue',
  Packed: 'blue',
  Shipped: 'blue',
  Featured: 'blue',
  Pending: 'amber',
  Processing: 'amber',
  'Low Stock': 'amber',
  Draft: 'neutral',
  Hidden: 'neutral',
  Inactive: 'neutral',
  Refunded: 'red',
  Cancelled: 'red',
  Rejected: 'red',
  'Out of Stock': 'red',
};

export function StatusBadge({
  label,
  tone,
}: {
  label: string;
  tone?: BadgeTone;
}) {
  const resolved = tone ?? STATUS_TONE_MAP[label] ?? 'neutral';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border whitespace-nowrap ${TONE_CLASSES[resolved]}`}
    >
      {label}
    </span>
  );
}

export function resolveStockLevel(totalStock: number, lowThreshold = 15): AdminStockLevel {
  if (totalStock <= 0) return 'Out of Stock';
  if (totalStock <= lowThreshold) return 'Low Stock';
  return 'In Stock';
}
