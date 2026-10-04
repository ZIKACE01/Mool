import React, { useState, useRef } from 'react';
import { 
  Search, 
  MapPin, 
  Clock, 
  Phone, 
  Star, 
  Sparkles, 
  Compass, 
  Coffee, 
  Utensils, 
  ShoppingBag, 
  Crown, 
  Film, 
  Waves, 
  Tag, 
  ArrowUpRight, 
  Check, 
  CreditCard,
  ShieldCheck,
  TrendingUp,
  Percent,
  Coins,
  Eye
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Mall3DCanvas } from './components/Mall3DCanvas';
import { StoreModal } from './components/StoreModal';
import { AquariumModal } from './components/AquariumModal';
import { FountainModal } from './components/FountainModal';
import { CinemaModal } from './components/CinemaModal';
import { ParkingWidget } from './components/ParkingWidget';
import { CasaCreditModal } from './components/CasaCreditModal';
import { CheckoutDrawer } from './components/CheckoutDrawer';
import { WalletProvider, useWallet } from './context/WalletContext';
import { 
  STORES_DATABASE, 
  MALL_LANDMARKS_3D, 
  heroFacadeImg, 
  aquariumImg, 
  cafeMaureImg, 
  fashionAvenueImg 
} from './data/mallData';
import { StoreItem, Landmark3D, StoreCategory } from './types';

