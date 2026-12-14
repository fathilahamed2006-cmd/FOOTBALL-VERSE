import { useEffect, useMemo, useState } from 'react';
import { Eye } from 'lucide-react';
import { formatINR } from '../../utils/pricing';
import { StatusBadge } from '../components/AdminBadges';
import {
  AdminSectionHeader,
  SearchFilterBar,
  SlideOverDrawer,
} from '../components/AdminControls';
import { DataTable, type DataColumn } from '../components/DataTable';
import { useAdminStore } from '../hooks/useAdminStore';
import type { AdminOrder, FulfilmentStatus, PaymentStatus } from '../types/admin';

const PAYMENT_STATUSES: PaymentStatus[] = ['Paid', 'Pending', 'Refunded'];
const FULFILMENT_STATUSES: FulfilmentStatus[] = [
  'Processing',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export function OrdersPage() {
  const { orders, settings, globalSearch, updateOrderStatus } = useAdminStore();
  const [search, setSearch] = useState(globalSearch);
  const [paymentFilter, setPaymentFilter] = useState<'all' | PaymentStatus>('all');
  const [fulfilmentFilter, setFulfilmentFilter] = useState<'all' | FulfilmentStatus>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (globalSearch !== search) setSearch(globalSearch);
  }, [globalSearch]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (paymentFilter !== 'all' && o.paymentStatus !== paymentFilter) return false;
      if (fulfilmentFilter !== 'all' && o.fulfilmentStatus !== fulfilmentFilter) return false;
      if (
        q &&
        !(
          o.id.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerEmail.toLowerCase().includes(q) ||
          o.city.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [orders, search, paymentFilter, fulfilmentFilter]);

  const activeOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId],
  );

  const columns: DataColumn<AdminOrder>[] = [
    {
      key: 'id',
      header: 'Order ID',
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedOrderId(row.id)}
          className="font-mono text-[12px] font-semibold text-blue-700 hover:underline"
        >
          {row.id}
        </button>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-medium text-slate-900">{row.customerName}</span>
          <span className="text-[11px] text-slate-500">{row.customerEmail}</span>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Order Date',
      render: (row) => <span className="text-[12px] text-slate-600 tabular-nums">{row.date}</span>,
    },
    {
      key: 'summary',
      header: 'Product Summary',
      render: (row) => {
        const first = row.items[0];
        const totalUnits = row.items.reduce((s, it) => s + it.qty, 0);
        return (
          <div className="flex flex-col min-w-[180px]">
            <span className="text-[13px] text-slate-800 truncate max-w-[230px]">
              {first ? `${first.productName} (${first.size})` : '—'}
            </span>
            <span className="text-[11px] text-slate-500">
              {totalUnits} {totalUnits === 1 ? 'item' : 'items'}
              {row.items.length > 1 ? ` · +${row.items.length - 1} more` : ''}
            </span>
          </div>
        );
      },
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (row) => (
        <span className="font-mono font-semibold text-slate-900 tabular-nums">
          {formatINR(row.totalAmount)}
        </span>
      ),
    },
    {
      key: 'payment',
      header: 'Payment',
      render: (row) => <StatusBadge label={row.paymentStatus} />,
    },
    {
      key: 'fulfilment',
      header: 'Fulfilment',
      render: (row) => <StatusBadge label={row.fulfilmentStatus} />,
    },
    {
      key: 'actions',
      header: 'Details',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedOrderId(row.id)}
          aria-label={`Inspect order ${row.id}`}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-[12px] font-medium text-slate-700 hover:border-blue-500 hover:text-blue-700"
        >
          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Inspect</span>
        </button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <AdminSectionHeader
        title="Orders"
        subtitle="Sample order queue. Status updates operate on local frontend state for demonstration."
      />

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by Order ID, customer name, email, or city..."
      >
        <select
          aria-label="Filter by payment status"
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value as typeof paymentFilter)}
          className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[12px] text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="all">All Payment Statuses</option>
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by fulfilment status"
          value={fulfilmentFilter}
          onChange={(e) => setFulfilmentFilter(e.target.value as typeof fulfilmentFilter)}
          className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[12px] text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="all">All Fulfilment Statuses</option>
          {FULFILMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </SearchFilterBar>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(r) => r.id}
        compact={settings.compactTables}
      />

      {/* Order Detail Slide-Over Drawer */}
      <SlideOverDrawer
        open={Boolean(activeOrder)}
        onClose={() => setSelectedOrderId(null)}
        title={activeOrder ? `Order ${activeOrder.id}` : 'Order Details'}
        subtitle={activeOrder ? `Sample order placed on ${activeOrder.date}` : undefined}
      >
        {activeOrder && (
          <div className="flex flex-col gap-5">
            {/* Status Controls */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Payment Status
                </span>
                <select
                  value={activeOrder.paymentStatus}
                  onChange={(e) =>
                    updateOrderStatus(activeOrder.id, {
                      paymentStatus: e.target.value as PaymentStatus,
                    })
                  }
                  className="px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-[13px] text-slate-900 focus:border-blue-500 focus:outline-none"
                >
                  {PAYMENT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Fulfilment Status
                </span>
                <select
                  value={activeOrder.fulfilmentStatus}
                  onChange={(e) =>
                    updateOrderStatus(activeOrder.id, {
                      fulfilmentStatus: e.target.value as FulfilmentStatus,
                    })
                  }
                  className="px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-[13px] text-slate-900 focus:border-blue-500 focus:outline-none"
                >
                  {FULFILMENT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Customer & Delivery */}
            <div className="border border-slate-200 rounded-lg p-4 flex flex-col gap-1.5 text-[13px]">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Customer &amp; Delivery
              </span>
              <p className="font-semibold text-slate-900">{activeOrder.customerName}</p>
              <p className="text-slate-600">
                {activeOrder.customerEmail} · {activeOrder.customerPhone}
              </p>
              <p className="text-slate-600">
                {activeOrder.shippingAddress}, {activeOrder.city}
              </p>
              <p className="text-[12px] text-slate-500 pt-1">
                Payment Method: <strong className="text-slate-800">{activeOrder.paymentMethod}</strong>
              </p>
            </div>

            {/* Items */}
            <div className="flex flex-col gap-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Order Items
              </span>
              <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
                {activeOrder.items.map((item, idx) => (
                  <div key={`${item.productId}-${item.size}-${idx}`} className="p-3 flex items-center gap-3">
                    <img
                      src={item.img}
                      alt={item.productName}
                      className="w-11 h-12 rounded border border-slate-200 bg-slate-50 object-contain p-0.5 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-slate-900 truncate">
                        {item.productName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Size {item.size} · Qty {item.qty} × {formatINR(item.unitPrice)}
                      </p>
                    </div>
                    <span className="font-mono text-[13px] font-semibold text-slate-900 tabular-nums">
                      {formatINR(item.unitPrice * item.qty)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <div className="border-t border-slate-200 pt-4 flex flex-col gap-1.5 text-[13px]">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatINR(activeOrder.subtotal)}</span>
              </div>
              {activeOrder.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span className="font-mono tabular-nums">−{formatINR(activeOrder.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="font-mono tabular-nums">
                  {activeOrder.shippingFee === 0 ? 'Free' : formatINR(activeOrder.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-[15px] font-semibold text-slate-900 pt-2 border-t border-slate-200">
                <span>Total Amount</span>
                <span className="font-mono tabular-nums">{formatINR(activeOrder.totalAmount)}</span>
              </div>
            </div>
          </div>
        )}
      </SlideOverDrawer>
    </div>
  );
}
