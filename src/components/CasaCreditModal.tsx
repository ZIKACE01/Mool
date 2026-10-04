import React, { useState } from 'react';
import { 
  X, 
  CreditCard, 
  Shield, 
  Lock, 
  Unlock, 
  ArrowUpRight, 
  Check, 
  Sparkles, 
  Clock, 
  TrendingUp, 
  Gift, 
  Eye, 
  EyeOff,
  Coins,
  ChevronRight
} from 'lucide-react';
import { useWallet } from '../context/WalletContext';

interface CasaCreditModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CasaCreditModal: React.FC<CasaCreditModalProps> = ({ isOpen, onClose }) => {
  const { 
    creditCard, 
    transactions, 
    toggleFreezeCard, 
    repayCredit, 
    requestLimitIncrease, 
    redeemCashback 
  } = useWallet();

  const [showFullCard, setShowFullCard] = useState(false);
  const [repayAmount, setRepayAmount] = useState('1500');
  const [repaySuccess, setRepaySuccess] = useState(false);
  const [cashbackRedeemed, setCashbackRedeemed] = useState<number | null>(null);
  const [newLimitInput, setNewLimitInput] = useState('35000');
  const [limitSuccess, setLimitSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<'card' | 'history' | 'repay'>('card');

  if (!isOpen) return null;

  const handleRepay = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(repayAmount);
    if (amt > 0) {
      const ok = repayCredit(amt);
      if (ok) {
        setRepaySuccess(true);
        setTimeout(() => setRepaySuccess(false), 3000);
      }
    }
  };

  const handleLimitIncrease = (e: React.FormEvent) => {
    e.preventDefault();
    const l = parseFloat(newLimitInput);
    if (l > creditCard.creditLimit) {
      requestLimitIncrease(l);
      setLimitSuccess(true);
      setTimeout(() => setLimitSuccess(false), 3000);
    }
  };

