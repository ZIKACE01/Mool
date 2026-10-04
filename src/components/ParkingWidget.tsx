import React from 'react';
import { Car, CheckCircle2, Shield } from 'lucide-react';
import { PARKING_STATUS } from '../data/mallData';

export const ParkingWidget: React.FC = () => {
  return (
    <div className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 shadow-xl space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <Car className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight">
              نظام المواقف الذكية التفاعلي (Smart Parking)
            </h3>
            <span className="text-xs text-neutral-400">
              محدث مباشرة عبر الحساسات الضوئية
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-800/40">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-bold tabular-nums">{PARKING_STATUS.availableTotal}</span>
          <span>مكان شاغر الآن</span>
        </div>
      </div>

      {/* Levels status */}
      <div className="space-y-3">
        {PARKING_STATUS.levels.map(lvl => {
          const percentage = Math.round((lvl.available / lvl.total) * 100);
          return (
            <div key={lvl.name} className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800/80 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-neutral-200">{lvl.name}</span>
                <span className="font-mono text-amber-400 font-bold tabular-nums">
                  {lvl.available} / {lvl.total}
                </span>
              </div>
              <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-emerald-500 to-amber-400 h-full rounded-full transition-all duration-300"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* VIP Valet Info */}
      <div className="flex items-center justify-between text-xs text-neutral-400 pt-2 border-t border-neutral-800/60">
        <div className="flex items-center gap-1.5">
          <Shield className="w-4 h-4 text-amber-400" />
          <span>خدمة صف السيارات VIP متوفرة عند المدخل الرئيسي</span>
        </div>
        <span className="text-amber-400 font-semibold cursor-pointer hover:underline">
          طلب مساعدة صف السيارة
        </span>
      </div>
    </div>
  );
};
