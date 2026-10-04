import React, { useState } from 'react';
import { X, Fish, Compass, Waves, Check, Sparkles, Clock, ShieldCheck } from 'lucide-react';
import { aquariumImg } from '../data/mallData';

interface AquariumModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFlyTo3D?: () => void;
}

export const AquariumModal: React.FC<AquariumModalProps> = ({ isOpen, onClose, onFlyTo3D }) => {
  const [selectedTicket, setSelectedTicket] = useState<'standard' | 'elevator' | 'vip_dive'>('elevator');
  const [ticketConfirmed, setTicketConfirmed] = useState(false);

  if (!isOpen) return null;

  const species = [
    { name: 'قرش الرمل الببري (Sand Tiger Shark)', count: '4 قروش عملاقة', diet: 'أسماك المحيط الطازجة', icon: '🦈' },
    { name: 'سمكة الراي اللخمة (Spotted Eagle Ray)', count: '12 سمكة', diet: 'الرخويات والقشريات', icon: '🌊' },
    { name: 'سمك البهلوان وشقائق النعمان (Clownfish)', count: '+400 سمكة استوائية', diet: 'العوالق الدقيقة', icon: '🐠' },
    { name: 'سلاحف اللجأة الخضراء (Green Sea Turtle)', count: '6 سلاحف معمرة', diet: 'الأعشاب البحرية', icon: '🐢' },
  ];

  const diveSchedule = [
    { time: '11:30', title: 'إطعام أسماك القرش والراي بواسطة الغواصين المحترفين' },
    { time: '15:00', title: 'جلسة تعليمية للأطفال والتعرف على كائنات الشعاب المرجانية' },
    { time: '18:30', title: 'عرض الغوص المسائي والتفاعل مع زوار المصعد الزجاجي' },
    { time: '21:00', title: 'إطعام السلاحف البحرية والأسماك الليلية' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div 
        className="relative w-full max-w-3xl bg-neutral-900 border border-neutral-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header with Aquarium image */}
        <div className="relative h-56 w-full overflow-hidden bg-neutral-950">
          <img
            src={aquariumImg}
            alt="حوض أكوادريم كازابلانكا"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-neutral-900/50 to-transparent" />

          <button
            onClick={onClose}
            className="absolute top-4 left-4 p-2 rounded-full bg-neutral-900/80 text-neutral-300 hover:text-white transition-colors border border-white/10"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 inset-x-6 flex items-end justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs text-sky-400 mb-1">
                <span>معلم سياحي رئيسي</span>
                <span aria-hidden="true">·</span>
                <span>البهو المركزي للمول</span>
                <span aria-hidden="true">·</span>
                <span>ارتفاع 14 متراً</span>
              </div>
              <h2 className="text-2xl font-bold text-white tracking-tight">حوض الأسماك الأسطوري (Aquadream)</h2>
              <p className="text-xs text-neutral-300 font-sans">Aquadream Monumental Oceanarium</p>
            </div>

            <div className="bg-sky-500/20 px-3 py-1.5 rounded-lg border border-sky-500/40 text-sky-300 text-xs font-semibold flex items-center gap-1.5">
              <Waves className="w-4 h-4" />
              <span>1,000,000 لتر ماء</span>
            </div>
          </div>
        </div>

        {/* Content body */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div>
            <h3 className="text-sm font-bold text-neutral-200 mb-2">نبذة عن حوض الأكواريوم العملاق</h3>
            <p className="text-sm text-neutral-300 leading-relaxed">
              يُعد حوض «أكوادريم» في كازا مول واحداً من أضخم الأحواض المائية الأسطوانية المعلقة داخل المراكز التجارية في العالم. يرتفع الحوض لثلاثة طوابق كاملة في قلب البهو الرئيسي ويضم في وسطه مصعداً زجاجياً بانورامياً يمنح الزوار فرصة نادرة للهبوط في قلب عالم المحيطات محاطين بأسماك القرش الاستوائية والشعاب المرجانية البراقة.
            </p>
          </div>

          {/* Species grid */}
          <div>
            <h3 className="text-sm font-bold text-neutral-200 mb-3 flex items-center gap-2">
              <Fish className="w-4 h-4 text-sky-400" />
              أبرز الكائنات البحرية المتواجدة بالحوض
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {species.map(item => (
                <div key={item.name} className="p-3 rounded-xl bg-neutral-800/60 border border-neutral-700/60 flex items-start gap-3">
                  <span className="text-2xl">{item.icon}</span>
                  <div>
                    <h4 className="text-xs font-bold text-white">{item.name}</h4>
                    <span className="text-[11px] text-sky-300 block">{item.count}</span>
                    <span className="text-[11px] text-neutral-400">النظام الغذائي: {item.diet}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dive & Feeding schedule */}
          <div>
            <h3 className="text-sm font-bold text-neutral-200 mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-sky-400" />
              مواعيد عروض الغوص وإطعام الأسماك المباشرة اليوم
            </h3>
            <div className="divide-y divide-neutral-800 border border-neutral-800 rounded-xl overflow-hidden bg-neutral-800/40">
              {diveSchedule.map(slot => (
                <div key={slot.time} className="p-3 flex items-center gap-4 text-xs">
                  <span className="font-mono font-bold text-sky-400 bg-sky-950/60 px-2.5 py-1 rounded border border-sky-800/40">
                    {slot.time}
                  </span>
                  <span className="text-neutral-200">{slot.title}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Elevator Booking */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-sky-950/40 to-neutral-900 border border-sky-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-sky-400" />
                  حجز تذكرة المصعد الزجاجي البانورامي (داخل الأكواريوم)
                </h4>
                <p className="text-xs text-neutral-300">
                  انزل داخل أسطوانة الماء الزجاجية محاطاً بالأسماك من جميع الجهات (تجربة مدتها 10 دقائق).
                </p>
              </div>
            </div>

            {ticketConfirmed ? (
              <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-center space-y-1">
                <Check className="w-5 h-5 text-emerald-400 mx-auto" />
                <span className="text-xs font-bold text-white block">تم إصدار تذكرتك الإلكترونية بنجاح!</span>
                <span className="text-[11px] text-emerald-300">
                  رمز الدخول السريع: CM-AQ-8942 · يرجى إبراز الشاشة عند مدخل المصعد بالطابق 0.
                </span>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => setSelectedTicket('elevator')}
                    className={`flex-1 sm:flex-none px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                      selectedTicket === 'elevator' ? 'bg-sky-500/30 border-sky-400 text-sky-200' : 'bg-neutral-800 border-neutral-700 text-neutral-400'
                    }`}
                  >
                    تذكرة عادية (50 DH)
                  </button>
                  <button
                    onClick={() => setSelectedTicket('vip_dive')}
                    className={`flex-1 sm:flex-none px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                      selectedTicket === 'vip_dive' ? 'bg-sky-500/30 border-sky-400 text-sky-200' : 'bg-neutral-800 border-neutral-700 text-neutral-400'
                    }`}
                  >
                    تذكرة VIP مع مرشد بحري (85 DH)
                  </button>
                </div>

                <button
                  onClick={() => setTicketConfirmed(true)}
                  className="w-full sm:w-auto mr-auto px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-neutral-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  حجز التذكرة الآن
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-neutral-950 border-t border-neutral-800 flex items-center justify-between">
          <span className="text-xs text-neutral-500">
            مفتوح يومياً من 10:00 صباحاً حتى 22:00 مساءً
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
                <Compass className="w-3.5 h-3.5 text-sky-400" />
                تحليق الكاميرا نحو الأكواريوم في 3D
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
