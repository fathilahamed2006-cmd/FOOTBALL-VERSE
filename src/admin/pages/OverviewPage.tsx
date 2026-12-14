import {
  Activity,
  AlertTriangle,
  IndianRupee,
  Package,
  ShoppingCart,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatINR } from '../../utils/pricing';
import { resolveStockLevel, StatusBadge } from '../components/AdminBadges';
import { RevenueAreaChart, SalesBarChart } from '../components/AdminCharts';
import { AdminSectionHeader, MetricCard } from '../components/AdminControls';
import { DataTable, type DataColumn } from '../components/DataTable';
import {
  getTotalProductStock,
  SAMPLE_CATEGORY_SALES,
  SAMPLE_REVENUE_SERIES,
} from '../data/mockAdminData';
import { useAdminStore } from '../hooks/useAdminStore';
import type { AdminOrder } from '../types/admin';

export function OverviewPage() {
  const { products, orders, customers, activities, settings } = useAdminStore();

  const sampleRevenueTotal = orders
    .filter((o) => o.paymentStatus !== 'Refunded')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const lowStockProducts = products
    .filter((p) => getTotalProductStock(p) <= settings.lowStockThreshold)
    .slice(0, 5);

  const topSellingProducts = [...products].slice(0, 4);

  const orderColumns: DataColumn<AdminOrder>[] = [
    {
      key: 'id',
      header: 'Order ID',
      render: (row) => (
        <Link to="/admin/orders" className="font-mono text-[12px] font-semibold text-blue-700 hover:underline">
          {row.id}
        </Link>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-medium text-slate-900">{row.customerName}</span>
          <span className="text-[11px] text-slate-500">{row.city}</span>
        </div>
      ),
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
  ];

  return (
    <div className="flex flex-col gap-6">
      <AdminSectionHeader
        title="Dashboard Overview"
        subtitle="Sample frontend analytics and merchandising preview. All figures below are illustrative demo data."
        actions={
          <Link
            to="/admin/products"
            className="px-3.5 py-2 rounded-md bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700 transition-colors"
          >
            Manage Catalog
          </Link>
        }
      />

      {/* KPI Metrics */}
      <section aria-label="Sample Store KPIs" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Sample Revenue"
          value={formatINR(sampleRevenueTotal + 682900)}
          delta="+14.2% sample"
          hint={`Active sample orders total: ${formatINR(sampleRevenueTotal)}`}
          icon={<IndianRupee className="w-4 h-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Total Orders (Sample)"
          value={String(orders.length + 522)}
          delta={`${orders.length} recent`}
          hint="Demo order queue synced with Orders page"
          icon={<ShoppingCart className="w-4 h-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Total Products"
          value={String(products.length)}
          delta={`${products.filter((p) => p.status === 'Published').length} live`}
          hint="Seeded from existing 40-kit catalog"
          icon={<Package className="w-4 h-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Total Customers (Sample)"
          value={String(customers.length + 312)}
          delta={`${customers.filter((c) => c.status === 'VIP').length} VIP sample`}
          hint="Sample supporter CRM directory"
          icon={<Users className="w-4 h-4" aria-hidden="true" />}
        />
      </section>

      {/* Analytics Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <RevenueAreaChart seriesMap={SAMPLE_REVENUE_SERIES} />
        </div>
        <div className="lg:col-span-5">
          <SalesBarChart data={SAMPLE_CATEGORY_SALES} />
        </div>
      </section>

      {/* Recent Orders + Top Selling Jerseys */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-7 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-slate-900">Recent Sample Orders</h2>
            <Link to="/admin/orders" className="text-[12px] font-medium text-blue-600 hover:underline">
              View All Orders
            </Link>
          </div>
          <DataTable
            columns={orderColumns}
            rows={orders.slice(0, 5)}
            rowKey={(o) => o.id}
            compact={settings.compactTables}
          />
        </div>

        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-lg p-4 sm:p-5 flex flex-col gap-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" aria-hidden="true" />
              <h2 className="text-[15px] font-semibold text-slate-900">Top-Selling Jerseys (Sample)</h2>
            </div>
            <Link to="/admin/products" className="text-[12px] font-medium text-blue-600 hover:underline">
              All Products
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {topSellingProducts.map((p, idx) => (
              <div key={p.id} className="py-2.5 flex items-center gap-3">
                <span className="text-[11px] font-mono text-slate-400 w-4">#{idx + 1}</span>
                <img
                  src={p.img}
                  alt={p.name}
                  className="w-10 h-11 rounded border border-slate-200 bg-slate-50 object-contain p-0.5 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-slate-900 truncate">{p.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {p.jerseyVersion} · {p.season}
                  </p>
                </div>
                <span className="font-mono text-[12px] font-semibold text-slate-900 tabular-nums">
                  {formatINR(p.price)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Low Stock Products + Recent Admin Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-4 sm:p-5 flex flex-col gap-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" aria-hidden="true" />
              <h2 className="text-[15px] font-semibold text-slate-900">Low-Stock Products</h2>
            </div>
            <Link to="/admin/inventory" className="text-[12px] font-medium text-blue-600 hover:underline">
              Open Inventory
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="text-[13px] text-slate-500 py-4">
              All products are above the {settings.lowStockThreshold}-unit threshold.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {lowStockProducts.map((p) => {
                const total = getTotalProductStock(p);
                return (
                  <div key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={p.img}
                        alt={p.name}
                        className="w-9 h-10 rounded border border-slate-200 bg-slate-50 object-contain p-0.5 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-slate-900 truncate">{p.name}</p>
                        <p className="text-[11px] text-slate-500">{p.sku}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-[12px] text-slate-700 tabular-nums">
                        {total} left
                      </span>
                      <StatusBadge label={resolveStockLevel(total, settings.lowStockThreshold)} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-4 sm:p-5 flex flex-col gap-3.5">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-600" aria-hidden="true" />
            <h2 className="text-[15px] font-semibold text-slate-900">Recent Admin Activity</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {activities.slice(0, 6).map((act) => (
              <div key={act.id} className="py-2.5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13px] text-slate-900">
                    <strong className="font-medium">{act.action}</strong>{' '}
                    <span className="text-slate-600">— {act.target}</span>
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{act.actor}</p>
                </div>
                <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                  {act.timestamp}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
