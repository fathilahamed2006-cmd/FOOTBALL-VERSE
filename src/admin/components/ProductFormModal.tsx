import { useEffect, useState, type FormEvent } from 'react';
import { ALL_CLUBS } from '../../data/catalog';
import {
  ALL_JERSEY_SIZES,
  type JerseySize,
  type JerseyVersion,
  type KitType,
  type ProductCategory,
} from '../../types';
import { LOCAL_IMAGE_OPTIONS } from '../data/mockAdminData';
import type { AdminPublicationStatus, AdminProduct } from '../types/admin';
import { ModalDialog } from './AdminControls';

interface ProductFormModalProps {
  open: boolean;
  editingProduct: AdminProduct | null;
  onClose: () => void;
  onSubmit: (values: Omit<AdminProduct, 'id' | 'sku' | 'updatedAt'>) => void;
}

const CATEGORIES: { value: ProductCategory; label: string }[] = [
  { value: 'club', label: 'Club Kit' },
  { value: 'national', label: 'National Team' },
  { value: 'retro', label: 'Retro Classic' },
  { value: 'limited', label: 'Limited / Special' },
];

const KIT_TYPES: KitType[] = ['Home', 'Away', 'Third', 'Retro', 'Limited', 'Kit Set'];
const VERSIONS: JerseyVersion[] = [
  'Standard Fan Version',
  'Player Version',
  'Retro Edition',
  'Special Edition',
  'Jersey + Shorts Set',
];

const DEFAULT_STOCK: Record<JerseySize, number> = { S: 8, M: 12, L: 10, XL: 6, XXL: 4 };

