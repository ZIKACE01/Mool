import React, { useState } from 'react';
import { X, Film, Clock, Star, Check, Compass, Ticket, CreditCard, ShoppingBag } from 'lucide-react';
import { TODAY_MOVIES } from '../data/mallData';
import { MovieShow } from '../types';
import { useWallet } from '../context/WalletContext';

interface CinemaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFlyTo3D?: () => void;
  onOpenCart?: () => void;
}

export const CinemaModal: React.FC<CinemaModalProps> = ({ 
  isOpen, 
  onClose, 
  onFlyTo3D,
  onOpenCart 
}) => {
  const { addToCart, processPayment, creditCard } = useWallet();
  const [selectedMovie, setSelectedMovie] = useState<MovieShow>(TODAY_MOVIES[0]);
  const [selectedTime, setSelectedTime] = useState<string>(TODAY_MOVIES[0].times[0]);
  const [selectedSeats, setSelectedSeats] = useState<number[]>([14, 15]);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [isPayingWithCredit, setIsPayingWithCredit] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState('');

  if (!isOpen) return null;

  const toggleSeat = (seatId: number) => {
    if (selectedSeats.includes(seatId)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seatId));
    } else {
      setSelectedSeats([...selectedSeats, seatId]);
    }
  };

  const totalPrice = selectedSeats.length * 85;

  const handlePayWithCredit = async () => {
    setIsPayingWithCredit(true);
    const res = await processPayment(
      'casa_credit',
      1,
      `تذاكر سينما آيماكس 3D: ${selectedMovie.titleAr} (${selectedSeats.length} مقاعد)`,
      totalPrice
    );
    setIsPayingWithCredit(false);
    if (res.success) {
      setPaymentMessage(res.message);
      setBookingConfirmed(true);
    } else {
      alert(res.message);
    }
  };

  const handleAddToCart = () => {
    addToCart({
      id: `cinema-${selectedMovie.id}-${selectedTime}`,
      title: `تذكرة آيماكس 3D: ${selectedMovie.titleAr} (${selectedTime})`,
      storeName: 'سينما ميغاراما آيماكس 3D',
      priceNum: 85,
      priceFormatted: '85 DH',
      category: 'attractions',
      notes: `المقاعد: ${selectedSeats.join(', ')}`
    }, selectedSeats.length);

    if (onOpenCart) {
      onClose();
      onOpenCart();
    }
  };


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div 
        className="relative w-full max-w-3xl bg-neutral-900 border border-neutral-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-blue-950 via-neutral-900 to-indigo-950 border-b border-neutral-800 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-blue-400 mb-1">
              <span>سينما آيماكس ميغاراما كازابلانكا</span>
              <span aria-hidden="true">·</span>
              <span>تقنية ليزر 4K وصوت غامر</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <Film className="w-6 h-6 text-blue-400" />
              أفلام اليوم في سينما آيماكس 3D
            </h2>
            <p className="text-xs text-neutral-400 font-sans mt-0.5">
              Megarama IMAX Cinema Casablanca Schedule & Booking
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-neutral-800 text-neutral-300 hover:text-white transition-colors border border-white/10"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Movie Selection Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {TODAY_MOVIES.map(movie => {
              const isSelected = selectedMovie.id === movie.id;
              return (
                <div
                  key={movie.id}
                  onClick={() => {
                    setSelectedMovie(movie);
                    setSelectedTime(movie.times[0]);
                  }}
                  className={`cursor-pointer p-3.5 rounded-xl border transition-all text-right ${
                    isSelected ? 'bg-blue-950/40 border-blue-400 shadow-lg' : 'bg-neutral-800/40 border-neutral-700/60 hover:bg-neutral-800/80'
                  }`}
                >
                  <span className="text-[10px] font-bold text-blue-300 bg-blue-500/20 px-2 py-0.5 rounded inline-block mb-1.5 font-mono">
                    {movie.format}
                  </span>
                  <h4 className="text-sm font-bold text-white mb-1">{movie.titleAr}</h4>
                  <span className="text-xs text-neutral-400 block font-sans">{movie.titleFr}</span>
                  
                  <div className="flex items-center justify-between text-xs text-neutral-400 mt-3 pt-2 border-t border-neutral-700/50">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-neutral-400" />
                      {movie.duration}
                    </span>
                    <span className="flex items-center gap-1 text-amber-400 font-bold">
                      <Star className="w-3 h-3 fill-amber-400" />
                      {movie.rating}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Showtimes & Hall */}
          <div className="p-4 rounded-xl bg-neutral-800/50 border border-neutral-700/50 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-neutral-300 font-bold">
                اختر توقيت العرض في {selectedMovie.hall}:
              </span>
              <span className="text-xs text-neutral-400">سعر التذكرة: 85 DH (تشمل نظارات 3D)</span>
            </div>

            <div className="flex items-center gap-2">
              {selectedMovie.times.map(time => (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors border ${
                    selectedTime === time 
                      ? 'bg-blue-500 text-neutral-950 border-blue-400' 
                      : 'bg-neutral-900 border-neutral-700 text-neutral-300 hover:border-neutral-500'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Seat Selector Simulation */}
          <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-4">
            <div className="text-center">
              <div className="w-3/4 mx-auto h-2 bg-gradient-to-r from-blue-500 via-sky-300 to-blue-500 rounded-t-full shadow-lg shadow-blue-500/20 mb-1" />
              <span className="text-[10px] text-neutral-400 tracking-widest uppercase">شاشة آيماكس العملاقة (Screen)</span>
            </div>

            {/* Seat Grid */}
            <div className="grid grid-cols-8 gap-2 max-w-sm mx-auto pt-2">
              {Array.from({ length: 32 }).map((_, idx) => {
                const seatNum = idx + 1;
                const isSelected = selectedSeats.includes(seatNum);
                const isOccupied = [3, 4, 11, 18, 19, 27].includes(seatNum);

                return (
                  <button
                    key={seatNum}
                    disabled={isOccupied}
                    onClick={() => toggleSeat(seatNum)}
                    className={`h-7 rounded text-[10px] font-mono font-medium transition-all flex items-center justify-center ${
                      isOccupied 
                        ? 'bg-neutral-800 text-neutral-600 cursor-not-allowed'
                        : isSelected
                        ? 'bg-blue-500 text-neutral-950 font-bold scale-105 shadow-md shadow-blue-500/40'
                        : 'bg-neutral-800/80 hover:bg-neutral-700 text-neutral-300 border border-neutral-700'
                    }`}
                    title={isOccupied ? 'مقعد محجوز' : `مقعد رقم ${seatNum}`}
                  >
                    {seatNum}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-center gap-6 text-[11px] text-neutral-400 pt-2 border-t border-neutral-800">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-neutral-800 border border-neutral-700" />
                <span>متاح</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-blue-500" />
                <span>محدد ({selectedSeats.length})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-neutral-800 opacity-50" />
                <span>محجوز</span>
              </div>
            </div>
          </div>

          {/* Confirmation Box */}
          {bookingConfirmed ? (
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-center space-y-1">
              <Check className="w-5 h-5 text-emerald-400 mx-auto" />
              <h4 className="text-sm font-bold text-white">تم تأكيد حجز تذاكر السينما بنجاح!</h4>
              <p className="text-xs text-emerald-300">
                فيلم {selectedMovie.titleAr} · التوقيت: {selectedTime} · المقاعد: {selectedSeats.join(', ')} · القاعة: {selectedMovie.hall}
              </p>
              {paymentMessage && (
                <span className="text-[11px] text-amber-300 block font-semibold pt-1">
                  {paymentMessage}
                </span>
              )}
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
              <div>
                <span className="text-xs text-neutral-400 block">المجموع المطلوب:</span>
                <span className="text-xl font-bold text-white font-mono">{totalPrice} DH</span>
                <span className="text-[11px] text-amber-400 block">
                  متاح للدفع ببطاقة كازا كريديت (+{Math.round(totalPrice * 0.05)} DH كاش باك)
                </span>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  disabled={selectedSeats.length === 0}
                  onClick={handleAddToCart}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold border border-neutral-700 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <ShoppingBag className="w-4 h-4 text-amber-400" />
                  إضافة للسلة
                </button>

                <button
                  disabled={selectedSeats.length === 0 || isPayingWithCredit}
                  onClick={handlePayWithCredit}
                  className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <CreditCard className="w-4 h-4" />
                  {isPayingWithCredit ? 'جاري الدفع...' : 'دفع فوري بالكريديت'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-neutral-950 border-t border-neutral-800 flex items-center justify-between">
          <span className="text-xs text-neutral-500">
            الطابق الثاني · مجمع الترفيه كازا مول
          </span>
          <div className="flex items-center gap-2">
            {onFlyTo3D && (
              <button
                onClick={() => {
                  onFlyTo3D();
                  onClose();
                }}
                className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium border border-neutral-600 transition-colors flex items-center gap-1.5"
              >
                <Compass className="w-3.5 h-3.5 text-blue-400" />
                تحليق الكاميرا نحو مجمع السينما 3D
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-neutral-800 text-neutral-300 text-xs font-medium"
            >
              إغلاق
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
