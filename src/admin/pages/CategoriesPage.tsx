import { useMemo, useState, type FormEvent } from 'react';
import { Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { StatusBadge } from '../components/AdminBadges';
import {
  AdminSectionHeader,
  ConfirmDialog,
  ModalDialog,
  SearchFilterBar,
} from '../components/AdminControls';
import { useAdminStore } from '../hooks/useAdminStore';
import type { AdminCategory, CategoryGroup } from '../types/admin';

const GROUPS: CategoryGroup[] = [
  'Football Clubs',
  'National Teams',
  'Jersey Collections',
  'Retro Collections',
  'Featured Collections',
];

export function CategoriesPage() {
  const { categories, createCategory, updateCategory, deleteCategory } = useAdminStore();
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<'all' | CategoryGroup>('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [deleting, setDeleting] = useState<AdminCategory | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [group, setGroup] = useState<CategoryGroup>('Football Clubs');
  const [description, setDescription] = useState('');
  const [itemCount, setItemCount] = useState('2');
  const [featured, setFeatured] = useState(false);
  const [status, setStatus] = useState<'Active' | 'Hidden'>('Active');
  const [formError, setFormError] = useState<string | null>(null);

  const openModal = (cat: AdminCategory | null) => {
    setEditing(cat);
    if (cat) {
      setName(cat.name);
      setSlug(cat.slug);
      setGroup(cat.group);
      setDescription(cat.description);
      setItemCount(String(cat.itemCount));
      setFeatured(cat.featured);
      setStatus(cat.status);
    } else {
      setName('');
      setSlug('');
      setGroup('Football Clubs');
      setDescription('');
      setItemCount('0');
      setFeatured(false);
      setStatus('Active');
    }
    setFormError(null);
    setFormOpen(true);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories.filter((c) => {
      if (groupFilter !== 'all' && c.group !== groupFilter) return false;
      if (
        q &&
        !(
          c.name.toLowerCase().includes(q) ||
          c.slug.toLowerCase().includes(q) ||
          c.group.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [categories, search, groupFilter]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Category name is required.');
      return;
    }
    const resolvedSlug =
      slug.trim() || name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const payload: Omit<AdminCategory, 'id'> = {
      name: name.trim(),
      slug: resolvedSlug,
      group,
      description: description.trim() || `${name.trim()} football jersey collection.`,
      itemCount: Math.max(0, Number(itemCount) || 0),
      featured,
      status,
    };
    if (editing) updateCategory(editing.id, payload);
    else createCategory(payload);
    setFormOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <AdminSectionHeader
        title="Categories & Collections"
        subtitle="Manage football clubs, national teams, jersey collections, retro archives, and featured highlights."
        actions={
          <button
            type="button"
            onClick={() => openModal(null)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Category</span>
          </button>
        }
      />

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search clubs, national teams, or collections..."
      >
        <select
          aria-label="Filter by category group"
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value as typeof groupFilter)}
          className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[12px] text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="all">All Groups ({categories.length})</option>
          {GROUPS.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </SearchFilterBar>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-10 text-center">
          <p className="text-[14px] font-medium text-slate-800">No categories found</p>
          <p className="text-[12px] text-slate-500 mt-1">
            Adjust your search or group filter to view categories.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((cat) => (
            <article
              key={cat.id}
              className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-medium text-blue-600 uppercase tracking-wider">
                      {cat.group}
                    </span>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <h2 className="text-[15px] font-semibold text-slate-900">{cat.name}</h2>
                      {cat.featured && (
                        <Star
                          className="w-3.5 h-3.5 text-blue-600 fill-blue-600"
                          aria-label="Featured collection"
                        />
                      )}
                    </div>
                  </div>
                  <StatusBadge label={cat.status} />
                </div>
                <p className="text-[12px] leading-relaxed text-slate-500">{cat.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[12px]">
                <span className="text-slate-600 tabular-nums">
                  <strong className="font-semibold text-slate-900">{cat.itemCount}</strong>{' '}
                  {cat.itemCount === 1 ? 'kit' : 'kits'} ·{' '}
                  <code className="text-[11px] text-slate-400">/{cat.slug}</code>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openModal(cat)}
                    aria-label={`Edit ${cat.name}`}
                    className="w-8 h-8 rounded-md text-slate-500 hover:text-blue-600 hover:bg-blue-50 inline-flex items-center justify-center"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(cat)}
                    aria-label={`Delete ${cat.name}`}
                    className="w-8 h-8 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 inline-flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ModalDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Create Category'}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {formError && (
            <div className="px-3 py-2 rounded-md bg-red-50 border border-red-200 text-[12px] text-red-700">
              {formError}
            </div>
          )}

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-slate-700">Category Name *</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Classic 90s Kits"
              className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Group</span>
              <select
                value={group}
                onChange={(e) => setGroup(e.target.value as CategoryGroup)}
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
              >
                {GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Slug</span>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="auto-generated"
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] font-mono focus:border-blue-500 focus:outline-none"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-slate-700">Description</span>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Linked Kits</span>
              <input
                type="number"
                min={0}
                value={itemCount}
                onChange={(e) => setItemCount(e.target.value)}
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Visibility</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'Active' | 'Hidden')}
                className="px-3 py-2 rounded-md border border-slate-200 text-[13px] focus:border-blue-500 focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="Hidden">Hidden</option>
              </select>
            </label>
          </div>

          <label className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>Feature in homepage &amp; collection highlights</span>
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
              {editing ? 'Save Category' : 'Create Category'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Category?"
        message={`Remove "${deleting?.name}" from the admin category directory? This updates preview state only.`}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteCategory(deleting.id);
        }}
      />
    </div>
  );
}
