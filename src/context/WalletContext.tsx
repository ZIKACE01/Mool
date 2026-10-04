import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, CasaCreditCardInfo, PaymentMethodType, TransactionRecord } from '../types';

interface WalletContextType {
  creditCard: CasaCreditCardInfo;
  transactions: TransactionRecord[];
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'quantity'>, qty?: number) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, qty: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
  processPayment: (
    method: PaymentMethodType, 
    installmentsMonths?: number, 
    customTitle?: string,
    customAmount?: number
  ) => Promise<{ success: boolean; message: string; receiptId?: string }>;
  toggleFreezeCard: () => void;
  repayCredit: (amount: number) => boolean;
  requestLimitIncrease: (newLimit: number) => void;
  redeemCashback: () => number;
}

const DEFAULT_CARD: CasaCreditCardInfo = {
  cardNumber: '5342 ···· ···· 9820',
  cardHolder: 'AMINE BENJELLOUN',
  expiryDate: '11/29',
  cvv: '842',
  creditLimit: 25000,
  availableCredit: 18450,
  usedCredit: 6550,
  cashbackBalance: 580,
  isFrozen: false,
  tier: 'Platinum Elite',
};

const INITIAL_TRANSACTIONS: TransactionRecord[] = [
  {
    id: 'TX-9842',
    title: 'طقم ملابس ربيعية كلاسيكية',
    storeName: 'ماسيمو دوتي (Massimo Dutti)',
    amount: 2450,
    date: '2026-10-02',
    time: '18:40',
    type: 'purchase',
    paymentMethod: 'casa_credit',
    installments: {
      totalMonths: 3,
      currentMonth: 1,
      monthlyAmount: 816.66
    },
    status: 'completed'
  },
  {
    id: 'TX-9810',
    title: 'وجبة عشاء فاخرة لشخصين',
    storeName: 'دار ناجي الأصيل (Dar Naji)',
    amount: 480,
    date: '2026-10-01',
    time: '21:15',
    type: 'purchase',
    paymentMethod: 'casa_credit',
    status: 'completed'
  },
  {
    id: 'TX-9755',
    title: 'استرداد نقدي ترحيبي كازا كاش باك (Cashback 5%)',
    storeName: 'برنامج الولاء كازا مول',
    amount: 150,
    date: '2026-09-28',
    time: '12:00',
    type: 'cashback',
    paymentMethod: 'casa_credit',
    status: 'completed'
  }
];

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [creditCard, setCreditCard] = useState<CasaCreditCardInfo>(() => {
    const saved = localStorage.getItem('casa_mall_card');
    return saved ? JSON.parse(saved) : DEFAULT_CARD;
  });

  const [transactions, setTransactions] = useState<TransactionRecord[]>(() => {
    const saved = localStorage.getItem('casa_mall_tx');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('casa_mall_cart');
    return saved ? JSON.parse(saved) : [
      {
        id: 'cm-cart-init-1',
        title: 'أتاي مغربي ملكي مشحر بالنعناع والريحان',
        storeName: 'مقهى مور التقليدي',
        priceNum: 45,
        priceFormatted: '45 DH',
        quantity: 2,
        category: 'cafes',
      },
      {
        id: 'cm-cart-init-2',
        title: 'طاجين اللحم البلدي بالبرقوق واللوز',
        storeName: 'مطعم دار ناجي الأصيل',
        priceNum: 125,
        priceFormatted: '125 DH',
        quantity: 1,
        category: 'restaurants',
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('casa_mall_card', JSON.stringify(creditCard));
  }, [creditCard]);

  useEffect(() => {
    localStorage.setItem('casa_mall_tx', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('casa_mall_cart', JSON.stringify(cart));
  }, [cart]);

  const cartTotal = cart.reduce((acc, item) => acc + item.priceNum * item.quantity, 0);
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const addToCart = (item: Omit<CartItem, 'quantity'>, qty = 1) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + qty } : i);
      }
      return [...prev, { ...item, quantity: qty }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  const updateQuantity = (id: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(id);
    } else {
      setCart(prev => prev.map(i => i.id === id ? { ...i, quantity: qty } : i));
    }
  };

  const clearCart = () => setCart([]);

  const toggleFreezeCard = () => {
    setCreditCard(prev => ({
      ...prev,
      isFrozen: !prev.isFrozen
    }));
  };

  const repayCredit = (amount: number): boolean => {
    if (amount <= 0) return false;
    setCreditCard(prev => {
      const actualRepay = Math.min(amount, prev.usedCredit);
      const newUsed = prev.usedCredit - actualRepay;
      const newAvail = prev.creditLimit - newUsed;
      return {
        ...prev,
        usedCredit: newUsed,
        availableCredit: newAvail
      };
    });

    const newTx: TransactionRecord = {
      id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
      title: 'تسديد دفعة من رصيد الكريديت',
      storeName: 'خدمة كازا كريديت المالية',
      amount: amount,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('ar-MA', { hour: '2-digit', minute: '2-digit' }),
      type: 'repayment',
      paymentMethod: 'cmi_card',
      status: 'completed'
    };

    setTransactions(prev => [newTx, ...prev]);
    return true;
  };

  const requestLimitIncrease = (newLimit: number) => {
    setCreditCard(prev => {
      const diff = newLimit - prev.creditLimit;
      return {
        ...prev,
        creditLimit: newLimit,
        availableCredit: prev.availableCredit + diff
      };
    });
  };

  const redeemCashback = (): number => {
    const amount = creditCard.cashbackBalance;
    if (amount <= 0) return 0;

    setCreditCard(prev => ({
      ...prev,
      cashbackBalance: 0,
      availableCredit: prev.availableCredit + amount,
      usedCredit: Math.max(0, prev.usedCredit - amount)
    }));

    const newTx: TransactionRecord = {
      id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
      title: 'تحويل نقاط الكاش باك إلى رصيد ائتماني',
      storeName: 'برنامج مكافآت كازا مول',
      amount: amount,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('ar-MA', { hour: '2-digit', minute: '2-digit' }),
      type: 'cashback',
      paymentMethod: 'casa_credit',
      status: 'completed'
    };
    setTransactions(prev => [newTx, ...prev]);
    return amount;
  };

  const processPayment = async (
    method: PaymentMethodType, 
    installmentsMonths = 1,
    customTitle?: string,
    customAmount?: number
  ): Promise<{ success: boolean; message: string; receiptId?: string }> => {
    const amountToPay = customAmount !== undefined ? customAmount : cartTotal;
    const paymentTitle = customTitle || (cart.length > 0 ? cart[0].title + (cart.length > 1 ? ` (+${cart.length - 1} عناصر)` : '') : 'مشتريات كازا مول');
    const storeName = cart.length > 0 ? cart[0].storeName : 'كازا مول كازابلانكا';

    if (amountToPay <= 0) {
      return { success: false, message: 'قيمة المشتريات فارغة.' };
    }

    if (method === 'casa_credit') {
      if (creditCard.isFrozen) {
        return { success: false, message: 'عذراً، بطاقة الكريديت مجمدة حالياً. يرجى إلغاء التجميد أولاً.' };
      }
      if (creditCard.availableCredit < amountToPay) {
        return { 
          success: false, 
          message: `عذراً، رصيد الكريديت المتاح (${creditCard.availableCredit} DH) غير كافٍ لتغطية المبلغ (${amountToPay} DH).` 
        };
      }

      // Update credit balance & cashback (5% cashback!)
      const cashbackEarned = Math.round(amountToPay * 0.05);
      setCreditCard(prev => ({
        ...prev,
        availableCredit: prev.availableCredit - amountToPay,
        usedCredit: prev.usedCredit + amountToPay,
        cashbackBalance: prev.cashbackBalance + cashbackEarned
      }));
    }

    const txId = `CM-PAY-${Math.floor(100000 + Math.random() * 900000)}`;

    const newTx: TransactionRecord = {
      id: txId,
      title: paymentTitle,
      storeName: storeName,
      amount: amountToPay,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('ar-MA', { hour: '2-digit', minute: '2-digit' }),
      type: 'purchase',
      paymentMethod: method,
      installments: installmentsMonths > 1 ? {
        totalMonths: installmentsMonths,
        currentMonth: 1,
        monthlyAmount: Math.round((amountToPay / installmentsMonths) * 100) / 100
      } : undefined,
      status: 'completed'
    };

    setTransactions(prev => [newTx, ...prev]);

    // If paying through cart, clear it
    if (customAmount === undefined) {
      clearCart();
    }

    return { 
      success: true, 
      message: method === 'casa_credit' 
        ? `تم الدفع بنجاح عبر كازا كريديت! حصلت على +${Math.round(amountToPay * 0.05)} DH كاش باك.` 
        : 'تمت معالجة عملية الدفع بنجاح!',
      receiptId: txId
    };
  };

  return (
    <WalletContext.Provider value={{
      creditCard,
      transactions,
      cart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      cartTotal,
      cartCount,
      processPayment,
      toggleFreezeCard,
      repayCredit,
      requestLimitIncrease,
      redeemCashback
    }}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};