  const handleRedeemCashback = () => {
    const amt = redeemCashback();
    if (amt > 0) {
      setCashbackRedeemed(amt);
      setTimeout(() => setCashbackRedeemed(null), 3500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div 
        className="relative w-full max-w-2xl bg-neutral-900 border border-neutral-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-amber-950/60 via-neutral-900 to-neutral-950 border-b border-neutral-800 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-amber-400 mb-1">
              <span>نظام الدفع والكريديت الحصري</span>
              <span aria-hidden="true">·</span>
              <span>تقسيط بدون فوائد 0%</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2 font-serif">
              <CreditCard className="w-6 h-6 text-amber-400" />
              بطاقة كازا كريديت الذهبية (Casa Credit)
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              خدمة التمويل والتقسيط الفوري لجميع متاجر ومطاعم كازا مول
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

        {/* Tab switcher */}
        <div className="flex items-center border-b border-neutral-800 px-6 gap-6 text-sm font-medium">
          <button
            onClick={() => setActiveTab('card')}
            className={`py-3 relative transition-colors ${
              activeTab === 'card' ? 'text-amber-400' : 'text-neutral-400 hover:text-white'
            }`}
          >
            البطاقة والرصيد
            {activeTab === 'card' && (
              <span className="absolute bottom-0 inset-x-0 h-0.5 bg-amber-400" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`py-3 relative transition-colors ${
              activeTab === 'history' ? 'text-amber-400' : 'text-neutral-400 hover:text-white'
            }`}
          >
            سجل العمليات والتقسيط ({transactions.length})
            {activeTab === 'history' && (
              <span className="absolute bottom-0 inset-x-0 h-0.5 bg-amber-400" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('repay')}
            className={`py-3 relative transition-colors ${
              activeTab === 'repay' ? 'text-amber-400' : 'text-neutral-400 hover:text-white'
            }`}
          >
            تسديد المستحقات ورفع السقف
            {activeTab === 'repay' && (
              <span className="absolute bottom-0 inset-x-0 h-0.5 bg-amber-400" />
            )}
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          {activeTab === 'card' && (
            <>
              {/* Virtual Luxury Credit Card Preview */}
              <div className="relative w-full max-w-md mx-auto aspect-[1.586/1] rounded-2xl p-6 text-white overflow-hidden shadow-2xl border border-amber-500/40 bg-gradient-to-br from-amber-600 via-neutral-900 to-amber-950 flex flex-col justify-between select-none">
                {/* Metallic holographic overlay */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-amber-400/20 via-transparent to-transparent pointer-events-none" />

                {/* Card Top: Brand and Chip */}
                <div className="relative z-10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-serif tracking-widest text-lg font-bold text-amber-200">
                      CASA CREDIT
                    </span>
                    <span className="text-[10px] bg-amber-400/20 text-amber-300 px-2 py-0.5 rounded font-mono border border-amber-400/30">
                      {creditCard.tier}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {creditCard.isFrozen && (
                      <span className="flex items-center gap-1 bg-red-950/80 text-red-300 text-[10px] px-2 py-0.5 rounded border border-red-500/40">
                        <Lock className="w-3 h-3" />
                        مجمدة
                      </span>
                    )}
                    <span className="text-xs font-serif text-amber-300">VIP</span>
                  </div>
                </div>

                {/* EMV Chip & Contactless */}
                <div className="relative z-10 flex items-center gap-3 my-auto">
                  <div className="w-10 h-7 rounded bg-gradient-to-tr from-amber-300 to-amber-500 border border-amber-200 shadow flex items-center justify-center">
                    <div className="w-8 h-5 border border-amber-700/60 rounded-sm opacity-60" />
                  </div>
                  {/* Contactless waves */}
                  <div className="flex items-center space-x-0.5 rotate-90 text-amber-200 opacity-75">
                    <span className="text-xs">)</span>
                    <span className="text-sm">)</span>
                    <span className="text-base">)</span>
                  </div>
                </div>

                {/* Card Number & Details */}
                <div className="relative z-10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-base sm:text-lg tracking-widest font-semibold text-amber-100">
                      {showFullCard ? '5342 8920 4410 9820' : creditCard.cardNumber}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowFullCard(!showFullCard)}
                      className="p-1 rounded text-amber-300 hover:text-white"
                      title={showFullCard ? 'إخفاء الأرقام' : 'إظهار الأرقام'}
                    >
                      {showFullCard ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="flex items-end justify-between text-xs text-amber-200/80">
                    <div>
                      <span className="text-[9px] uppercase tracking-wider block text-amber-400/80">حامل البطاقة</span>
                      <span className="font-mono font-medium tracking-wide text-white">{creditCard.cardHolder}</span>
                    </div>

                    <div className="flex items-center gap-4">
                      <div>
                        <span className="text-[9px] uppercase tracking-wider block text-amber-400/80">الصلاحية</span>
                        <span className="font-mono font-medium">{creditCard.expiryDate}</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase tracking-wider block text-amber-400/80">CVV</span>
                        <span className="font-mono font-medium">{showFullCard ? creditCard.cvv : '•••'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Credit Balances Overview */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-neutral-800/60 border border-neutral-700/60 space-y-1">
                  <span className="text-xs text-neutral-400 block">الرصيد الائتماني المتاح</span>
                  <div className="text-xl font-bold text-emerald-400 font-mono tabular-nums">
                    {creditCard.availableCredit.toLocaleString()} <span className="text-xs">DH</span>
                  </div>
                  <span className="text-[11px] text-emerald-300/80">جاهز للتسوق والتقسيط الفوري</span>
                </div>

                <div className="p-4 rounded-xl bg-neutral-800/60 border border-neutral-700/60 space-y-1">
                  <span className="text-xs text-neutral-400 block">المبلغ المستحق (الكريديت المستخدم)</span>
                  <div className="text-xl font-bold text-amber-400 font-mono tabular-nums">
                    {creditCard.usedCredit.toLocaleString()} <span className="text-xs">DH</span>
                  </div>
                  <span className="text-[11px] text-neutral-400">سقف الائتمان: {creditCard.creditLimit.toLocaleString()} DH</span>
                </div>

                <div className="p-4 rounded-xl bg-neutral-800/60 border border-neutral-700/60 space-y-1">
                  <span className="text-xs text-neutral-400 block">رصيد الكاش باك المكتسب</span>
                  <div className="text-xl font-bold text-amber-300 font-mono tabular-nums">
                    {creditCard.cashbackBalance.toLocaleString()} <span className="text-xs">DH</span>
                  </div>
                  <button
                    onClick={handleRedeemCashback}
                    disabled={creditCard.cashbackBalance <= 0}
                    className="text-[11px] text-amber-400 hover:underline font-semibold disabled:opacity-50"
                  >
                    تحويل إلى رصيد الشراء الآن
                  </button>
                </div>
              </div>

              {/* Cashback notification */}
              {cashbackRedeemed && (
                <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-300 flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>تم تحويل {cashbackRedeemed} درهم كاش باك إلى رصيدك المتاح بنجاح!</span>
                </div>
              )}

              {/* Security & Action Quick Toggles */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-neutral-800/40 border border-neutral-800">
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-amber-400" />
                  <div>
                    <span className="text-xs font-bold text-white block">حالة أمان البطاقة</span>
                    <span className="text-[11px] text-neutral-400">
                      {creditCard.isFrozen ? 'البطاقة مجمدة حالياً لمنع أي معاملات.' : 'البطاقة مفعلة وجاهزة للدفع والتقسيط في المول.'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={toggleFreezeCard}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1.5 ${
                    creditCard.isFrozen 
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/30'
                      : 'bg-red-500/20 border-red-500/40 text-red-300 hover:bg-red-500/30'
                  }`}
                >
                  {creditCard.isFrozen ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  <span>{creditCard.isFrozen ? 'إلغاء التجميد' : 'تجميد مؤقت'}</span>
                </button>
              </div>

              {/* Installment benefits banner */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-amber-500/10 to-transparent border border-amber-500/20 space-y-2">
                <h4 className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  مزايا التقسيط بدون فوائد (Casa Installments 0%)
                </h4>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  يمكنك تقسيط أي فاتورة تتجاوز 300 درهم في جميع متاجر الأزياء، المطاعم الفاخرة، ومتاجر الإلكترونيات على 3 أو 6 أشهر بدون أي فوائد إضافية، مع كاش باك فوري 5% على كل عملية.
                </p>
              </div>
            </>
          )}

          {activeTab === 'history' && (
            <div className="space-y-3">
              <span className="text-xs text-neutral-400 block mb-2">
                كشف الحساب والعمليات الائتمانية الأخيرة:
              </span>

              <div className="divide-y divide-neutral-800 border border-neutral-800 rounded-xl overflow-hidden bg-neutral-800/30">
                {transactions.map(tx => (
                  <div key={tx.id} className="p-3.5 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{tx.title}</span>
                        {tx.installments && (
                          <span className="text-[10px] text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded font-mono">
                            تقسيط {tx.installments.totalMonths} أشهر ({tx.installments.monthlyAmount} DH/شهر)
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-neutral-400">
                        <span>{tx.storeName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{tx.date} {tx.time}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{tx.id}</span>
                      </div>
                    </div>

                    <div className="text-left shrink-0">
                      <span className={`text-sm font-bold font-mono block ${
                        tx.type === 'repayment' || tx.type === 'cashback' ? 'text-emerald-400' : 'text-neutral-200'
                      }`}>
                        {tx.type === 'repayment' || tx.type === 'cashback' ? '+' : '-'}{tx.amount.toLocaleString()} DH
                      </span>
                      <span className="text-[10px] text-emerald-400 font-semibold">مكتمل</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'repay' && (
            <div className="space-y-6">
              {/* Repay form */}
              <div className="p-4 rounded-xl bg-neutral-800/40 border border-neutral-800 space-y-3">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-emerald-400" />
                  تسديد دفعة من رصيد الكريديت المستخدم
                </h4>
                <p className="text-xs text-neutral-400">
                  المبلغ المستحق حالياً: <span className="text-amber-400 font-bold font-mono">{creditCard.usedCredit.toLocaleString()} DH</span>
                </p>

                {repaySuccess && (
                  <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-300 flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>تم تسديد الدفعة بنجاح واستعادة رصيدك الائتماني المتاح!</span>
                  </div>
                )}

                <form onSubmit={handleRepay} className="flex items-center gap-3 pt-1">
                  <input
                    type="number"
                    value={repayAmount}
                    onChange={e => setRepayAmount(e.target.value)}
                    max={creditCard.usedCredit}
                    min="10"
                    placeholder="أدخل المبلغ بالدرهم"
                    className="flex-1 bg-neutral-900 border border-neutral-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                    required
                  />
                  <button
                    type="submit"
                    disabled={creditCard.usedCredit <= 0}
                    className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold text-xs transition-colors disabled:opacity-50"
                  >
                    تسديد عبر البطاقة البنكية
                  </button>
                </form>
              </div>

              {/* Request Limit Increase */}
              <div className="p-4 rounded-xl bg-neutral-800/40 border border-neutral-800 space-y-3">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-amber-400" />
                  طلب رفع سقف الكريديت الفوري (Instant Limit Upgrade)
                </h4>
                <p className="text-xs text-neutral-400">
                  سقف الائتمان الحالي: <span className="font-bold text-neutral-200 font-mono">{creditCard.creditLimit.toLocaleString()} DH</span>. بصفتك زبوناً مميزاً لـ كازا مول، أنت مؤهل لرفع السقف حتى 50,000 DH.
                </p>

                {limitSuccess && (
                  <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-300 flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>مبروك! تمت الموافقة الفورية ورُفع سقف الائتمان إلى {creditCard.creditLimit.toLocaleString()} DH!</span>
                  </div>
                )}

                <form onSubmit={handleLimitIncrease} className="flex items-center gap-3 pt-1">
                  <select
                    value={newLimitInput}
                    onChange={e => setNewLimitInput(e.target.value)}
                    className="flex-1 bg-neutral-900 border border-neutral-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="30000">30,000 DH (فضي)</option>
                    <option value="35000">35,000 DH (ذهبي)</option>
                    <option value="45000">45,000 DH (بلاتينيوم)</option>
                    <option value="50000">50,000 DH (رويال بلاك)</option>
                  </select>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs transition-colors"
                  >
                    تأكيد رفع السقف
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-neutral-950 border-t border-neutral-800 flex items-center justify-between text-xs text-neutral-500">
          <span>معتمد ومرخص من بنك المغرب ومركز النقديات CMI</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-medium"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