function MallMainContent() {
  const { creditCard, cartCount } = useWallet();

  // Navigation & 3D state
  const [selectedStore, setSelectedStore] = useState<StoreItem | null>(null);
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<string | undefined>(undefined);
  const [isAquariumOpen, setIsAquariumOpen] = useState(false);
  const [isFountainOpen, setIsFountainOpen] = useState(false);
  const [isCinemaOpen, setIsCinemaOpen] = useState(false);

  // Financial & Payment Modals
  const [isCreditModalOpen, setIsCreditModalOpen] = useState(false);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  // Search & Filter state
  const [activeCategory, setActiveCategory] = useState<StoreCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFloor, setSelectedFloor] = useState<number | 'all'>('all');

  const tourSectionRef = useRef<HTMLDivElement | null>(null);

  // Filtered stores
  const filteredStores = STORES_DATABASE.filter(store => {
    const matchesCategory = activeCategory === 'all' || store.category === activeCategory;
    const matchesFloor = selectedFloor === 'all' || store.floorLevel === selectedFloor;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || 
      store.name.toLowerCase().includes(q) ||
      store.nameEn.toLowerCase().includes(q) ||
      store.descriptionAr.toLowerCase().includes(q) ||
      store.tags.some(t => t.toLowerCase().includes(q));
    
    return matchesCategory && matchesFloor && matchesSearch;
  });

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleFlyToLandmark = (landmarkId: string) => {
    setSelectedLandmarkId(landmarkId);
    tourSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-200">
      {/* Top Bar Contract Navigation */}
      <Navbar 
        onNavigateSection={scrollToSection}
        onOpenVirtualTour={() => scrollToSection('tour-section')}
        onOpenCreditModal={() => setIsCreditModalOpen(true)}
        onOpenCartDrawer={() => setIsCartDrawerOpen(true)}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-16">
        
        {/* HERO SECTION: The 3D First-Person Cinematic Experience */}
        <section id="tour-section" ref={tourSectionRef} className="space-y-4 pt-2">
          {/* Header intro */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-amber-400 mb-1">
                <span>الدار البيضاء · عين الذئاب</span>
                <span aria-hidden="true">·</span>
                <span>المحيط الأطلسي</span>
                <span aria-hidden="true">·</span>
                <span>جولة افتراضية 3D تفاعلية</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight text-balance">
                كازا غراند مول الافتراضي
              </h1>
              <p className="text-sm sm:text-base text-neutral-400 mt-2 max-w-2xl text-balance">
                عش تجربة التسوق والترفيه الأكثر فخامة في الدار البيضاء: كاميرا سينمائية ذكية تأخذك في جولة حقيقية من الساحة الشاطئية والنافورة الموسيقية عبر البوابة الكبرى إلى قلب البهو وحوض الأسماك وأرقى المقاهي والمطاعم مع نظام دفع وكريديت متكامل.
              </p>
            </div>

            {/* Quick stats unboxed */}
            <div className="flex items-center gap-4 text-xs text-neutral-400 shrink-0">
              <div>
                <span className="font-mono text-base font-bold text-white block">350+</span>
                <span>محل ومطعم</span>
              </div>
              <span className="text-neutral-700">|</span>
              <div>
                <span className="font-mono text-base font-bold text-amber-400 block">1M L</span>
                <span>حوض الأكواريوم</span>
              </div>
              <span className="text-neutral-700">|</span>
              <div>
                <span className="font-mono text-base font-bold text-emerald-400 block">
                  {creditCard.availableCredit.toLocaleString()} DH
                </span>
                <span>كريديت متاح</span>
              </div>
            </div>
          </div>

          {/* 3D Canvas Interactive Viewport */}
          <Mall3DCanvas
            onSelectStore={(store) => setSelectedStore(store)}
            onSelectLandmark={(landmark) => {
              if (landmark.id === 'aquarium') setIsAquariumOpen(true);
              if (landmark.id === 'fountain') setIsFountainOpen(true);
              if (landmark.id === 'imax_cinema') setIsCinemaOpen(true);
            }}
            selectedLandmarkId={selectedLandmarkId}
          />
        </section>

        {/* SECTION 2: CASA CREDIT & FINTECH PAYMENT HIGHLIGHT BANNER */}
        <section className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-amber-950/40 via-neutral-900 to-neutral-950 border border-amber-500/30 shadow-2xl relative overflow-hidden">
          {/* Subtle glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-4 max-w-xl text-right">
              <div className="flex items-center gap-2 text-xs text-amber-400">
                <CreditCard className="w-4 h-4" />
                <span>نظام الدفع والكريديت والتقسيط بدون فوائد (0%)</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                بطاقة «كازا كريديت» الذهبية: تسوّق وقسّط في كازا مول بكل حرية
              </h2>

              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                استمتع بسقف ائتماني فوري يصل إلى <span className="text-amber-400 font-bold font-mono">{creditCard.creditLimit.toLocaleString()} DH</span>، مع إمكانية تقسيط جميع مشترياتك في المطاعم والمقاهي ومتاجر الأزياء والسينما على 3 أو 6 أشهر بدون فوائد إضافية، واسترداد نقدي (Cashback) فوري بنسبة 5%.
              </p>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800">
                  <span className="text-base sm:text-lg font-bold text-emerald-400 font-mono block">
                    {creditCard.availableCredit.toLocaleString()} DH
                  </span>
                  <span className="text-[11px] text-neutral-400">رصيدك المتاح للشراء</span>
                </div>

                <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800">
                  <span className="text-base sm:text-lg font-bold text-amber-300 font-mono block">
                    {creditCard.cashbackBalance.toLocaleString()} DH
                  </span>
                  <span className="text-[11px] text-neutral-400">كاش باك مكتسب</span>
                </div>

                <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800">
                  <span className="text-base sm:text-lg font-bold text-sky-400 font-mono block">0%</span>
                  <span className="text-[11px] text-neutral-400">فوائد التقسيط</span>
                </div>
              </div>
            </div>

            {/* Quick Actions Card Box */}
            <div className="w-full lg:w-80 p-5 rounded-2xl bg-neutral-950/90 border border-amber-500/25 space-y-3.5 shadow-xl shrink-0">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-white">بطاقة الكريديت نشطة</span>
                </div>
                <span className="text-[10px] text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded font-mono">
                  {creditCard.tier}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-neutral-400">
                <div className="flex justify-between">
                  <span>المبلغ المستحق:</span>
                  <span className="font-mono text-neutral-200 font-semibold">{creditCard.usedCredit.toLocaleString()} DH</span>
                </div>
                <div className="flex justify-between">
                  <span>رقم البطاقة:</span>
                  <span className="font-mono text-neutral-200">{creditCard.cardNumber}</span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  onClick={() => setIsCreditModalOpen(true)}
                  className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>فتح محفظة الكريديت وإدارتها</span>
                </button>

                <button
                  onClick={() => setIsCartDrawerOpen(true)}
                  className="w-full py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium border border-neutral-700 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 text-amber-400" />
                  <span>عرض السلة والدفع الإلكتروني ({cartCount})</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: ICONIC ATTRACTIONS (Aquarium, Fountain, IMAX) */}
        <section id="attractions-section" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-neutral-800 pb-4">
            <div>
              <span className="text-xs text-amber-400 block mb-1">معالم استثنائية عالمية</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                أبرز وجهات الترفيه في كازا مول
              </h2>
            </div>
            <p className="text-xs text-neutral-400 max-w-md">
              اضغط على أي معلم لاستكشاف المواعيد، حجز التذاكر، الدفع المباشر، أو التحليق بالكاميرا ثلاثية الأبعاد نحوه مباشرة.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 1. L'Aquadream */}
            <div 
              onClick={() => setIsAquariumOpen(true)}
              className="group cursor-pointer rounded-2xl bg-neutral-900 border border-neutral-800 overflow-hidden hover:border-sky-500/50 transition-all shadow-xl flex flex-col"
            >
              <div className="relative h-48 overflow-hidden bg-neutral-950">
                <img
                  src={aquariumImg}
                  alt="حوض الأكواريوم الأسطوري"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-transparent to-transparent" />
                <span className="absolute top-3 right-3 bg-sky-500/90 text-neutral-950 font-bold text-[11px] px-2.5 py-1 rounded-md">
                  قلب البهو
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-sky-400 transition-colors">
                    حوض الأسماك الأسطوري (Aquadream)
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1 line-clamp-2">
                    أسطوانة مائية عملاقة بارتفاع 14 متراً ومصعد زجاجي وسط أسماك القرش والشعاب المرجانية.
                  </p>
                </div>
                <div className="flex items-center justify-between text-xs text-sky-400 pt-2 border-t border-neutral-800">
                  <span>جدول الغوص وتذاكر المصعد</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>

            {/* 2. Musical Fountain */}
            <div 
              onClick={() => setIsFountainOpen(true)}
              className="group cursor-pointer rounded-2xl bg-neutral-900 border border-neutral-800 overflow-hidden hover:border-amber-500/50 transition-all shadow-xl flex flex-col"
            >
              <div className="relative h-48 overflow-hidden bg-neutral-950">
                <img
                  src={heroFacadeImg}
                  alt="النافورة الموسيقية الراقصة"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-transparent to-transparent" />
                <span className="absolute top-3 right-3 bg-amber-500/90 text-neutral-950 font-bold text-[11px] px-2.5 py-1 rounded-md">
                  الساحة الخارجية
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-amber-400 transition-colors">
                    النافورة الموسيقية الراقصة
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1 line-clamp-2">
                    عروض مائية ليزرية متناغمة مع أعظم الألحان العربية والعالمية قبالة كورنيش كازابلانكا.
                  </p>
                </div>
                <div className="flex items-center justify-between text-xs text-amber-400 pt-2 border-t border-neutral-800">
                  <span>جدول العروض وقائمة المقطوعات</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>

            {/* 3. Megarama IMAX 3D */}
            <div 
              onClick={() => setIsCinemaOpen(true)}
              className="group cursor-pointer rounded-2xl bg-neutral-900 border border-neutral-800 overflow-hidden hover:border-blue-500/50 transition-all shadow-xl flex flex-col"
            >
              <div className="relative h-48 overflow-hidden bg-neutral-950">
                <img
                  src={fashionAvenueImg}
                  alt="سينما آيماكس ميغاراما"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-transparent to-transparent" />
                <span className="absolute top-3 right-3 bg-blue-500/90 text-neutral-950 font-bold text-[11px] px-2.5 py-1 rounded-md">
                  الطابق الثاني
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">
                    سينما آيماكس 3D ميغاراما
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1 line-clamp-2">
                    أضخم شاشة عرض ليزرية مع إمكانية حجز المقاعد والدفع الفوري عبر بطاقة كازا كريديت.
                  </p>
                </div>
                <div className="flex items-center justify-between text-xs text-blue-400 pt-2 border-t border-neutral-800">
                  <span>أفلام اليوم والدفع بالكريديت</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: STORE & RESTAURANT DIRECTORY */}
        <section id="directory-section" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-neutral-800 pb-4">
            <div>
              <span className="text-xs text-amber-400 block mb-1">دليل المحلات والمطاعم والدفع الإلكتروني</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                المقاهي، المطاعم، وأرقى الماركات
              </h2>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="ابحث عن مقهى، مطعم، ماركة (ديور، شاي، سوشي)..."
                className="w-full bg-neutral-900 border border-neutral-700 rounded-xl pr-10 pl-4 py-2.5 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-400 transition-colors"
              />
            </div>
          </div>

          {/* Interactive Filters: Categories (Buttons with active states, not static pills) */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'جميع المتاجر والوجهات', icon: Sparkles },
              { id: 'cafes', label: 'المقاهي ومحلات الشاي', icon: Coffee },
              { id: 'restaurants', label: 'المطاعم والفود كورت', icon: Utensils },
              { id: 'luxury', label: 'الماركات والأزياء الفاخرة', icon: Crown },
              { id: 'fashion', label: 'الموضة والملابس العصرية', icon: ShoppingBag },
              { id: 'attractions', label: 'الترفيه والمعالم', icon: Waves },
            ].map(cat => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id as StoreCategory)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all flex items-center gap-2 cursor-pointer ${
                    isActive 
                      ? 'bg-amber-400 text-neutral-950 font-bold shadow-md shadow-amber-500/20' 
                      : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Floor selector tabs */}
          <div className="flex items-center gap-2 text-xs text-neutral-400 pt-1">
            <span className="font-semibold text-neutral-300">تصفية حسب الطابق:</span>
            {[
              { val: 'all', label: 'كل الطوابق' },
              { val: 0, label: 'الطابق الأرضي (0)' },
              { val: 1, label: 'الطابق الأول (1)' },
              { val: 2, label: 'الطابق الثاني (2)' },
            ].map(fl => (
              <button
                key={String(fl.val)}
                onClick={() => setSelectedFloor(fl.val as number | 'all')}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  selectedFloor === fl.val ? 'bg-neutral-800 text-amber-300 font-bold border border-amber-500/30' : 'text-neutral-400 hover:text-white'
                }`}
              >
                {fl.label}
              </button>
            ))}
          </div>

          {/* Stores Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStores.map(store => (
              <div
                key={store.id}
                onClick={() => setSelectedStore(store)}
                className="group cursor-pointer rounded-2xl bg-neutral-900 border border-neutral-800 hover:border-amber-500/40 transition-all overflow-hidden flex flex-col shadow-lg hover:shadow-2xl"
              >
                {/* Store image banner */}
                <div className="relative h-44 overflow-hidden bg-neutral-950">
                  <img
                    src={store.image}
                    alt={store.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-neutral-900/40 to-transparent" />
                  
                  {/* Floor indicator */}
                  <span className="absolute top-3 right-3 bg-neutral-950/80 backdrop-blur-sm text-neutral-300 text-[11px] px-2.5 py-1 rounded-md border border-neutral-700">
                    {store.floor}
                  </span>

                  {/* Rating */}
                  <div className="absolute top-3 left-3 flex items-center gap-1 bg-amber-500/20 backdrop-blur-sm px-2 py-0.5 rounded border border-amber-500/30 text-amber-300 text-xs">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span className="font-bold tabular-nums">{store.rating}</span>
                  </div>
                </div>

                {/* Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    {/* Unboxed clean metadata with · separator */}
                    <div className="flex items-center gap-2 text-xs text-neutral-400 mb-1">
                      <span className="text-amber-400">{store.categoryNameAr}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{store.openingHours}</span>
                    </div>

                    <h3 className="text-lg font-bold text-white group-hover:text-amber-400 transition-colors">
                      {store.name}
                    </h3>
                    <p className="text-xs text-neutral-400 line-clamp-2 mt-1.5 leading-relaxed">
                      {store.descriptionAr}
                    </p>
                  </div>

                  {/* Promo snippet if available */}
                  {store.featuredPromo && (
                    <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{store.featuredPromo}</span>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-neutral-800 text-xs">
                    <span className="text-neutral-400 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-neutral-500" />
                      <span className="truncate max-w-[140px]">{store.locationDescription}</span>
                    </span>

                    <div className="flex items-center gap-3">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          if (store.viewpointId) {
                            handleFlyToLandmark(store.viewpointId);
                          } else {
                            setSelectedStore(store);
                          }
                        }}
                        className="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{store.viewpointId ? 'عرض 3D' : 'التفاصيل'}</span>
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedStore(store);
                        }}
                        className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>طلب وشراء</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredStores.length === 0 && (
            <div className="p-12 text-center bg-neutral-900/50 rounded-2xl border border-neutral-800 space-y-2">
              <Search className="w-8 h-8 text-neutral-500 mx-auto" />
              <h4 className="text-base font-bold text-white">لم يتم العثور على نتائج</h4>
              <p className="text-xs text-neutral-400">
                جرب البحث بكلمات أخرى أو اختر "جميع المتاجر والوجهات".
              </p>
            </div>
          )}
        </section>

        {/* SECTION 5: SMART PARKING & VISITOR SERVICES */}
        <section id="services-section" className="space-y-6">
          <div className="border-b border-neutral-800 pb-4">
            <span className="text-xs text-amber-400 block mb-1">خدمات راقية بمعايير عالمية</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              خدمات الزوار والمواقف الذكية
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Live Parking Widget */}
            <div className="lg:col-span-2">
              <ParkingWidget />
            </div>

            {/* Guest Services Card */}
            <div className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                خدمات الضيافة الحصرية في كازا مول
              </h3>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800/80">
                  <span className="font-bold text-white block mb-0.5">المساعد الشخصي للتسوق (Personal Shopper)</span>
                  <span className="text-neutral-400">مرافقة خاصة لمساعدتك في اختيار أرقى الأزياء والمجوهرات والهدايا.</span>
                </div>

                <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800/80">
                  <span className="font-bold text-white block mb-0.5">مصليات واسعة ومجهزة</span>
                  <span className="text-neutral-400">مصليات للرجال والنساء في كل طابق مجهزة بأرقى وسائل الراحة والوضوء.</span>
                </div>

                <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800/80">
                  <span className="font-bold text-white block mb-0.5">دفع بدون تلامس في كافة نقاط البيع</span>
                  <span className="text-neutral-400">قبول جميع بطاقات CMI، بطاقة كازا كريديت، وخدمات Apple Pay وGoogle Pay.</span>
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="w-full bg-neutral-950 border-t border-neutral-800 py-12 mt-16 text-neutral-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-right">
            <span className="text-base font-bold text-white tracking-wider font-serif">
              CASA GRAND MALL · كازا مول
            </span>
            <p className="text-neutral-400">
              بوليفار سيدي محمد بن عبد الله، عين الذئاب، الدار البيضاء، المملكة المغربية.
            </p>
          </div>

          <div className="flex items-center gap-6 text-neutral-300">
            <button onClick={() => scrollToSection('tour-section')} className="hover:text-amber-400 transition-colors">
              الجولة 3D
            </button>
            <button onClick={() => scrollToSection('directory-section')} className="hover:text-amber-400 transition-colors">
              المقاهي والمطاعم
            </button>
            <button onClick={() => setIsCreditModalOpen(true)} className="hover:text-amber-400 transition-colors">
              بطاقة الكريديت
            </button>
            <button onClick={() => setIsCartDrawerOpen(true)} className="hover:text-amber-400 transition-colors">
              سلة المشتريات والدفع
            </button>
          </div>

          <div className="text-center md:text-left text-neutral-400">
            <span>© 2026 جميع الحقوق محفوظة لـ Casa Grand Mall Casablanca</span>
          </div>
        </div>
      </footer>

      {/* Interactive Modals */}
      <StoreModal
        store={selectedStore}
        onClose={() => setSelectedStore(null)}
        onFlyTo3D={(viewpointId) => handleFlyToLandmark(viewpointId)}
        onOpenCart={() => setIsCartDrawerOpen(true)}
      />

      <AquariumModal
        isOpen={isAquariumOpen}
        onClose={() => setIsAquariumOpen(false)}
        onFlyTo3D={() => handleFlyToLandmark('aquarium')}
      />

      <FountainModal
        isOpen={isFountainOpen}
        onClose={() => setIsFountainOpen(false)}
        onFlyTo3D={() => handleFlyToLandmark('fountain')}
      />

      <CinemaModal
        isOpen={isCinemaOpen}
        onClose={() => setIsCinemaOpen(false)}
        onFlyTo3D={() => handleFlyToLandmark('imax_cinema')}
        onOpenCart={() => setIsCartDrawerOpen(true)}
      />

      {/* Casa Credit Management Modal */}
      <CasaCreditModal
        isOpen={isCreditModalOpen}
        onClose={() => setIsCreditModalOpen(false)}
      />

      {/* Checkout & Shopping Cart Drawer */}
      <CheckoutDrawer
        isOpen={isCartDrawerOpen}
        onClose={() => setIsCartDrawerOpen(false)}
        onOpenCreditModal={() => {
          setIsCartDrawerOpen(false);
          setIsCreditModalOpen(true);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <WalletProvider>
      <MallMainContent />
    </WalletProvider>
  );
}
