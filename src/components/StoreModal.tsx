import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  Clock, 
  Phone, 
  Star, 
  Tag, 
  Check, 
  Calendar, 
  UtensilsCrossed, 
  Sparkles, 
  ShoppingBag,
  CreditCard
} from 'lucide-react';
import { StoreItem } from '../types';
import { useWallet } from '../context/WalletContext';

interface StoreModalProps {
  store: StoreItem | null;
  onClose: () => void;
  onFlyTo3D?: (viewpointId: string) => void;
  onOpenCart?: () => void;
}

export const StoreModal: React.FC<StoreModalProps> = ({ 
  store, 
  onClose, 
  onFlyTo3D,
  onOpenCart 
}) => {
  const { addToCart } = useWallet();
  const [activeTab, setActiveTab] = useState<'info' | 'menu' | 'booking'>('info');
  const [bookingDate, setBookingDate] = useState('2026-10-05');
  const [bookingTime, setBookingTime] = useState('19:30');
  const [guestsCount, setGuestsCount] = useState('2');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [addedItemName, setAddedItemName] = useState<string | null>(null);

  if (!store) return null;

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingConfirmed(true);
    setTimeout(() => {
      setBookingConfirmed(false);
    }, 4000);
  };

  const handleAddItemToCart = (item: { id: string; name: string; price: string }) => {
    const priceNum = parseInt(item.price.replace(/[^\d]/g, ''), 10) || 50;
    addToCart({
      id: `${store.id}-${item.id}`,
      title: item.name,
      storeName: store.name,
      priceNum: priceNum,
      priceFormatted: item.price,
      category: store.category
    }, 1);

    setAddedItemName(item.name);
    setTimeout(() => setAddedItemName(null), 2500);
  };


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div 
        className="relative w-full max-w-2xl bg-neutral-900 border border-neutral-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header with store hero image */}
        <div className="relative h-48 w-full overflow-hidden bg-neutral-950">
          <img
            src={store.image}
            alt={store.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-neutral-900/60 to-transparent" />
          
          <button
            onClick={onClose}
            className="absolute top-4 left-4 p-2 rounded-full bg-neutral-900/80 text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors border border-white/10"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 inset-x-6 flex items-end justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs text-amber-400 mb-1">
                <span>{store.categoryNameAr}</span>
                <span aria-hidden="true">·</span>
                <span>{store.floor}</span>
              </div>
              <h2 className="text-2xl font-bold text-white tracking-tight">{store.name}</h2>
              <p className="text-xs text-neutral-400 font-sans">{store.nameEn}</p>
            </div>

            <div className="flex items-center gap-1.5 bg-amber-500/20 px-3 py-1 rounded-lg border border-amber-500/30 text-amber-300">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="font-bold text-sm tabular-nums">{store.rating}</span>
              <span className="text-[11px] text-neutral-400">({store.reviewsCount})</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center border-b border-neutral-800 px-6 gap-6 text-sm font-medium">
          <button
            onClick={() => setActiveTab('info')}
            className={`py-3 relative transition-colors ${
              activeTab === 'info' ? 'text-amber-400' : 'text-neutral-400 hover:text-white'
            }`}
          >
            تفاصيل المحل
            {activeTab === 'info' && (
              <span className="absolute bottom-0 inset-x-0 h-0.5 bg-amber-400" />
            )}
          </button>

          {store.menu && store.menu.length > 0 && (
            <button
              onClick={() => setActiveTab('menu')}
              className={`py-3 relative transition-colors flex items-center gap-1.5 ${
                activeTab === 'menu' ? 'text-amber-400' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <UtensilsCrossed className="w-4 h-4" />
              قائمة الطعام والمشروبات
              {activeTab === 'menu' && (
                <span className="absolute bottom-0 inset-x-0 h-0.5 bg-amber-400" />
              )}
            </button>
          )}

          <button
            onClick={() => setActiveTab('booking')}
            className={`py-3 relative transition-colors flex items-center gap-1.5 ${
              activeTab === 'booking' ? 'text-amber-400' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Calendar className="w-4 h-4" />
            {store.category === 'restaurants' || store.category === 'cafes' ? 'حجز طاولة' : 'حجز موعد VIP'}
            {activeTab === 'booking' && (
              <span className="absolute bottom-0 inset-x-0 h-0.5 bg-amber-400" />
            )}
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {activeTab === 'info' && (
            <>
              {/* Promo Banner if present */}
              {store.featuredPromo && (
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
                  <Tag className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-amber-300 block mb-0.5">عرض خاص وحصري في كازا مول</span>
                    <p className="text-sm text-neutral-200">{store.featuredPromo}</p>
                  </div>
                </div>
              )}

              {/* Descriptions */}
              <div>
                <h3 className="text-sm font-bold text-neutral-200 mb-2">نبذة عن المحل</h3>
                <p className="text-sm text-neutral-300 leading-relaxed">{store.descriptionAr}</p>
                <p className="text-xs text-neutral-400 italic mt-2 font-sans">{store.descriptionFr}</p>
              </div>

              {/* Location & Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="p-3 rounded-xl bg-neutral-800/60 border border-neutral-700/50 flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <span className="text-xs text-neutral-400 block">الموقع الدقيق</span>
                    <span className="text-neutral-200 text-xs font-medium">{store.locationDescription}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-neutral-800/60 border border-neutral-700/50 flex items-center gap-3">
                  <Clock className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <span className="text-xs text-neutral-400 block">أوقات العمل</span>
                    <span className="text-neutral-200 text-xs font-medium">{store.openingHours}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-neutral-800/60 border border-neutral-700/50 flex items-center gap-3 sm:col-span-2">
                  <Phone className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <span className="text-xs text-neutral-400 block">رقم الهاتف والحجز المباشر</span>
                    <a href={`tel:${store.phone}`} className="text-amber-300 text-xs font-mono hover:underline">
                      {store.phone}
                    </a>
                  </div>
                </div>
              </div>

              {/* Tags without pills */}
              <div className="flex items-center gap-2 text-xs text-neutral-400 pt-2 border-t border-neutral-800">
                <span>الكلمات المفتاحية:</span>
                {store.tags.map((tag, idx) => (
                  <React.Fragment key={tag}>
                    <span className="text-neutral-300">{tag}</span>
                    {idx < store.tags.length - 1 && <span aria-hidden="true">·</span>}
                  </React.Fragment>
                ))}
              </div>
            </>
          )}

          {activeTab === 'menu' && store.menu && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-neutral-400">
                  قائمة أطباق ومشتريات {store.name} متاحة للدفع الفوري أو التقسيط بدون فوائد (0%):
                </p>

                {onOpenCart && (
                  <button
                    onClick={onOpenCart}
                    className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    عرض سلة المشتريات
                  </button>
                )}
              </div>

              {addedItemName && (
                <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-300 flex items-center justify-between animate-fade-in">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>تمت إضافة «{addedItemName}» إلى سلة المشتريات بنجاح!</span>
                  </div>
                  {onOpenCart && (
                    <button
                      onClick={onOpenCart}
                      className="text-white bg-emerald-700/60 hover:bg-emerald-700 px-2.5 py-1 rounded text-[11px] font-bold"
                    >
                      إتمام الدفع الآن
                    </button>
                  )}
                </div>
              )}

              <div className="divide-y divide-neutral-800">
                {store.menu.map(item => (
                  <div key={item.id} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{item.name}</span>
                        {item.isPopular && (
                          <span className="text-[10px] text-amber-300 font-semibold bg-amber-500/20 px-1.5 py-0.5 rounded">
                            الأكثر طلباً
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-neutral-400">{item.description}</p>
                      <span className="text-[11px] text-neutral-500 font-sans block">{item.nameEn}</span>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className="text-sm font-bold text-amber-400 tabular-nums font-mono">
                        {item.price}
                      </span>

                      <button
                        onClick={() => handleAddItemToCart(item)}
                        className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-neutral-950 font-semibold text-xs border border-amber-500/30 transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>طلب والدفع</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'booking' && (
            <div className="space-y-4">
              {bookingConfirmed ? (
                <div className="p-6 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-center space-y-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                    <Check className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-bold text-white">تم تأكيد طلب الحجز بنجاح!</h4>
                  <p className="text-xs text-emerald-300">
                    تم إرسال رسالة تأكيد الحجز إلى هاتفك. طاقم الضيافة في {store.name} بانتظار تشريفكم.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleBooking} className="space-y-4">
                  <p className="text-xs text-neutral-400">
                    احجز طاولتك أو موعدك الخاص مع المساعد الشخصي للتسوق في {store.name} مباشرة وبدون انتظار:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs text-neutral-400 block mb-1">التاريخ</label>
                      <input
                        type="date"
                        value={bookingDate}
                        onChange={e => setBookingDate(e.target.value)}
                        className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-xs text-neutral-400 block mb-1">الوقت المفضل</label>
                      <input
                        type="time"
                        value={bookingTime}
                        onChange={e => setBookingTime(e.target.value)}
                        className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-xs text-neutral-400 block mb-1">عدد الأشخاص</label>
                      <select
                        value={guestsCount}
                        onChange={e => setGuestsCount(e.target.value)}
                        className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                      >
                        <option value="1">شخص واحد</option>
                        <option value="2">شخصان (طاولة خاصة)</option>
                        <option value="4">4 أشخاص (عائلي)</option>
                        <option value="6">6 أشخاص فما فوق</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs transition-colors flex items-center justify-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      تأكيد الحجز الفوري في {store.name}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Footer with 3D Navigation button */}
        <div className="p-4 bg-neutral-950 border-t border-neutral-800 flex items-center justify-between">
          <span className="text-xs text-neutral-500">
            كازا مول · الدار البيضاء · عين الذئاب
          </span>

          <div className="flex items-center gap-2">
            {store.viewpointId && onFlyTo3D && (
              <button
                onClick={() => {
                  onFlyTo3D(store.viewpointId!);
                  onClose();
                }}
                className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white text-xs font-medium border border-neutral-600 transition-colors flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                عرض الموقع في الجولة ثلاثية الأبعاد 3D
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-medium transition-colors"
            >
              إغلاق
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