export function ProductFormModal({
  open,
  editingProduct,
  onClose,
  onSubmit,
}: ProductFormModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('1299');
  const [originalPrice, setOriginalPrice] = useState('');
  const [category, setCategory] = useState<ProductCategory>('club');
  const [club, setClub] = useState('Real Madrid');
  const [season, setSeason] = useState('2025/26');
  const [kitType, setKitType] = useState<KitType>('Home');
  const [jerseyVersion, setJerseyVersion] = useState<JerseyVersion>('Player Version');
  const [availableSizes, setAvailableSizes] = useState<JerseySize[]>(['S', 'M', 'L', 'XL']);
  const [sizeStock, setSizeStock] = useState<Record<JerseySize, number>>(DEFAULT_STOCK);
  const [img, setImg] = useState(LOCAL_IMAGE_OPTIONS[0]?.src || '');
  const [galleryText, setGalleryText] = useState('');
  const [featured, setFeatured] = useState(false);
  const [status, setStatus] = useState<AdminPublicationStatus>('Published');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingProduct) {
      setName(editingProduct.name);
      setDescription(editingProduct.description);
      setPrice(String(editingProduct.price));
      setOriginalPrice(editingProduct.originalPrice ? String(editingProduct.originalPrice) : '');
      setCategory(editingProduct.category);
      setClub(editingProduct.club);
      setSeason(editingProduct.season);
      setKitType(editingProduct.kitType);
      setJerseyVersion(editingProduct.jerseyVersion);
      setAvailableSizes([...editingProduct.availableSizes]);
      setSizeStock({ ...editingProduct.sizeStock });
      setImg(editingProduct.img);
      setGalleryText(editingProduct.gallery.join('\n'));
      setFeatured(editingProduct.featured);
      setStatus(editingProduct.status);
    } else {
      setName('');
      setDescription('');
      setPrice('1299');
      setOriginalPrice('');
      setCategory('club');
      setClub('Real Madrid');
      setSeason('2025/26');
      setKitType('Home');
      setJerseyVersion('Player Version');
      setAvailableSizes(['S', 'M', 'L', 'XL']);
      setSizeStock({ ...DEFAULT_STOCK });
      setImg(LOCAL_IMAGE_OPTIONS[0]?.src || '');
      setGalleryText(LOCAL_IMAGE_OPTIONS[0]?.src || '');
      setFeatured(false);
      setStatus('Published');
    }
    setError(null);
  }, [open, editingProduct]);

  const toggleSize = (sz: JerseySize) => {
    setAvailableSizes((prev) =>
      prev.includes(sz) ? prev.filter((s) => s !== sz) : [...prev, sz],
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numPrice = Number(price);
    const numOriginal = originalPrice.trim() ? Number(originalPrice) : undefined;

    if (!name.trim()) {
      setError('Product name is required.');
      return;
    }
    if (!description.trim()) {
      setError('Product description is required.');
      return;
    }
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      setError('Enter a valid INR price greater than 0.');
      return;
    }
    if (numOriginal !== undefined && (!Number.isFinite(numOriginal) || numOriginal <= numPrice)) {
      setError('Original price must be higher than the active selling price.');
      return;
    }
    if (availableSizes.length === 0) {
      setError('Select at least one available size.');
      return;
    }
    if (!img.trim()) {
      setError('Select or enter a primary local product image path.');
      return;
    }

    const parsedGallery = galleryText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    onSubmit({
      name: name.trim(),
      description: description.trim(),
      price: Math.round(numPrice),
      originalPrice: numOriginal ? Math.round(numOriginal) : undefined,
      category,
      club: club.trim(),
      season: season.trim() || '2025/26',
      kitType,
      jerseyVersion,
      availableSizes,
      sizeStock,
      img: img.trim(),
      gallery: parsedGallery.length > 0 ? parsedGallery : [img.trim()],
      featured,
      status,
    });
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={editingProduct ? `Edit Product — ${editingProduct.sku}` : 'Add New Jersey'}
      subtitle="Changes update local admin preview state only (no backend persistence)."
      maxWidthClass="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <div
            role="alert"
            className="px-3 py-2 rounded-md bg-red-50 border border-red-200 text-[12px] font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1 sm:col-span-2">
            <span className="text-[12px] font-medium text-slate-700">Product Name *</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Real Madrid 2025/26 Home Jersey"
              className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[13px] text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1 sm:col-span-2">
            <span className="text-[12px] font-medium text-slate-700">Product Description *</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jersey silhouette, fabric weave, and crest details..."
              className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[13px] text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-slate-700">Price (INR ₹) *</span>
            <input
              type="number"
              min={1}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[13px] text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-slate-700">Original Price (Optional)</span>
            <input
              type="number"
              min={1}
              value={originalPrice}
              onChange={(e) => setOriginalPrice(e.target.value)}
              placeholder="Leave blank if not discounted"
              className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[13px] text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-slate-700">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ProductCategory)}
              className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[13px] text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-slate-700">Club / Country</span>
            <select
              value={club}
              onChange={(e) => setClub(e.target.value)}
              className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[13px] text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              {ALL_CLUBS.map((c) => (
                <option key={c.code} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-slate-700">Season</span>
            <input
              type="text"
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              placeholder="2025/26"
              className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[13px] text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-slate-700">Jersey Type</span>
            <select
              value={kitType}
              onChange={(e) => setKitType(e.target.value as KitType)}
              className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[13px] text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              {KIT_TYPES.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-slate-700">Version / Silhouette</span>
            <select
              value={jerseyVersion}
              onChange={(e) => setJerseyVersion(e.target.value as JerseyVersion)}
              className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[13px] text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              {VERSIONS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-slate-700">Publication Status</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as AdminPublicationStatus)}
              className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[13px] text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
            </select>
          </label>
        </div>

        {/* Available Sizes & Per-Size Stock */}
        <div className="border border-slate-200 rounded-md p-3.5 bg-slate-50/70 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-slate-800">
              Available Sizes &amp; Stock Quantity per Size
            </span>
            <span className="text-[11px] text-slate-500">Toggle sizes to include</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {ALL_JERSEY_SIZES.map((sz) => {
              const enabled = availableSizes.includes(sz);
              return (
                <div
                  key={sz}
                  className={`border rounded-md p-2 flex flex-col gap-1.5 ${
                    enabled ? 'bg-white border-blue-200' : 'bg-slate-100 border-slate-200 opacity-65'
                  }`}
                >
                  <label className="flex items-center justify-between text-[12px] font-semibold text-slate-800 cursor-pointer">
                    <span>Size {sz}</span>
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={() => toggleSize(sz)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                  </label>
                  <input
                    type="number"
                    min={0}
                    disabled={!enabled}
                    aria-label={`Stock for size ${sz}`}
                    value={sizeStock[sz] ?? 0}
                    onChange={(e) =>
                      setSizeStock((prev) => ({
                        ...prev,
                        [sz]: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="w-full px-2 py-1 rounded border border-slate-200 text-[12px] tabular-nums bg-white disabled:bg-slate-100"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Local Product Image & Gallery */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
          <div className="sm:col-span-9 flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">
                Primary Product Image (Local Asset Preset)
              </span>
              <select
                value={LOCAL_IMAGE_OPTIONS.some((o) => o.src === img) ? img : ''}
                onChange={(e) => {
                  if (e.target.value) setImg(e.target.value);
                }}
                className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[13px] text-slate-900 focus:border-blue-500 focus:outline-none"
              >
                <option value="">Custom local path</option>
                {LOCAL_IMAGE_OPTIONS.map((opt) => (
                  <option key={opt.src} value={opt.src}>
                    {opt.label} — {opt.src}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">Primary Image Path *</span>
              <input
                type="text"
                value={img}
                onChange={(e) => setImg(e.target.value)}
                className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[12px] font-mono text-slate-800 focus:border-blue-500 focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-700">
                Gallery Image Paths (one per line)
              </span>
              <textarea
                rows={2}
                value={galleryText}
                onChange={(e) => setGalleryText(e.target.value)}
                className="px-3 py-2 rounded-md border border-slate-200 bg-white text-[12px] font-mono text-slate-800 focus:border-blue-500 focus:outline-none"
              />
            </label>
          </div>

          <div className="sm:col-span-3 flex flex-col gap-1.5">
            <span className="text-[12px] font-medium text-slate-700">Preview</span>
            <div className="aspect-[4/5] rounded-md border border-slate-200 bg-slate-50 p-2 flex items-center justify-center overflow-hidden">
              {img ? (
                <img src={img} alt="Product preview" className="w-full h-full object-contain" />
              ) : (
                <span className="text-[11px] text-slate-400">No image</span>
              )}
            </div>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          <span>Feature this jersey on storefront highlights</span>
        </label>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md border border-slate-200 bg-white text-[13px] font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700"
          >
            {editingProduct ? 'Save Changes' : 'Create Product'}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
