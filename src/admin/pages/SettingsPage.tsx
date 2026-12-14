import { useState, type FormEvent } from 'react';
import { AdminSectionHeader } from '../components/AdminControls';
import { useAdminStore } from '../hooks/useAdminStore';
import type { AdminSettings } from '../types/admin';

export function SettingsPage() {
  const { settings, updateSettings } = useAdminStore();
  const [form, setForm] = useState<AdminSettings>(() => ({ ...settings }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <AdminSectionHeader
        title="Settings"
        subtitle="Storefront metadata, INR currency rules, and UI preferences (local session only, no backend auth)."
      />

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Store Information & Branding */}
        <section className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col gap-4">
          <div>
            <h2 className="text-[15px] font-semibold text-slate-900">Store Information &amp; Branding</h2>
            <p className="text-[12px] text-slate-500">
              Display details and visual accent preferences for the admin preview.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Store Name</span>
              <input
                type="text"
                value={form.storeName}
                onChange={(e) => setForm((f) => ({ ...f, storeName: e.target.value }))}
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Brand Tagline</span>
              <input
                type="text"
                value={form.storeTagline}
                onChange={(e) => setForm((f) => ({ ...f, storeTagline: e.target.value }))}
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-[12px] font-medium text-slate-700">Storefront Announcement</span>
              <input
                type="text"
                value={form.announcementText}
                onChange={(e) => setForm((f) => ({ ...f, announcementText: e.target.value }))}
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
              />
            </label>
          </div>
        </section>

        {/* Contact Information */}
        <section className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col gap-4">
          <h2 className="text-[15px] font-semibold text-slate-900">Contact Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Support Email</span>
              <input
                type="email"
                value={form.contactEmail}
                onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))}
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Support Phone</span>
              <input
                type="text"
                value={form.contactPhone}
                onChange={(e) => setForm((f) => ({ ...f, contactPhone: e.target.value }))}
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Support Hours</span>
              <input
                type="text"
                value={form.supportHours}
                onChange={(e) => setForm((f) => ({ ...f, supportHours: e.target.value }))}
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Studio / Dispatch Address</span>
              <input
                type="text"
                value={form.storeAddress}
                onChange={(e) => setForm((f) => ({ ...f, storeAddress: e.target.value }))}
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
              />
            </label>
          </div>
        </section>

        {/* Currency & Inventory Rules */}
        <section className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col gap-4">
          <h2 className="text-[15px] font-semibold text-slate-900">Currency &amp; Inventory Rules</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Store Currency</span>
              <input
                type="text"
                readOnly
                value="INR (₹) — Indian Rupee"
                className="px-3 py-2 rounded-md border border-slate-200 bg-slate-50 text-[13px] text-slate-600"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Free Shipping Threshold (₹)</span>
              <input
                type="number"
                min={0}
                value={form.freeShippingThreshold}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    freeShippingThreshold: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Low-Stock Alert Threshold</span>
              <input
                type="number"
                min={1}
                value={form.lowStockThreshold}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    lowStockThreshold: Math.max(1, Number(e.target.value) || 1),
                  }))
                }
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
              />
            </label>
          </div>
        </section>

        {/* Admin Profile & Notification Preferences */}
        <section className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col gap-4">
          <div>
            <h2 className="text-[15px] font-semibold text-slate-900">
              Admin Workspace &amp; Notification Preferences
            </h2>
            <p className="text-[12px] text-slate-500">
              Display preferences only—authentication and RBAC will be connected by backend services.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Operator Display Name</span>
              <input
                type="text"
                value={form.adminDisplayName}
                onChange={(e) => setForm((f) => ({ ...f, adminDisplayName: e.target.value }))}
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Role Label</span>
              <input
                type="text"
                value={form.adminRoleLabel}
                onChange={(e) => setForm((f) => ({ ...f, adminRoleLabel: e.target.value }))}
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Notification Email</span>
              <input
                type="email"
                value={form.adminEmail}
                onChange={(e) => setForm((f) => ({ ...f, adminEmail: e.target.value }))}
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
              />
            </label>
          </div>

          <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px] text-slate-700">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.compactTables}
                onChange={(e) => setForm((f) => ({ ...f, compactTables: e.target.checked }))}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Compact table row density</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.notifyNewOrders}
                onChange={(e) => setForm((f) => ({ ...f, notifyNewOrders: e.target.checked }))}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Alert on new incoming orders</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.notifyLowStock}
                onChange={(e) => setForm((f) => ({ ...f, notifyLowStock: e.target.checked }))}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Alert when jersey stock falls below threshold</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.notifyPendingReviews}
                onChange={(e) => setForm((f) => ({ ...f, notifyPendingReviews: e.target.checked }))}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Alert on pending review moderation</span>
            </label>
          </div>
        </section>

        <div className="flex items-center justify-end gap-2">
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700"
          >
            Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
}
