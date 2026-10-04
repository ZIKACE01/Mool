import React from 'react';
import { Compass, CreditCard, ShoppingBag } from 'lucide-react';
import { useWallet } from '../context/WalletContext';

interface NavbarProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenVirtualTour: () => void;
  onOpenCreditModal: () => void;
  onOpenCartDrawer: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  onNavigateSection, 
  onOpenVirtualTour,
  onOpenCreditModal,
  onOpenCartDrawer
}) => {
  const { creditCard, cartCount } = useWallet();

  return (
    <header className="sticky top-0 z-40 w-full bg-neutral-950/85 backdrop-blur-md border-b border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Zone 1: Single text element wordmark */}
        <a 
          href="#home" 
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection('home');
          }}
          className="text-lg sm:text-xl font-bold tracking-tight text-white flex items-center gap-2 group"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 group-hover:scale-125 transition-transform" />
          <span className="font-serif tracking-wider">CASA GRAND MALL</span>
        </a>

        {/* Zone 2: 4-6 clean text navigation links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-neutral-300">
          <button 
            onClick={() => onNavigateSection('tour-section')}
            className="hover:text-amber-400 transition-colors cursor-pointer"
          >
            الجولة 3D
          </button>
          <button 
            onClick={() => onNavigateSection('directory-section')}
            className="hover:text-amber-400 transition-colors cursor-pointer"
          >
            دليل المتاجر والمقاهي
          </button>
          <button 
            onClick={() => onNavigateSection('attractions-section')}
            className="hover:text-amber-400 transition-colors cursor-pointer"
          >
            المعالم والترفيه
          </button>
          <button 
            onClick={() => onNavigateSection('services-section')}
            className="hover:text-amber-400 transition-colors cursor-pointer"
          >
            خدمات الزوار والمواقف
          </button>
        </nav>

        {/* Zone 3: 1-2 primary actions (Single-line controls) */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Casa Credit Quick Access Button */}
          <button
            onClick={onOpenCreditModal}
            className="px-3 py-1.5 text-xs font-semibold text-amber-300 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            title="إدارة بطاقة كازا كريديت والتقسيط"
          >
            <CreditCard className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="hidden sm:inline">الكريديت:</span>
            <span className="font-mono font-bold tabular-nums">
              {creditCard.availableCredit.toLocaleString()} DH
            </span>
          </button>

          {/* Cart Drawer Trigger */}
          <button
            onClick={onOpenCartDrawer}
            className="relative p-2 text-neutral-300 hover:text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-700/80 rounded-lg transition-colors cursor-pointer"
            title="سلة المشتريات والدفع"
            aria-label="سلة المشتريات"
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-amber-400 text-neutral-950 font-bold text-[10px] flex items-center justify-center font-mono">
                {cartCount}
              </span>
            )}
          </button>

          {/* 3D Virtual Tour CTA */}
          <button
            onClick={onOpenVirtualTour}
            className="hidden lg:flex px-3.5 py-1.5 text-xs font-bold text-neutral-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors items-center gap-1.5 shadow-md shadow-amber-500/10 whitespace-nowrap cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>جولة 3D</span>
          </button>
        </div>
      </div>
    </header>
  );
};

