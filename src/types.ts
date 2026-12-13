export type JerseySize = 'S' | 'M' | 'L' | 'XL' | 'XXL';

export const ALL_JERSEY_SIZES: JerseySize[] = ['S', 'M', 'L', 'XL', 'XXL'];

export type ProductCategory = 'club' | 'national' | 'retro' | 'limited';

export type JerseyVersion =
  | 'Standard Fan Version'
  | 'Player Version'
  | 'Retro Edition'
  | 'Special Edition'
  | 'Jersey + Shorts Set';

export type KitType = 'Home' | 'Away' | 'Third' | 'Retro' | 'Limited' | 'Kit Set';

export type StockStatus = 'In Stock' | 'Low Stock' | 'Limited Run';

export interface ProductBadge {
  label: string;
  mobileLabel?: string;
  variant: 'status' | 'error' | 'tertiary';
}

export interface ProductGalleryItem {
  id: string;
  label: string;
  src: string;
  objectPosition?: string;
  scaleClass?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  cartName: string;
  club: string;
  clubSlug: string;
  kitType: KitType;
  jerseyVersion: JerseyVersion;
  fitLabel: string;
  mobileFitLabel?: string;
  basePrice: number;
  salePrice?: number;
  originalPrice?: number;
  sizePrices: Partial<Record<JerseySize, number>>;
  sizeSalePrices?: Partial<Record<JerseySize, number>>;
  availableSizes: JerseySize[];
  sizeStock: Partial<Record<JerseySize, number>>;
  stockStatus: StockStatus;
  img: string;
  gallery: ProductGalleryItem[];
  alt: string;
  category: ProductCategory;
  section: 'new-arrivals' | 'national-teams' | 'best-sellers' | 'retro-limited' | 'catalog';
  badge?: ProductBadge;
  description: string;
  fabric: string;
  season: string;
  featuredRank: number;
  showOnDesktop?: boolean;
  showOnMobile?: boolean;
}

export interface ClubItem {
  code: string;
  name: string;
  slug: string;
  kitCount: number;
  league: string;
  isNational?: boolean;
}

export interface HeroSlide {
  id: string;
  indexLabel: string;
  player: string;
  headline: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  desktopImg: string;
  mobileImg: string;
  desktopObjectPosition?: string;
  mobileObjectPosition?: string;
  alt: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  club: string;
  jerseyVersion: JerseyVersion;
  size: JerseySize;
  price: number;
  qty: number;
  img: string;
  customName?: string;
  customNumber?: string;
}

export interface DemoUser {
  name: string;
  email: string;
  phone?: string;
  city?: string;
  signedInAt: string;
}

export interface DemoOrderRecord {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  paymentMethod: 'UPI' | 'Card' | 'COD';
  items: CartItem[];
  subtotal: number;
  discount: number;
  couponCode: string | null;
  shippingFee: number;
  total: number;
}
