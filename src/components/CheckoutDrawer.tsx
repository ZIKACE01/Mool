import React, { useState } from 'react';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  CreditCard, 
  Sparkles, 
  ShieldCheck, 
  Check, 
  ArrowLeft, 
  Tag, 
  ShoppingBag,
  Clock,
  Printer
} from 'lucide-react';
import { useWallet } from '../context/WalletContext';
import { PaymentMethodType } from '../types';

interface CheckoutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenCreditModal: () => void;
}

export const CheckoutDrawer: React.FC<CheckoutDrawerProps> = ({ 
  isOpen, 
  onClose,
  onOpenCreditModal 
}) => {
  const { 
    cart, 
    removeFromCart, 
    updateQuantity, 
    clearCart, 
    cartTotal, 
    cartCount, 
    creditCard, 
    processPayment 
  } = useWallet();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('casa_credit');
  const [installmentPlan, setInstallmentPlan] = useState<number>(1);
  const [voucherCode, setVoucherCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);
  const [voucherError, setVoucherError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentResult, setPaymentResult] = useState<{
    success: boolean;
    message: string;
    receiptId?: string;
  } | null>(null);

  // Bank card simulated inputs
  const [cardholderName, setCardholderName] = useState('AMINE BENJELLOUN');
  const [cmiCardNumber, setCmiCardNumber] = useState('4242 •••• •••• 1290');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardCvv, setCardCvv] = useState('389');

  if (!isOpen) return null;

  const handleApplyVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    const code = voucherCode.trim().toUpperCase();
    if (code === 'CASAVIP' || code === 'CASA10') {
      const discount = Math.round(cartTotal * 0.1);
      setAppliedDiscount(discount);
      setVoucherError('');
    } else if (code === 'RAMADAN' || code === 'EID') {
      const discount = Math.round(cartTotal * 0.15);
      setAppliedDiscount(discount);
      setVoucherError('');
    } else {
      setVoucherError('كود الخصم غير صالح أو منتهي الصلاحية');
    }
  };

  const finalTotal = Math.max(0, cartTotal - appliedDiscount);
  const monthlyAmount = installmentPlan > 1 ? Math.round((finalTotal / installmentPlan) * 100) / 100 : finalTotal;
  const cashbackEarned = Math.round(finalTotal * 0.05);

  const handleCheckout = async () => {
    setIsProcessing(true);
    setPaymentResult(null);

    // Simulate realistic terminal gateway delay
    await new Promise(r => setTimeout(r, 1200));

    const result = await processPayment(paymentMethod, installmentPlan, undefined, finalTotal);
    setIsProcessing(false);
    setPaymentResult(result);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/80 backdrop-blur-sm animate-fade-in">
      <div 
        className="relative w-full max-w-lg h-full bg-neutral-900 border-r border-neutral-800 shadow-2xl flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-5 border-b border-neutral-800 flex items-center justify-between bg-neutral-950">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">
              سلة المشتريات والدفع الإلكتروني
            </h2>
            <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-mono">
              ({cartCount})
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Payment Confirmation Receipt View if finished */}
        {paymentResult ? (
          <div className="flex-1 p-6 overflow-y-auto space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="p-6 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-center space-y-2">
                <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-2">
                  <Check className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-white">تمت عملية الدفع بنجاح!</h3>
                <p className="text-xs text-emerald-300">
                  {paymentResult.message}
                </p>
                <span className="text-[11px] text-neutral-400 font-mono block pt-1">
                  رقم الإيصال الإلكتروني: {paymentResult.receiptId}
                </span>
              </div>

              {/* Digital Invoice Summary */}
              <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                  <span className="text-neutral-400">طريقة الدفع:</span>
                  <span className="font-semibold text-amber-300">
                    {paymentMethod === 'casa_credit' ? 'بطاقة كازا كريديت (Casa Credit)' : 'البطاقة البنكية CMI'}
                  </span>
                </div>

                {installmentPlan > 1 && (
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                    <span className="text-neutral-400">خطة التقسيط:</span>
                    <span className="font-mono text-emerald-400 font-bold">
                      {installmentPlan} أشهر بدون فوائد ({monthlyAmount} DH/شهر)
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                  <span className="text-neutral-400">المبلغ الإجمالي المدفوع:</span>
                  <span className="font-mono text-base font-bold text-white">
                    {finalTotal.toLocaleString()} DH
                  </span>
                </div>

                <div className="flex items-center justify-between text-neutral-400">
                  <span>التاريخ والوقت:</span>
                  <span className="font-mono">
                    {new Date().toLocaleDateString('ar-MA')} · {new Date().toLocaleTimeString('ar-MA')}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-4">
              <button
                onClick={() => window.print()}
                className="w-full py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold flex items-center justify-center gap-2 border border-neutral-700"
              >
                <Printer className="w-4 h-4" />
                طباعة إيصال الفاتورة
              </button>
              <button
                onClick={() => {
                  setPaymentResult(null);
                  onClose();
                }}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs"
              >
                العودة للتسوق في المول
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {/* Empty state */}
            {cart.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <ShoppingBag className="w-12 h-12 text-neutral-600 mx-auto" />
                <h3 className="text-base font-bold text-white">سلة المشتريات فارغة</h3>
                <p className="text-xs text-neutral-400 max-w-xs mx-auto">
                  تصفح قائمة مقاهي ومطاعم ومتاجر كازا مول وأضف أطباقك أو مشترياتك المفضلة للدفع الفوري أو التقسيط.
                </p>
              </div>
            ) : (
              <>
                {/* Cart Items List */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span>العناصر المختارة ({cart.length})</span>
                    <button 
                      onClick={clearCart}
                      className="text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>تفريغ السلة</span>
                    </button>
                  </div>

                  <div className="divide-y divide-neutral-800 border border-neutral-800 rounded-xl overflow-hidden bg-neutral-950/60">
                    {cart.map(item => (
                      <div key={item.id} className="p-3.5 flex items-center justify-between gap-3">
                        <div className="space-y-0.5 flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-white truncate">{item.title}</h4>
                          <span className="text-[11px] text-neutral-400 block truncate">{item.storeName}</span>
                          <span className="text-xs font-mono font-bold text-amber-400">
                            {item.priceNum * item.quantity} DH
                          </span>
                        </div>

                        {/* Quantity Stepper */}
                        <div className="flex items-center gap-2 bg-neutral-900 border border-neutral-700 rounded-lg p-1">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-1 rounded text-neutral-400 hover:text-white"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-mono font-bold px-1 text-white">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-1 rounded text-neutral-400 hover:text-white"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Voucher Code Form */}
                <form onSubmit={handleApplyVoucher} className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500" />
                      <input
                        type="text"
                        value={voucherCode}
                        onChange={e => setVoucherCode(e.target.value)}
                        placeholder="كود الخصم (جرب: CASAVIP)"
                        className="w-full bg-neutral-950 border border-neutral-700 rounded-xl pr-9 pl-3 py-2 text-xs text-white uppercase placeholder:normal-case focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold rounded-xl text-neutral-200"
                    >
                      تطبيق
                    </button>
                  </div>
                  {appliedDiscount > 0 && (
                    <span className="text-[11px] text-emerald-400 block">
                      تم خصم {appliedDiscount} DH بنجاح!
                    </span>
                  )}
                  {voucherError && (
                    <span className="text-[11px] text-red-400 block">
                      {voucherError}
                    </span>
                  )}
                </form>

                {/* PAYMENT METHOD SELECTOR */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-200">اختر طريقة الدفع:</span>
                    <button
                      onClick={onOpenCreditModal}
                      className="text-xs text-amber-400 hover:underline font-semibold flex items-center gap-1"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      إدارة بطاقة الكريديت
                    </button>
                  </div>

                  {/* Option 1: Casa Credit */}
                  <div 
                    onClick={() => setPaymentMethod('casa_credit')}
                    className={`cursor-pointer p-4 rounded-xl border transition-all ${
                      paymentMethod === 'casa_credit' 
                        ? 'bg-amber-950/30 border-amber-400 shadow-md' 
                        : 'bg-neutral-950/60 border-neutral-800 hover:border-neutral-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <CreditCard className="w-5 h-5 text-amber-400" />
                        <div>
                          <span className="text-xs font-bold text-white block">
                            بطاقة كازا كريديت (Casa Credit)
                          </span>
                          <span className="text-[11px] text-neutral-400">
                            رصيدك المتاح: <span className="font-mono text-emerald-400 font-bold">{creditCard.availableCredit.toLocaleString()} DH</span>
                          </span>
                        </div>
                      </div>

                      <span className="text-[10px] bg-amber-400/20 text-amber-300 px-2 py-0.5 rounded font-semibold border border-amber-400/30">
                        كاش باك 5%
                      </span>
                    </div>

                    {/* Installments selector if Casa Credit is chosen */}
                    {paymentMethod === 'casa_credit' && (
                      <div className="mt-3 pt-3 border-t border-amber-500/20 space-y-2">
                        <span className="text-[11px] text-neutral-300 block font-semibold">
                          اختر خطة السداد أو التقسيط بدون فوائد (0%):
                        </span>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { months: 1, label: 'دفعة واحدة' },
                            { months: 3, label: '3 أشهر (0%)' },
                            { months: 6, label: '6 أشهر (0%)' },
                          ].map(plan => (
                            <button
                              key={plan.months}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setInstallmentPlan(plan.months);
                              }}
                              className={`p-2 rounded-lg text-center transition-colors border ${
                                installmentPlan === plan.months 
                                  ? 'bg-amber-500 text-neutral-950 font-bold border-amber-400 shadow' 
                                  : 'bg-neutral-900 border-neutral-700 text-neutral-300'
                              }`}
                            >
                              <span className="text-[11px] block">{plan.label}</span>
                              <span className="text-[10px] font-mono opacity-80 block">
                                {Math.round((finalTotal / plan.months) * 100) / 100} DH/ش
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Option 2: Bank Card (CMI / Visa / Mastercard) */}
                  <div 
                    onClick={() => setPaymentMethod('cmi_card')}
                    className={`cursor-pointer p-4 rounded-xl border transition-all ${
                      paymentMethod === 'cmi_card' 
                        ? 'bg-blue-950/30 border-blue-400 shadow-md' 
                        : 'bg-neutral-950/60 border-neutral-800 hover:border-neutral-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <ShieldCheck className="w-5 h-5 text-blue-400" />
                        <div>
                          <span className="text-xs font-bold text-white block">
                            البطاقة البنكية المغربية أو الدولية (CMI / Visa / MC)
                          </span>
                          <span className="text-[11px] text-neutral-400">
                            بوابة آمنة مشفرة 3D Secure
                          </span>
                        </div>
                      </div>
                    </div>

                    {paymentMethod === 'cmi_card' && (
                      <div className="mt-3 pt-3 border-t border-blue-500/20 space-y-2 text-xs">
                        <input
                          type="text"
                          value={cmiCardNumber}
                          onChange={e => setCmiCardNumber(e.target.value)}
                          placeholder="رقم البطاقة البنكية"
                          className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-3 py-1.5 text-xs text-white font-mono"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={e => setCardExpiry(e.target.value)}
                            placeholder="MM/YY"
                            className="bg-neutral-900 border border-neutral-700 rounded-lg px-3 py-1.5 text-xs text-white font-mono"
                          />
                          <input
                            type="text"
                            value={cardCvv}
                            onChange={e => setCardCvv(e.target.value)}
                            placeholder="CVV"
                            className="bg-neutral-900 border border-neutral-700 rounded-lg px-3 py-1.5 text-xs text-white font-mono"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Option 3: Apple Pay / Google Pay */}
                  <div 
                    onClick={() => setPaymentMethod('apple_pay')}
                    className={`cursor-pointer p-3.5 rounded-xl border transition-all flex items-center justify-between ${
                      paymentMethod === 'apple_pay' 
                        ? 'bg-neutral-800 border-neutral-400' 
                        : 'bg-neutral-950/60 border-neutral-800 hover:border-neutral-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">Apple Pay / Google Pay</span>
                      <span className="text-[11px] text-neutral-400">· دفع فوري ببصمة الإصبع</span>
                    </div>
                  </div>
                </div>

                {/* Order Summary Breakdown */}
                <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-neutral-400">
                    <span>مجموع المشتريات:</span>
                    <span className="font-mono text-neutral-200">{cartTotal} DH</span>
                  </div>

                  {appliedDiscount > 0 && (
                    <div className="flex items-center justify-between text-emerald-400">
                      <span>خصم كود العرض:</span>
                      <span className="font-mono">-{appliedDiscount} DH</span>
                    </div>
                  )}

                  {paymentMethod === 'casa_credit' && (
                    <div className="flex items-center justify-between text-amber-300">
                      <span>كاش باك مكتسب (+5%):</span>
                      <span className="font-mono font-bold">+{cashbackEarned} DH</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-neutral-800 font-bold text-sm text-white">
                    <span>المبلغ الإجمالي:</span>
                    <span className="font-mono text-base text-amber-400">{finalTotal} DH</span>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Drawer Footer with Pay Button */}
        {!paymentResult && cart.length > 0 && (
          <div className="p-4 bg-neutral-950 border-t border-neutral-800">
            <button
              onClick={handleCheckout}
              disabled={isProcessing || finalTotal <= 0}
              className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-sm transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <span className="w-4 h-4 border-2 border-neutral-950 border-t-transparent rounded-full animate-spin" />
                  <span>جاري معالجة الدفع بأمان...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  <span>
                    {paymentMethod === 'casa_credit' && installmentPlan > 1
                      ? `تأكيد التقسيط: ${monthlyAmount} DH شهرياً`
                      : `ادفع الآن (${finalTotal} DH)`
                    }
                  </span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
