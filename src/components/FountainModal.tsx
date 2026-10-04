import React, { useState } from 'react';
import { X, Sparkles, Music, Play, Pause, Compass, Volume2 } from 'lucide-react';
import { FOUNTAIN_TRACKS } from '../data/mallData';

interface FountainModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFlyTo3D?: () => void;
}

export const FountainModal: React.FC<FountainModalProps> = ({ isOpen, onClose, onFlyTo3D }) => {
  const [playingTrackId, setPlayingTrackId] = useState<string | null>('ft-1');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div 
        className="relative w-full max-w-2xl bg-neutral-900 border border-neutral-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-sky-950 via-neutral-900 to-indigo-950 border-b border-neutral-800 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-sky-400 mb-1">
              <span>معلم الساحة الشاطئية الخارجية</span>
              <span aria-hidden="true">·</span>
              <span>عروض مجانية للجميع</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-sky-400" />
              النافورة الموسيقية الراقصة (Fontaine Musicale)
            </h2>
            <p className="text-xs text-neutral-400 font-sans mt-0.5">
              Casablanca Grand Mall Dancing Musical Fountain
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
          <p className="text-sm text-neutral-300 leading-relaxed">
            تمتد النافورة الموسيقية في الساحة الشاطئية لـ كازا مول على مساحة تتجاوز 6,000 متر مربع قبالة مياه المحيط الأطلسي. تقذف خراطيمها الذكية المياه لارتفاع يصل إلى 60 متراً في الهواء، مع برمجيات إضاءة ليزرية متقدمة وتناغم مذهل مع أعظم المقطوعات الموسيقية المغربية والعالمية.
          </p>

          {/* Features highlight */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-xl bg-neutral-800/60 border border-neutral-700/50">
              <span className="text-xl font-bold text-sky-400 block font-mono">60m</span>
              <span className="text-[11px] text-neutral-400">أقصى ارتفاع للمياه</span>
            </div>
            <div className="p-3 rounded-xl bg-neutral-800/60 border border-neutral-700/50">
              <span className="text-xl font-bold text-amber-400 block font-mono">260</span>
              <span className="text-[11px] text-neutral-400">كشاف ضوئي LED ملون</span>
            </div>
            <div className="p-3 rounded-xl bg-neutral-800/60 border border-neutral-700/50">
              <span className="text-xl font-bold text-emerald-400 block font-mono">30 min</span>
              <span className="text-[11px] text-neutral-400">تكرار العرض يومياً</span>
            </div>
          </div>

          {/* Program tracks */}
          <div>
            <h3 className="text-sm font-bold text-neutral-200 mb-3 flex items-center gap-2">
              <Music className="w-4 h-4 text-sky-400" />
              جدول العروض الموسيقية المسائية الحية اليوم
            </h3>
            <div className="divide-y divide-neutral-800 border border-neutral-800 rounded-xl overflow-hidden bg-neutral-800/40">
              {FOUNTAIN_TRACKS.map(track => {
                const isPlayingThis = playingTrackId === track.id;
                return (
                  <div
                    key={track.id}
                    className={`p-3.5 flex items-center justify-between gap-4 transition-colors ${
                      isPlayingThis ? 'bg-sky-950/40' : 'hover:bg-neutral-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setPlayingTrackId(isPlayingThis ? null : track.id)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                          isPlayingThis ? 'bg-sky-500 text-neutral-950' : 'bg-neutral-800 text-neutral-300 hover:text-white'
                        }`}
                        title="معاينة إيقاع العرض"
                      >
                        {isPlayingThis ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                      </button>

                      <div>
                        <h4 className="text-xs font-bold text-white">{track.title}</h4>
                        <span className="text-[11px] text-neutral-400">
                          المدة: {track.duration} · توقيت العرض المائي: {track.time}
                        </span>
                      </div>
                    </div>

                    <span className="text-xs font-mono font-semibold text-sky-400 bg-neutral-800 px-2.5 py-1 rounded">
                      {track.time}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-neutral-950 border-t border-neutral-800 flex items-center justify-between">
          <span className="text-xs text-neutral-500">
            العروض متواصلة حتى الساعة 23:00 مساءً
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
                تحليق الكاميرا نحو ساحة النافورة 3D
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
