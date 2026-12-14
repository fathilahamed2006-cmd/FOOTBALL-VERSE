import { useEffect, useState, type ReactNode } from 'react';
import {
  Bell,
  Boxes,
  ChevronDown,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShoppingCart,
  TicketPercent,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { getTotalProductStock } from '../data/mockAdminData';
import { useAdminStore } from '../hooks/useAdminStore';

interface NavItem {
  label: string;
  to: string;
  end?: boolean;
  icon: typeof LayoutDashboard;
}

const ADMIN_NAV_ITEMS: NavItem[] = [
  { label: 'Overview', to: '/admin', end: true, icon: LayoutDashboard },
  { label: 'Products', to: '/admin/products', icon: Package },
  { label: 'Categories', to: '/admin/categories', icon: FolderTree },
  { label: 'Inventory', to: '/admin/inventory', icon: Boxes },
  { label: 'Orders', to: '/admin/orders', icon: ShoppingCart },
  { label: 'Customers', to: '/admin/customers', icon: Users },
  { label: 'Coupons', to: '/admin/coupons', icon: TicketPercent },
  { label: 'Reviews', to: '/admin/reviews', icon: MessageSquareText },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const {
    products,
    orders,
    reviews,
    settings,
    globalSearch,
    setGlobalSearch,
    toastMsg,
  } = useAdminStore();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const currentNav =
    ADMIN_NAV_ITEMS.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
    ) || ADMIN_NAV_ITEMS[0];

  const lowStockCount = products.filter(
    (p) => getTotalProductStock(p) <= settings.lowStockThreshold,
  ).length;
  const pendingReviewCount = reviews.filter((r) => r.status === 'Pending').length;
  const processingOrdersCount = orders.filter((o) => o.fulfilmentStatus === 'Processing').length;
  const alertTotal = lowStockCount + pendingReviewCount + processingOrdersCount;

  const renderSidebarLinks = (isCollapsed: boolean) => (
    <nav aria-label="Admin Sidebar Navigation" className="flex-1 px-2.5 py-3 flex flex-col gap-0.5 overflow-y-auto">
      {ADMIN_NAV_ITEMS.map(({ label, to, end, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          title={isCollapsed ? label : undefined}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded-md text-[13px] font-medium transition-colors ${
              isActive
                ? 'bg-blue-50 text-blue-700 border border-blue-200/80'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
            } ${isCollapsed ? 'justify-center px-2' : ''}`
          }
        >
          <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
          {!isCollapsed && <span className="truncate">{label}</span>}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex font-body">
      {/* Desktop Fixed / Collapsible Left Sidebar */}
      <aside
        className={`hidden md:flex flex-col bg-white border-r border-slate-200 sticky top-0 h-screen shrink-0 transition-[width] duration-200 ${
          collapsed ? 'w-16' : 'w-60'
        }`}
      >
        <div className="h-14 px-3.5 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <Link to="/admin" className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-md bg-slate-900 text-white flex items-center justify-center shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" className="w-5 h-5" aria-hidden="true">
                <path
                  d="M15 20h14.5v5.2H20.8v4.5h7.6v5h-7.6V44H15V20zm17.5 0h6.1l4.4 16.5L47.4 20h6L46 44h-6.1l-7.4-24z"
                  fill="currentColor"
                />
              </svg>
            </span>
            {!collapsed && (
              <div className="flex flex-col min-w-0">
                <span className="font-headline text-[15px] font-bold tracking-tight uppercase text-slate-900 leading-none truncate">
                  {settings.storeName}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-600 mt-0.5">
                  Admin Console
                </span>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="w-7 h-7 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center shrink-0"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {renderSidebarLinks(collapsed)}

        <div className="p-3 border-t border-slate-200 shrink-0">
          <Link
            to="/"
            className={`flex items-center gap-2 px-2.5 py-2 rounded-md text-[12px] font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {!collapsed && <span>View Storefront</span>}
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-slate-900/40"
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82%] h-full bg-white border-r border-slate-200 flex flex-col shadow-xl">
            <div className="h-14 px-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded bg-slate-900 text-white flex items-center justify-center text-[11px] font-bold">
                  FV
                </span>
                <span className="font-headline text-[15px] font-bold uppercase text-slate-900">
                  Admin Console
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close admin menu"
                className="w-8 h-8 rounded text-slate-500 hover:bg-slate-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            {renderSidebarLinks(false)}
            <div className="p-3 border-t border-slate-200">
              <Link
                to="/"
                className="flex items-center gap-2 px-3 py-2 rounded-md text-[12px] font-medium text-slate-600 hover:bg-slate-100"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>View Storefront</span>
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin navigation"
              className="md:hidden w-9 h-9 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center shrink-0"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>

            {/* Breadcrumb Navigation */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12px] min-w-0">
              <Link to="/admin" className="text-slate-500 hover:text-slate-800 whitespace-nowrap">
                Admin
              </Link>
              <span className="text-slate-400" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">{currentNav.label}</span>
            </nav>

            <span className="hidden lg:inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200 whitespace-nowrap">
              Frontend Preview · Sample Data
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Global Search Interface */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (globalSearch.trim() && location.pathname === '/admin') {
                  navigate('/admin/products');
                }
              }}
              className="hidden sm:block relative w-52 lg:w-64"
            >
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Quick search products, orders..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-[12px] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none"
              />
            </form>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label={`Notifications (${alertTotal})`}
                className="relative w-9 h-9 rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 flex items-center justify-center"
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                {alertTotal > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-blue-600 text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {alertTotal}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-lg shadow-lg p-3 z-40">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-[12px] font-semibold text-slate-900">
                      Preview Alerts
                    </span>
                    <span className="text-[11px] text-slate-400">Sample state</span>
                  </div>
                  <div className="flex flex-col divide-y divide-slate-100 text-[12px]">
                    <button
                      type="button"
                      onClick={() => navigate('/admin/orders')}
                      className="py-2 text-left hover:text-blue-600 flex items-center justify-between"
                    >
                      <span>Orders awaiting processing</span>
                      <strong className="tabular-nums">{processingOrdersCount}</strong>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/admin/inventory')}
                      className="py-2 text-left hover:text-blue-600 flex items-center justify-between"
                    >
                      <span>Low / out-of-stock jerseys</span>
                      <strong className="tabular-nums">{lowStockCount}</strong>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/admin/reviews')}
                      className="py-2 text-left hover:text-blue-600 flex items-center justify-between"
                    >
                      <span>Pending review moderation</span>
                      <strong className="tabular-nums">{pendingReviewCount}</strong>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Admin Profile Menu (UI-only preferences, no auth) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                aria-label="Admin profile menu"
                className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-left"
              >
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
                  {settings.adminDisplayName.slice(0, 2).toUpperCase()}
                </span>
                <span className="hidden md:block text-[12px] font-medium text-slate-800 max-w-[120px] truncate">
                  {settings.adminDisplayName}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-lg shadow-lg p-2 z-40 text-[12px]">
                  <div className="px-2.5 py-2 border-b border-slate-100">
                    <p className="font-semibold text-slate-900 truncate">
                      {settings.adminDisplayName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">{settings.adminRoleLabel}</p>
                  </div>
                  <div className="pt-1 flex flex-col">
                    <Link
                      to="/admin/settings"
                      className="px-2.5 py-1.5 rounded text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                    >
                      Admin Preferences
                    </Link>
                    <Link
                      to="/"
                      className="px-2.5 py-1.5 rounded text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                    >
                      Open Storefront
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Workspace Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Subtle Toast Banner */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 bg-slate-900 text-white text-[12px] font-medium px-4 py-2.5 rounded-md shadow-lg border border-slate-700"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
