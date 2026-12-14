import { useMemo, useState } from 'react';
import { Check, Star, X } from 'lucide-react';
import { StatusBadge } from '../components/AdminBadges';
import { AdminSectionHeader, SearchFilterBar } from '../components/AdminControls';
import { useAdminStore } from '../hooks/useAdminStore';
import type { ReviewStatus } from '../types/admin';

export function ReviewsPage() {
  const { reviews, updateReviewStatus } = useAdminStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ReviewStatus>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (
        q &&
        !(
          r.customerName.toLowerCase().includes(q) ||
          r.productName.toLowerCase().includes(q) ||
          r.content.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [reviews, search, statusFilter]);

  return (
    <div className="flex flex-col gap-5">
      <AdminSectionHeader
        title="Review Moderation"
        subtitle="Approve or reject sample customer product reviews using local frontend state."
      />

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search reviews by customer, product, or comment..."
      >
        <select
          aria-label="Filter by review status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[12px] text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="all">All Statuses ({reviews.length})</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </SearchFilterBar>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-10 text-center">
          <p className="text-[14px] font-medium text-slate-800">No reviews match your filter</p>
          <p className="text-[12px] text-slate-500 mt-1">
            Try switching the status filter or clearing your search query.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((rev) => (
            <article
              key={rev.id}
              className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="flex flex-col gap-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[13px] font-semibold text-slate-900">
                    {rev.customerName}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="text-[12px] font-medium text-blue-700">{rev.productName}</span>
                  <StatusBadge label={rev.status} />
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5" aria-label={`${rev.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-3.5 h-3.5 ${
                          n <= rev.rating
                            ? 'text-amber-500 fill-amber-400'
                            : 'text-slate-200 fill-slate-200'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-slate-400 tabular-nums">{rev.date}</span>
                </div>

                <p className="text-[13px] font-medium text-slate-800 mt-1">{rev.title}</p>
                <p className="text-[13px] leading-relaxed text-slate-600">{rev.content}</p>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                <button
                  type="button"
                  disabled={rev.status === 'Approved'}
                  onClick={() => updateReviewStatus(rev.id, 'Approved')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 text-[12px] font-medium hover:bg-emerald-100 disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Approve</span>
                </button>
                <button
                  type="button"
                  disabled={rev.status === 'Rejected'}
                  onClick={() => updateReviewStatus(rev.id, 'Rejected')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-red-200 bg-red-50 text-red-700 text-[12px] font-medium hover:bg-red-100 disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reject</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
