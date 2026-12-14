import { useMemo, useState } from 'react';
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
import type { AdminCustomer, CustomerStatus } from '../types/admin';

export function CustomersPage() {
  const { customers, orders, settings } = useAdminStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | CustomerStatus>('all');
  const [selected, setSelected] = useState<AdminCustomer | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (
        q &&
        !(
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [customers, search, statusFilter]);

  const customerOrders = useMemo(() => {
    if (!selected) return [];
    return orders.filter((o) => o.customerId === selected.id);
  }, [orders, selected]);

  const columns: DataColumn<AdminCustomer>[] = [
    {
      key: 'name',
      header: 'Customer',
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-medium text-slate-900">{row.name}</span>
          <span className="text-[11px] text-slate-500">{row.email}</span>
        </div>
      ),
    },
    {
      key: 'city',
      header: 'Location',
      render: (row) => <span className="text-slate-700">{row.city}</span>,
    },
    {
      key: 'orders',
      header: 'Orders',
      align: 'right',
      render: (row) => <span className="font-mono tabular-nums">{row.totalOrders}</span>,
    },
    {
      key: 'spent',
      header: 'Total Spent (Sample)',
      align: 'right',
      render: (row) => (
        <span className="font-mono font-semibold text-slate-900 tabular-nums">
          {formatINR(row.totalSpent)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge label={row.status} />,
    },
    {
      key: 'actions',
      header: 'Profile',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelected(row)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-[12px] font-medium text-slate-700 hover:border-blue-500 hover:text-blue-700"
        >
          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
          <span>View</span>
        </button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <AdminSectionHeader
        title="Customers"
        subtitle="Sample supporter directory with profile and order history preview."
      />

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search sample customers by name, email, or city..."
      >
        <select
          aria-label="Filter by customer status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[12px] text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="VIP">VIP</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </SearchFilterBar>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(r) => r.id}
        compact={settings.compactTables}
      />

      <SlideOverDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || 'Customer Preview'}
        subtitle={selected ? `Sample customer · Joined ${selected.joinedAt}` : undefined}
      >
        {selected && (
          <div className="flex flex-col gap-5">
            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 flex flex-col gap-2 text-[13px]">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900">{selected.name}</span>
                <StatusBadge label={selected.status} />
              </div>
              <p className="text-slate-600">{selected.email}</p>
              <p className="text-slate-600">
                {selected.phone} · {selected.city}
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 mt-1">
                <div>
                  <span className="text-[11px] text-slate-400 block">Sample Orders</span>
                  <strong className="font-mono text-[15px] text-slate-900">
                    {selected.totalOrders}
                  </strong>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">Lifetime Spend</span>
                  <strong className="font-mono text-[15px] text-slate-900">
                    {formatINR(selected.totalSpent)}
                  </strong>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="text-[12px] font-semibold uppercase tracking-wider text-slate-500">
                Order History Preview
              </h3>
              {customerOrders.length === 0 ? (
                <p className="text-[13px] text-slate-500 border border-slate-200 rounded-lg p-4">
                  No recent orders in current sample queue.
                </p>
              ) : (
                <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
                  {customerOrders.map((ord) => (
                    <div key={ord.id} className="p-3.5 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-[12px] font-semibold text-slate-900">
                          {ord.id}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {ord.date} · {ord.items.length}{' '}
                          {ord.items.length === 1 ? 'line item' : 'line items'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge label={ord.fulfilmentStatus} />
                        <span className="font-mono text-[13px] font-semibold text-slate-900 tabular-nums">
                          {formatINR(ord.totalAmount)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </SlideOverDrawer>
    </div>
  );
}
