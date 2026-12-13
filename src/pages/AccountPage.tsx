import { useState, type FormEvent } from 'react';
import { Heart, Info, LogOut, Package, ShoppingBag, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/pricing';

export function AccountPage() {
  const { user, demoOrders, wishlistIds, cartCount, loginDemoUser, logoutDemoUser } = useStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }
    if (mode === 'register' && !name.trim()) {
      setError('Please enter your full name to create a demo profile.');
      return;
    }
    setError(null);
    const displayName =
      mode === 'register'
        ? name.trim()
        : email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

    loginDemoUser({
      name: displayName,
      email: email.trim(),
      phone: phone.trim() || undefined,
      city: city.trim() || undefined,
      signedInAt: new Date().toISOString(),
    });
  };

  return (
    <main className="flex-1 px-4 md:px-12 py-6 md:py-10">
      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        <div className="border-b border-light-outline-variant pb-4">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[12px] text-light-on-surface-variant mb-1.5"
          >
            <Link to="/" className="hover:text-light-primary">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-light-on-surface font-medium">Account</span>
          </nav>
          <h1 className="font-headline text-[32px] md:text-[44px] leading-[34px] md:leading-[46px] font-bold text-light-on-surface uppercase">
            {user ? `Welcome, ${user.name}` : 'Supporter Account'}
          </h1>
        </div>

        {!user ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 md:p-6 flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-2 p-1 bg-light-surface-container-low border border-light-outline-variant rounded">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className={`py-2 rounded font-label text-[13px] font-semibold transition-colors ${
                    mode === 'login'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface hover:text-light-primary'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError(null);
                  }}
                  className={`py-2 rounded font-label text-[13px] font-semibold transition-colors ${
                    mode === 'register'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface hover:text-light-primary'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                {mode === 'register' && (
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[12px] font-semibold text-light-on-surface">
                      Full Name *
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Aarav Mehta"
                      className="px-3.5 py-2.5 bg-light-surface-container-low border border-light-outline-variant rounded text-[13px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                    />
                  </label>
                )}

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    Email Address *
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="px-3.5 py-2.5 bg-light-surface-container-low border border-light-outline-variant rounded text-[13px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    Password *
                  </span>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 4 characters"
                    className="px-3.5 py-2.5 bg-light-surface-container-low border border-light-outline-variant rounded text-[13px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                  />
                </label>

                {mode === 'register' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-[12px] font-semibold text-light-on-surface">
                        Phone (Optional)
                      </span>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="9876543210"
                        className="px-3.5 py-2.5 bg-light-surface-container-low border border-light-outline-variant rounded text-[13px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-[12px] font-semibold text-light-on-surface">
                        City (Optional)
                      </span>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Bengaluru"
                        className="px-3.5 py-2.5 bg-light-surface-container-low border border-light-outline-variant rounded text-[13px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                      />
                    </label>
                  </div>
                )}

                {error && (
                  <p role="alert" className="font-label text-[12px] font-semibold text-light-error">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="mt-1 py-3 bg-light-primary text-light-on-primary rounded font-label text-[14px] font-semibold hover:bg-light-primary-container transition-colors"
                >
                  {mode === 'login' ? 'Sign In to Demo Account' : 'Create Demo Account'}
                </button>
              </form>
            </div>

            <aside className="md:col-span-5 bg-light-surface-container-low border border-light-outline-variant rounded p-5 flex flex-col gap-3">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-label text-[12px] font-semibold uppercase tracking-wider text-light-on-surface">
                    Client-Side Demo Account
                  </h2>
                  <p className="font-body text-[12px] text-light-on-surface-variant mt-1">
                    Signing in persists your supporter profile and pre-fills checkout forms inside
                    your local browser session. No backend credentials or external accounts are
                    created.
                  </p>
                </div>
              </div>
              <div className="border-t border-light-outline-variant pt-3 flex flex-col gap-2 text-[13px]">
                <Link to="/wishlist" className="font-label font-semibold text-light-primary hover:underline">
                  Saved Kits ({wishlistIds.length}) →
                </Link>
                <Link to="/cart" className="font-label font-semibold text-light-primary hover:underline">
                  Shopping Bag ({cartCount}) →
                </Link>
              </div>
            </aside>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-light-surface-container border border-light-outline-variant flex items-center justify-center text-light-primary">
                  <User className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="font-title text-[16px] font-semibold text-light-on-surface truncate">
                    {user.name}
                  </p>
                  <p className="font-body text-[12px] text-light-on-surface-variant truncate">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="border-t border-light-outline-variant pt-3 flex flex-col gap-2 text-[13px]">
                <Link
                  to="/wishlist"
                  className="flex items-center justify-between py-1.5 text-light-on-surface hover:text-light-primary"
                >
                  <span className="inline-flex items-center gap-2">
                    <Heart className="w-4 h-4" aria-hidden="true" />
                    Saved Kits
                  </span>
                  <span className="font-mono text-[12px] tabular-nums">{wishlistIds.length}</span>
                </Link>
                <Link
                  to="/cart"
                  className="flex items-center justify-between py-1.5 text-light-on-surface hover:text-light-primary"
                >
                  <span className="inline-flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    Shopping Bag
                  </span>
                  <span className="font-mono text-[12px] tabular-nums">{cartCount}</span>
                </Link>
              </div>

              <button
                type="button"
                onClick={logoutDemoUser}
                className="mt-1 py-2.5 border border-light-outline-variant rounded font-label text-[12px] font-semibold text-light-on-surface hover:border-light-error hover:text-light-error inline-flex items-center justify-center gap-2 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>

            <div className="md:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
                <h2 className="font-headline text-[22px] font-bold text-light-on-surface flex items-center gap-2">
                  <Package className="w-5 h-5 text-light-primary" aria-hidden="true" />
                  <span>Demonstration Order History</span>
                </h2>
                <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                  {demoOrders.length} {demoOrders.length === 1 ? 'Order' : 'Orders'}
                </span>
              </div>

              {demoOrders.length === 0 ? (
                <div className="py-8 text-center flex flex-col items-center gap-3">
                  <p className="font-body text-[13px] text-light-on-surface-variant">
                    You have not placed any demonstration orders in this session yet.
                  </p>
                  <Link
                    to="/shop"
                    className="px-5 py-2.5 bg-light-primary text-light-on-primary rounded font-label text-[12px] font-semibold"
                  >
                    Shop Jerseys
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {demoOrders.map((order) => (
                    <article
                      key={order.orderNumber}
                      className="border border-light-outline-variant rounded p-4 flex flex-col gap-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[13px] font-semibold text-light-on-surface">
                          {order.orderNumber}
                        </span>
                        <span className="px-2 py-0.5 bg-light-surface-container-low border border-light-outline-variant rounded-[2px] font-label text-[11px] font-semibold text-light-primary">
                          Demo Recorded · {order.paymentMethod}
                        </span>
                      </div>
                      <p className="font-body text-[12px] text-light-on-surface-variant">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}{' '}
                        · {order.items.reduce((sum, i) => sum + i.qty, 0)} kits · Deliver to{' '}
                        {order.city}
                      </p>
                      <div className="flex items-center justify-between pt-1 border-t border-light-outline-variant">
                        <span className="font-body text-[12px] text-light-on-surface truncate max-w-md">
                          {order.items.map((i) => `${i.name} (${i.size})`).join(', ')}
                        </span>
                        <span className="font-mono text-[14px] font-bold text-light-on-surface tabular-nums shrink-0">
                          {formatINR(order.total)}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
