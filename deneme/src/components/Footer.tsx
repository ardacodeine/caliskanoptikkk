import { CONTACT, LOGO_SRC, SlideId } from '../data/eyewear';

interface FooterProps {
  onGoSlide: (slide: SlideId) => void;
  onGoCollection: () => void;
  onGoCart: () => void;
}

export default function Footer({ onGoSlide, onGoCollection, onGoCart }: FooterProps) {
  return (
    <footer className="bg-[#EFEBE6] border-t border-[#32201A]/15 text-[#32201A]">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-4">
          <div className="flex items-center gap-3">
            <img
              src={LOGO_SRC}
              alt="Çalışkan Optik"
              className="w-11 h-11 object-contain logo-blend"
            />
            <span className="font-serif text-xl font-medium tracking-[-0.01em]">
              {CONTACT.brand}
            </span>
          </div>
          <p className="text-sm text-[#7A6C62] leading-relaxed max-w-sm">
            A’dan Z’ye göz sağlığı ve çerçeve ustalığı.
          </p>
        </div>

        <div className="md:col-span-3 space-y-2.5">
          <h4 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A6C62] mb-3">
            Bağlantılar
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <button
                type="button"
                onClick={() => onGoSlide('anasayfa')}
                className="hover:underline underline-offset-4 cursor-pointer"
              >
                Ana sayfa
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onGoCollection}
                className="hover:underline underline-offset-4 cursor-pointer"
              >
                Koleksiyon
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onGoSlide('satin-alma')}
                className="hover:underline underline-offset-4 cursor-pointer"
              >
                Satın alma
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onGoSlide('hizmetler')}
                className="hover:underline underline-offset-4 cursor-pointer"
              >
                Hizmetler
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onGoSlide('iletisim')}
                className="hover:underline underline-offset-4 cursor-pointer"
              >
                İletişim
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onGoCart}
                className="hover:underline underline-offset-4 cursor-pointer"
              >
                Sepet
              </button>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-2.5">
          <h4 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A6C62] mb-3">
            İletişim
          </h4>
          <p className="text-sm text-[#32201A]">{CONTACT.address}</p>
          <p className="text-sm">
            <a
              href={CONTACT.phoneHref}
              className="hover:underline underline-offset-4 text-[#32201A]"
            >
              {CONTACT.phoneDisplay}
            </a>
          </p>
          <p className="text-sm">
            <a
              href={`mailto:${CONTACT.email}`}
              className="hover:underline underline-offset-4 text-[#32201A]"
            >
              {CONTACT.email}
            </a>
          </p>
          <p className="text-sm">
            <a
              href={CONTACT.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline underline-offset-4 text-[#32201A]"
            >
              {CONTACT.instagramHandle}
            </a>
          </p>
        </div>
      </div>

      <div className="border-t border-[#32201A]/10">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#7A6C62]">
          <span>© 2026 {CONTACT.brand}</span>
          <span className="font-mono tracking-[0.12em] uppercase text-[10px]">
            A’DAN Z’YE · ÇERÇEVE & OPTİK
          </span>
        </div>
      </div>
    </footer>
  );
}
