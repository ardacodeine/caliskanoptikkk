import { Menu, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CONTACT, LOGO_SRC, SlideId } from '../data/eyewear';

export type ActiveRoute =
  | { type: 'deck'; slide: SlideId }
  | { type: 'koleksiyon' }
  | { type: 'model'; id: string }
  | { type: 'sepet' };

interface NavbarProps {
  route: ActiveRoute;
  cartCount: number;
  onGoSlide: (slide: SlideId) => void;
  onGoCollection: () => void;
  onGoCart: () => void;
}

export default function Navbar({
  route,
  cartCount,
  onGoSlide,
  onGoCollection,
  onGoCart,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  // Tarayıcının geri/ileri düğmesiyle sayfa değişince açık menü kalmasın
  useEffect(() => {
    setMenuOpen(false);
  }, [route]);

  const isCollection =
    route.type === 'koleksiyon' ||
    route.type === 'model' ||
    (route.type === 'deck' && route.slide === 'vitrin');
  const isPurchase = route.type === 'deck' && route.slide === 'satin-alma';
  const isServices = route.type === 'deck' && route.slide === 'hizmetler';
  const isContact = route.type === 'deck' && route.slide === 'iletisim';
  const isCart = route.type === 'sepet';

  const navLinkCls = (active: boolean) =>
    `relative py-1 text-[12px] font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer ${
      active
        ? 'text-[#32201A] after:content-[""] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#32201A]'
        : 'text-[#7A6C62] hover:text-[#32201A]'
    }`;

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-[#DBD5CF]/92 backdrop-blur-md border-b border-[#32201A]/12">
        <div className="max-w-[1280px] mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-4">
          {/* Zone 1: Brand */}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onGoSlide('anasayfa');
            }}
            className="flex items-center gap-3 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#32201A]"
          >
            <img
              src={LOGO_SRC}
              alt="Çalışkan Optik logosu"
              className="w-10 h-10 object-contain logo-blend shrink-0 transition-transform duration-300 group-hover:scale-105"
            />
            <span className="font-serif text-[17px] sm:text-[18px] font-medium tracking-[0.01em] text-[#32201A] whitespace-nowrap">
              {CONTACT.brand}
            </span>
          </button>

          {/* Zone 2: Center Navigation */}
          <nav aria-label="Ana menü" className="hidden md:flex items-center gap-7 lg:gap-9">
            <button
              type="button"
              onClick={onGoCollection}
              className={navLinkCls(isCollection)}
            >
              Koleksiyon
            </button>
            <button
              type="button"
              onClick={() => onGoSlide('satin-alma')}
              className={navLinkCls(isPurchase)}
            >
              Satın alma
            </button>
            <button
              type="button"
              onClick={() => onGoSlide('hizmetler')}
              className={navLinkCls(isServices)}
            >
              Hizmetler
            </button>
            <button
              type="button"
              onClick={() => onGoSlide('iletisim')}
              className={navLinkCls(isContact)}
            >
              İletişim
            </button>
          </nav>

          {/* Zone 3: Cart & Mobile Toggle */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onGoCart();
              }}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-[12px] tracking-[0.12em] uppercase border transition-colors cursor-pointer ${
                isCart
                  ? 'bg-[#32201A] text-[#EFEBE6] border-[#32201A]'
                  : 'border-[#32201A]/25 text-[#32201A] hover:bg-[#32201A] hover:text-[#EFEBE6]'
              }`}
              aria-label={`Sepet (${cartCount} ürün)`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Sepet</span>
              <span className="font-mono text-[11px] opacity-90">({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 border border-[#32201A]/20 text-[#32201A] cursor-pointer"
              aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 top-16 z-40 bg-[#DBD5CF] border-t border-[#32201A]/10 px-6 py-8 flex flex-col justify-between md:hidden">
          <div className="flex flex-col divide-y divide-[#32201A]/10">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onGoSlide('anasayfa');
              }}
              className="py-4 text-left font-serif text-2xl text-[#32201A]"
            >
              Ana sayfa
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onGoCollection();
              }}
              className="py-4 text-left font-serif text-2xl text-[#32201A]"
            >
              Koleksiyon
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onGoSlide('model-bul');
              }}
              className="py-4 text-left font-serif text-2xl text-[#32201A]"
            >
              Size uygun model
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onGoSlide('satin-alma');
              }}
              className="py-4 text-left font-serif text-2xl text-[#32201A]"
            >
              Satın alma
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onGoSlide('hizmetler');
              }}
              className="py-4 text-left font-serif text-2xl text-[#32201A]"
            >
              Hizmetler
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onGoSlide('hakkimizda');
              }}
              className="py-4 text-left font-serif text-2xl text-[#32201A]"
            >
              Hakkımızda
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onGoSlide('iletisim');
              }}
              className="py-4 text-left font-serif text-2xl text-[#32201A]"
            >
              İletişim
            </button>
          </div>

          <div className="pt-6 border-t border-[#32201A]/15 text-xs text-[#7A6C62] space-y-1">
            <p>{CONTACT.address}</p>
            <p>{CONTACT.phoneDisplay}</p>
          </div>
        </div>
      )}
    </>
  );
}
