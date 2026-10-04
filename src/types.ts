export type StoreCategory = 
  | 'all'
  | 'cafes'
  | 'restaurants'
  | 'fashion'
  | 'luxury'
  | 'attractions'
  | 'beauty'
  | 'tech';

export interface MenuItem {
  id: string;
  name: string;
  nameEn: string;
  price: string;
  description: string;
  isPopular?: boolean;
}

export interface StoreItem {
  id: string;
  name: string;
  nameEn: string;
  category: StoreCategory;
  categoryNameAr: string;
  floor: 'الطابق الأرضي (0)' | 'الطابق الأول (1)' | 'الطابق الثاني (2)' | 'الساحة الخارجية';
  floorLevel: 0 | 1 | 2 | -1;
  locationDescription: string;
  logoText: string;
  accentColor: string;
  image: string;
  rating: number;
  reviewsCount: number;
  phone: string;
  openingHours: string;
  descriptionAr: string;
  descriptionFr: string;
  tags: string[];
  featuredPromo?: string;
  menu?: MenuItem[];
  viewpointId?: string; // Links to 3D coordinate
}

export interface Landmark3D {
  id: string;
  titleAr: string;
  titleEn: string;
  category: string;
  description: string;
  icon: string;
  pos: [number, number, number]; // x, y, z
  targetLookAt: [number, number, number];
  storeId?: string;
}

export interface MovieShow {
  id: string;
  titleAr: string;
  titleFr: string;
  genre: string;
  duration: string;
  rating: string;
  times: string[];
  format: 'IMAX 3D' | '4DX' | 'VIP Lounge';
  hall: string;
  posterBg: string;
}

export interface CartItem {
  id: string;
  title: string;
  storeName: string;
  priceNum: number;
  priceFormatted: string;
  quantity: number;
  category: string;
  notes?: string;
}

export type PaymentMethodType = 
  | 'casa_credit' 
  | 'cmi_card' 
  | 'apple_pay' 
  | 'cash_on_delivery';

export interface TransactionRecord {
  id: string;
  title: string;
  storeName: string;
  amount: number;
  date: string;
  time: string;
  type: 'purchase' | 'repayment' | 'cashback';
  paymentMethod: PaymentMethodType;
  installments?: {
    totalMonths: number;
    currentMonth: number;
    monthlyAmount: number;
  };
  status: 'completed' | 'pending';
}

export interface CasaCreditCardInfo {
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  cvv: string;
  creditLimit: number;
  availableCredit: number;
  usedCredit: number;
  cashbackBalance: number;
  isFrozen: boolean;
  tier: 'Gold VIP' | 'Platinum Elite' | 'Royal Black';
}

