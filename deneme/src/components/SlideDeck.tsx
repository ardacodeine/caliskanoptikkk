import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  CONTACT,
  EyewearModel,
  FACE_SHAPES,
  FaceShapeId,
  LENS_OPTIONS,
  LENS_SPECS,
  LensOption,
  LOGO_SRC,
  MODELS,
  PURCHASE_STEPS,
  SERVICES,
  SLIDES,
  SlideId,
  formatPrice,
  getModelsForFace,
  isValidPhone,
} from '../data/eyewear';
import FaceShapeIcon from './FaceShapeIcon';

interface SlideDeckProps {
  activeSlide: SlideId;
  onChangeSlide: (slide: SlideId) => void;
  onOpenModel: (modelId: string) => void;
  onOpenCollection: () => void;
  onOpenCart: () => void;
  onAddToCart: (model: EyewearModel, lens: LensOption) => void;
}

const SLIDE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function SlideDeck({
  activeSlide,
  onChangeSlide,
  onOpenModel,
  onOpenCollection,
  onOpenCart,
  onAddToCart,
}: SlideDeckProps) {
  const activeIdx = Math.max(
    0,
    SLIDES.findIndex((s) => s.id === activeSlide),
  );
  const [direction, setDirection] = useState<1 | -1>(1);
  const lockRef = useRef(false);
  const touchStartY = useRef<number | null>(null);
  const innerScrollRef = useRef<HTMLDivElement | null>(null);

  // Slide 2: Vitrin state
  const [vitrinIdx, setVitrinIdx] = useState(0);
  const [vitrinPaused, setVitrinPaused] = useState(false);
  const [stageTilt, setStageTilt] = useState({ rx: 0, ry: 0 });

  // Slide 3: Face shape recommender state
  const [selectedFace, setSelectedFace] = useState<FaceShapeId>('oval');

  // Slide 5: Interactive lens comparison state
  const [selectedLensSpec, setSelectedLensSpec] = useState<LensOption>('Mavi ışık filtreli cam');

  // Slide 7: Appointment form state
  const [apptName, setApptName] = useState('');
  const [apptPhone, setApptPhone] = useState('');
  const [apptDate, setApptDate] = useState('');
  const [apptTime, setApptTime] = useState('Sabah');
  const [apptError, setApptError] = useState('');
  const [apptSubmittedMsg, setApptSubmittedMsg] = useState<string | null>(null);
  const [copiedAppt, setCopiedAppt] = useState(false);

  const navigateToIndex = useCallback(
    (nextIdx: number) => {
      if (nextIdx < 0 || nextIdx >= SLIDES.length || nextIdx === activeIdx) return;
      if (lockRef.current) return;
      lockRef.current = true;
      setDirection(nextIdx > activeIdx ? 1 : -1);
      onChangeSlide(SLIDES[nextIdx].id);
      window.setTimeout(() => {
        lockRef.current = false;
      }, 650);
    },
    [activeIdx, onChangeSlide],
  );

  // Reset inner scroll when slide changes
  useEffect(() => {
    if (innerScrollRef.current) {
      innerScrollRef.current.scrollTop = 0;
    }
  }, [activeSlide]);

  // Auto-advance Vitrin when on slide 2
  useEffect(() => {
    if (activeSlide !== 'vitrin' || vitrinPaused) return;
    const timer = window.setInterval(() => {
      setVitrinIdx((prev) => (prev + 1) % MODELS.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [activeSlide, vitrinPaused]);

  // Wheel & Keyboard slide navigation
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 28) return;
      const scroller = innerScrollRef.current;
      if (scroller && scroller.scrollHeight > scroller.clientHeight + 8) {
        const atTop = scroller.scrollTop <= 2;
        const atBottom =
          scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4;
        if (e.deltaY > 0 && !atBottom) return;
        if (e.deltaY < 0 && !atTop) return;
      }
      e.preventDefault();
      if (e.deltaY > 0) navigateToIndex(activeIdx + 1);
      else navigateToIndex(activeIdx - 1);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        navigateToIndex(activeIdx + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        navigateToIndex(activeIdx - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        navigateToIndex(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        navigateToIndex(SLIDES.length - 1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIdx, navigateToIndex]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const dy = touchStartY.current - e.changedTouches[0].clientY;
    touchStartY.current = null;
    if (Math.abs(dy) < 55) return;

    const scroller = innerScrollRef.current;
    if (scroller && scroller.scrollHeight > scroller.clientHeight + 8) {
      const atTop = scroller.scrollTop <= 2;
      const atBottom =
        scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4;
      if (dy > 0 && !atBottom) return;
      if (dy < 0 && !atTop) return;
    }

    if (dy > 0) navigateToIndex(activeIdx + 1);
    else navigateToIndex(activeIdx - 1);
  };

  const currentVitrinModel = MODELS[vitrinIdx];
  const matchingModels = getModelsForFace(selectedFace);
  const selectedFaceObj = FACE_SHAPES.find((f) => f.id === selectedFace) ?? FACE_SHAPES[0];

  const todayStr = (() => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  })();

  const handleAppointmentSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!apptName.trim() || !apptPhone.trim()) {
      setApptError('Lütfen ad soyad ve telefon bilginizi girin.');
      return;
    }
    if (!isValidPhone(apptPhone)) {
      setApptError('Lütfen geçerli bir telefon numarası girin (örn. 05XX XXX XX XX).');
      return;
    }
    if (apptDate && apptDate < todayStr) {
      setApptError('Lütfen bugün veya sonraki bir tarih seçin.');
      return;
    }
    setApptError('');
    const prettyDate = apptDate
      ? new Date(`${apptDate}T00:00:00`).toLocaleDateString('tr-TR', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          weekday: 'long',
        })
      : 'Belirtilmedi';
    const formatted = [
      'Merhaba Çalışkan Optik, randevu talep ediyorum:',
      `Ad soyad: ${apptName.trim()}`,
      `Telefon: ${apptPhone.trim()}`,
      `Tercih edilen gün: ${prettyDate}`,
      `Zaman: ${apptTime}`,
    ].join('\n');
    setApptSubmittedMsg(formatted);
    setCopiedAppt(false);
  };

  const handleCopyAppt = async () => {
    if (!apptSubmittedMsg) return;
    try {
      await navigator.clipboard.writeText(apptSubmittedMsg);
      setCopiedAppt(true);
    } catch {
      setCopiedAppt(false);
    }
  };

  const progressPct = ((activeIdx + 1) / SLIDES.length) * 100;

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 top-16 overflow-hidden bg-[#DBD5CF] optical-grid-bg"
    >
      {/* Active Slide Viewport */}
      <AnimatePresence mode="wait" custom={direction}>
        <motion.section
          key={activeSlide}
          custom={direction}
          initial={{ opacity: 0, y: direction > 0 ? 48 : -48 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: direction > 0 ? -42 : 42 }}
          transition={{ duration: 0.56, ease: SLIDE_EASE }}
          ref={innerScrollRef}
          className="h-full w-full overflow-y-auto overflow-x-hidden"
        >
          <div className="min-h-full w-full flex items-center justify-center px-5 sm:px-10 lg:px-14 py-8 sm:py-10 pr-6 sm:pr-16">
            {/* ==================== SLIDE 1: ANA SAYFA ==================== */}
            {activeSlide === 'anasayfa' && (
              <div className="w-full max-w-[1160px] grid grid-cols-1 lg:grid-cols-[1.15fr_1px_0.85fr] gap-10 lg:gap-12 items-center">
                <div className="space-y-7">
                  <div className="flex items-center gap-3 text-[11px] font-mono tracking-[0.2em] uppercase text-[#7A6C62]">
                    <span>01 / 07</span>
                    <span className="h-px w-10 bg-[#32201A]/25" />
                    <span>{CONTACT.brand}</span>
                  </div>

                  <h1 className="font-serif text-[clamp(2.25rem,4.6vw,4rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#32201A]">
                    A’dan Z’ye göz sağlığı ve çerçeve ustalığı.
                  </h1>

                  <p className="text-[16px] sm:text-[18px] leading-[1.68] text-[#5B4D45] max-w-[520px] font-light">
                    Gözlük, lens ve muayene tek çatı altında. Yüzünüze ve günlük hayatınıza uyan
                    çerçeveyi birlikte seçelim.
                  </p>

                  <div className="flex flex-wrap items-center gap-3.5 pt-2">
                    <button
                      type="button"
                      onClick={() => navigateToIndex(1)}
                      className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#32201A] text-[#EFEBE6] text-[13px] tracking-[0.12em] uppercase hover:bg-[#231711] transition-colors cursor-pointer"
                    >
                      <span>Koleksiyonu incele</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateToIndex(6)}
                      className="inline-flex items-center gap-2.5 px-7 py-3.5 border border-[#32201A]/35 text-[#32201A] text-[13px] tracking-[0.12em] uppercase hover:bg-[#32201A]/6 transition-colors cursor-pointer"
                    >
                      <span>Randevu al</span>
                    </button>
                  </div>

                  {/* Minimal architectural optical summary bar */}
                  <div className="pt-6 border-t border-[#32201A]/12 grid grid-cols-3 gap-4 max-w-[480px]">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A6C62]">
                        İnceleme
                      </p>
                      <p className="text-sm font-medium text-[#32201A] mt-0.5">3B & 360° Görünüm</p>
                    </div>
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A6C62]">
                        Seçim
                      </p>
                      <p className="text-sm font-medium text-[#32201A] mt-0.5">Yüz Tipi Analizi</p>
                    </div>
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A6C62]">
                        Hizmet
                      </p>
                      <p className="text-sm font-medium text-[#32201A] mt-0.5">Muayene & Ayar</p>
                    </div>
                  </div>
                </div>

                {/* Vertical architectural hairline rule */}
                <div
                  aria-hidden="true"
                  className="hidden lg:block w-px h-[380px] bg-gradient-to-b from-transparent via-[#32201A]/30 to-transparent"
                />

                {/* Right: Framed Monogram Emblem */}
                <div className="relative flex flex-col items-center justify-center py-6">
                  <div className="relative w-full max-w-[380px] aspect-square flex items-center justify-center border border-[#32201A]/12 bg-[#EFEBE6]/65 p-8">
                    {/* Corner alignment reticles */}
                    <span className="absolute -top-1.5 -left-1.5 w-3 h-3 border-t border-l border-[#32201A]" />
                    <span className="absolute -top-1.5 -right-1.5 w-3 h-3 border-t border-r border-[#32201A]" />
                    <span className="absolute -bottom-1.5 -left-1.5 w-3 h-3 border-b border-l border-[#32201A]" />
                    <span className="absolute -bottom-1.5 -right-1.5 w-3 h-3 border-b border-r border-[#32201A]" />

                    <img
                      src={LOGO_SRC}
                      alt="Çalışkan Optik A'dan Z'ye logosu"
                      className="w-[84%] h-[84%] object-contain logo-blend"
                    />

                    <span className="absolute bottom-3 right-4 font-mono text-[10px] tracking-[0.2em] uppercase text-[#7A6C62]">
                      A — Z · OPTİK
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== SLIDE 2: VİTRİN (KOLEKSİYON) ==================== */}
            {activeSlide === 'vitrin' && (
              <div className="w-full max-w-[1180px] space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#32201A]/12 pb-4">
                  <div>
                    <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#7A6C62] mb-1.5">
                      02 / 07 · VİTRİN
                    </p>
                    <h2 className="font-serif text-[clamp(1.9rem,3.4vw,2.85rem)] font-medium text-[#32201A] leading-tight">
                      Koleksiyon
                    </h2>
                    <p className="text-[15px] text-[#5B4D45] mt-1">
                      Her model mağazamızda denenebilir ve yüz hatlarınıza göre önerilir.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onOpenCollection}
                    className="self-start sm:self-end inline-flex items-center gap-2 text-[12px] tracking-[0.14em] uppercase text-[#32201A] border-b border-[#32201A] pb-1 hover:opacity-75 transition-opacity cursor-pointer"
                  >
                    <span>Tüm modeller ({MODELS.length})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
                  onMouseEnter={() => setVitrinPaused(true)}
                  onMouseLeave={() => {
                    setVitrinPaused(false);
                    setStageTilt({ rx: 0, ry: 0 });
                  }}
                >
                  {/* Interactive 3D-tilting photo showcase */}
                  <div className="lg:col-span-7 space-y-3">
                    <div
                      onMouseMove={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const x = (e.clientX - rect.left) / rect.width - 0.5;
                        const y = (e.clientY - rect.top) / rect.height - 0.5;
                        setStageTilt({ rx: -y * 9, ry: x * 11 });
                      }}
                      onClick={() => onOpenModel(currentVitrinModel.id)}
                      className="relative aspect-[16/10] w-full bg-white border border-[#32201A]/15 flex items-center justify-center overflow-hidden cursor-pointer group"
                      style={{ perspective: '900px' }}
                    >
                      <span className="absolute top-3 left-4 font-mono text-[11px] tracking-[0.16em] uppercase text-[#7A6C62] z-10">
                        {currentVitrinModel.code} · {currentVitrinModel.dimensions}
                      </span>

                      <span className="absolute top-3 right-4 font-mono text-[11px] tracking-[0.12em] text-[#32201A] z-10">
                        {String(vitrinIdx + 1).padStart(2, '0')} / {String(MODELS.length).padStart(2, '0')}
                      </span>

                      <AnimatePresence mode="wait">
                        <motion.img
                          key={currentVitrinModel.id}
                          src={currentVitrinModel.views[0].src}
                          alt={currentVitrinModel.ad}
                          initial={{ opacity: 0, scale: 0.94 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 1.03 }}
                          transition={{ duration: 0.35, ease: SLIDE_EASE }}
                          className="w-[82%] h-[82%] object-contain transition-transform duration-200 ease-out"
                          style={{
                            rotateX: stageTilt.rx,
                            rotateY: stageTilt.ry,
                          }}
                        />
                      </AnimatePresence>

                      {/* Prev / Next arrows */}
                      <button
                        type="button"
                        aria-label="Önceki model"
                        onClick={(e) => {
                          e.stopPropagation();
                          setVitrinIdx((prev) => (prev - 1 + MODELS.length) % MODELS.length);
                        }}
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-[#EFEBE6]/90 border border-[#32201A]/15 flex items-center justify-center text-[#32201A] hover:bg-[#32201A] hover:text-[#EFEBE6] transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Sonraki model"
                        onClick={(e) => {
                          e.stopPropagation();
                          setVitrinIdx((prev) => (prev + 1) % MODELS.length);
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-[#EFEBE6]/90 border border-[#32201A]/15 flex items-center justify-center text-[#32201A] hover:bg-[#32201A] hover:text-[#EFEBE6] transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>

                      {/* Subtle timed progress hairline */}
                      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#32201A]/10">
                        <div
                          key={`${vitrinIdx}-${vitrinPaused}`}
                          className="h-full bg-[#32201A] transition-all"
                          style={{
                            width: `${((vitrinIdx + 1) / MODELS.length) * 100}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* 6 Model Thumbnails */}
                    <div className="grid grid-cols-6 gap-2">
                      {MODELS.map((m, idx) => {
                        const isSel = idx === vitrinIdx;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setVitrinIdx(idx)}
                            className={`relative aspect-[4/3] bg-white border p-1.5 flex items-center justify-center transition-all cursor-pointer ${
                              isSel
                                ? 'border-[#32201A] ring-1 ring-[#32201A]'
                                : 'border-[#32201A]/12 opacity-65 hover:opacity-100'
                            }`}
                            title={m.ad}
                          >
                            <img
                              src={m.views[0].src}
                              alt={m.ad}
                              className="w-full h-full object-contain"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Active Model Specs & Actions */}
                  <div className="lg:col-span-5 bg-[#EFEBE6] border border-[#32201A]/14 p-6 sm:p-7 space-y-5">
                    <div className="flex items-start justify-between gap-4 border-b border-[#32201A]/10 pb-4">
                      <div>
                        <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#7A6C62]">
                          {currentVitrinModel.mal}
                        </p>
                        <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#32201A] mt-1">
                          {currentVitrinModel.ad}
                        </h3>
                      </div>
                      <p className="font-mono text-lg font-medium text-[#32201A] whitespace-nowrap">
                        {formatPrice(currentVitrinModel.fiyat)}
                      </p>
                    </div>

                    <p className="text-[15px] text-[#32201A]">{currentVitrinModel.ozet}</p>
                    <p className="text-[14px] text-[#5B4D45] leading-relaxed">
                      {currentVitrinModel.use}
                    </p>

                    <div className="grid grid-cols-2 gap-3 pt-1 text-xs border-t border-[#32201A]/10">
                      <div className="pt-3">
                        <span className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#7A6C62] block">
                          Yüz uyumu
                        </span>
                        <span className="text-[#32201A] font-medium mt-0.5 block">
                          {currentVitrinModel.yuz}
                        </span>
                      </div>
                      <div className="pt-3">
                        <span className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#7A6C62] block">
                          Ağırlık / Ölçü
                        </span>
                        <span className="font-mono text-[#32201A] mt-0.5 block">
                          {currentVitrinModel.weightGrams} g · {currentVitrinModel.dimensions}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => onOpenModel(currentVitrinModel.id)}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#32201A] text-[#EFEBE6] text-[12px] tracking-[0.12em] uppercase hover:bg-[#231711] transition-colors cursor-pointer"
                      >
                        <Box className="w-4 h-4" />
                        <span>3 boyutlu incele</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onAddToCart(currentVitrinModel, currentVitrinModel.defaultLens)
                        }
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 border border-[#32201A]/35 text-[#32201A] text-[12px] tracking-[0.12em] uppercase hover:bg-[#32201A]/6 transition-colors cursor-pointer"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        <span>Sepete ekle</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== SLIDE 3: SİZE UYGUN MODELİ BULUN ==================== */}
            {activeSlide === 'model-bul' && (
              <div className="w-full max-w-[1160px] space-y-6">
                <div className="space-y-1.5 border-b border-[#32201A]/12 pb-4">
                  <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#7A6C62]">
                    03 / 07 · YÜZ TİPİ REHBERİ
                  </p>
                  <h2 className="font-serif text-[clamp(1.9rem,3.4vw,2.85rem)] font-medium text-[#32201A] leading-tight">
                    Size uygun modeli bulun
                  </h2>
                  <p className="text-[15px] text-[#5B4D45]">
                    Yüz tipinizi seçin, ona yakışan modelleri birlikte gösterelim.
                  </p>
                </div>

                {/* 5 Face Shape Selector Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {FACE_SHAPES.map((face) => {
                    const active = face.id === selectedFace;
                    return (
                      <button
                        key={face.id}
                        type="button"
                        onClick={() => setSelectedFace(face.id)}
                        className={`flex flex-col items-center justify-center gap-2 py-4 px-3 border transition-all cursor-pointer ${
                          active
                            ? 'bg-[#32201A] text-[#EFEBE6] border-[#32201A]'
                            : 'bg-[#EFEBE6] text-[#32201A] border-[#32201A]/15 hover:border-[#32201A]/45'
                        }`}
                      >
                        <FaceShapeIcon id={face.id} className="w-8 h-9" />
                        <span className="text-sm font-medium tracking-[0.02em]">{face.ad}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected face insight */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 bg-[#EFEBE6] border border-[#32201A]/12 text-sm">
                  <p className="text-[#32201A]">
                    <span className="font-serif font-medium mr-2">{selectedFaceObj.ad} yüz:</span>
                    <span className="text-[#5B4D45]">{selectedFaceObj.desc}</span>
                  </p>
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A6C62] whitespace-nowrap">
                    {matchingModels.length} uygun model
                  </span>
                </div>

                {/* Matching Models Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {matchingModels.map((m) => (
                    <div
                      key={m.id}
                      className="group bg-[#EFEBE6] border border-[#32201A]/14 flex flex-col justify-between transition-colors hover:border-[#32201A]/45"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenModel(m.id)}
                        className="w-full text-left cursor-pointer"
                      >
                        <div className="aspect-[16/10] bg-white p-4 flex items-center justify-center border-b border-[#32201A]/10 overflow-hidden">
                          <img
                            src={m.views[0].src}
                            alt={m.ad}
                            className="w-[82%] h-[82%] object-contain transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="p-4 space-y-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <h3 className="font-serif text-lg font-medium text-[#32201A]">
                              {m.ad}
                            </h3>
                            <span className="font-mono text-sm text-[#32201A]">
                              {formatPrice(m.fiyat)}
                            </span>
                          </div>
                          <p className="text-xs text-[#7A6C62]">{m.ozet}</p>
                        </div>
                      </button>
                      <div className="px-4 pb-4 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenModel(m.id)}
                          className="flex-1 py-2 bg-[#32201A] text-[#EFEBE6] text-[11px] tracking-[0.12em] uppercase hover:bg-[#231711] transition-colors cursor-pointer"
                        >
                          3 boyutlu incele
                        </button>
                        <button
                          type="button"
                          onClick={() => onAddToCart(m, m.defaultLens)}
                          className="px-3 py-2 border border-[#32201A]/25 text-[#32201A] text-[11px] tracking-[0.1em] uppercase hover:bg-[#32201A]/8 transition-colors cursor-pointer"
                        >
                          Sepete ekle
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ==================== SLIDE 4: SATIN ALMA ==================== */}
            {activeSlide === 'satin-alma' && (
              <div className="w-full max-w-[1120px] space-y-9">
                <div className="space-y-2 border-b border-[#32201A]/12 pb-5">
                  <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#7A6C62]">
                    04 / 07 · SÜREÇ
                  </p>
                  <h2 className="font-serif text-[clamp(2rem,3.6vw,3rem)] font-medium text-[#32201A] leading-tight">
                    Satın alma, üç adımda
                  </h2>
                  <p className="text-[16px] text-[#5B4D45] max-w-2xl">
                    Siparişinizi sitemizden hazırlayın, kalanını mağazamızla birlikte tamamlayın.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {PURCHASE_STEPS.map((step, i) => (
                    <div
                      key={step.num}
                      className="relative bg-[#EFEBE6] border border-[#32201A]/14 p-7 flex flex-col justify-between min-h-[240px]"
                    >
                      <div className="flex items-center justify-between mb-6">
                        <span className="font-serif text-4xl font-medium text-[#32201A]">
                          {step.num}
                        </span>
                        <span className="font-mono text-[11px] tracking-[0.16em] text-[#7A6C62]">
                          ADIM 0{i + 1}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        <h3 className="font-serif text-xl font-medium text-[#32201A]">
                          {step.title}
                        </h3>
                        <p className="text-[14.5px] leading-relaxed text-[#5B4D45]">
                          {step.desc}
                        </p>
                      </div>

                      <div className="mt-6 h-px w-full bg-[#32201A]/12" />
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={onOpenCollection}
                    className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#32201A] text-[#EFEBE6] text-[13px] tracking-[0.12em] uppercase hover:bg-[#231711] transition-colors cursor-pointer"
                  >
                    <span>Koleksiyona git</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onOpenCart}
                    className="inline-flex items-center gap-2.5 px-7 py-3.5 border border-[#32201A]/35 text-[#32201A] text-[13px] tracking-[0.12em] uppercase hover:bg-[#32201A]/6 transition-colors cursor-pointer"
                  >
                    <span>Sepetim</span>
                  </button>
                </div>
              </div>
            )}

            {/* ==================== SLIDE 5: HİZMETLER ==================== */}
            {activeSlide === 'hizmetler' && (
              <div className="w-full max-w-[1160px] space-y-6">
                <div className="space-y-1.5 border-b border-[#32201A]/12 pb-4">
                  <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#7A6C62]">
                    05 / 07 · ATÖLYE & MUAYENE
                  </p>
                  <h2 className="font-serif text-[clamp(1.9rem,3.5vw,2.85rem)] font-medium text-[#32201A] leading-tight">
                    Hizmetler
                  </h2>
                  <p className="text-[15px] text-[#5B4D45]">
                    Gözlüğünüzü aldıktan sonra da yanınızdayız.
                  </p>
                </div>

                {/* Exact 4 Services Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {SERVICES.map((srv) => (
                    <div
                      key={srv.code}
                      className="bg-[#EFEBE6] border border-[#32201A]/14 p-5 sm:p-6 flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="font-serif text-xl font-medium text-[#32201A]">
                          {srv.title}
                        </h3>
                        <span className="font-mono text-[11px] tracking-[0.16em] text-[#9E6E46]">
                          {srv.code}
                        </span>
                      </div>
                      <p className="text-[14.5px] text-[#32201A] leading-relaxed">{srv.desc}</p>
                      <p className="text-xs text-[#7A6C62] pt-2 border-t border-[#32201A]/10">
                        {srv.detail}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Interactive Optical Lens Comparison Bar */}
                <div className="bg-[#32201A] text-[#EFEBE6] p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-mono tracking-[0.15em] uppercase text-[#C89564]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Optik Cam Karşılaştırması</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {LENS_OPTIONS.map((opt) => {
                        const active = selectedLensSpec === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setSelectedLensSpec(opt)}
                            className={`px-3 py-1.5 text-[11px] tracking-[0.06em] transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#EFEBE6] text-[#32201A] font-medium'
                                : 'bg-white/8 text-[#DBD5CF] hover:bg-white/15'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center pt-2 border-t border-white/12">
                    <div className="md:col-span-5">
                      <p className="text-sm text-[#EFEBE6] leading-relaxed">
                        {LENS_SPECS[selectedLensSpec].summary}
                      </p>
                    </div>
                    <div className="md:col-span-7 grid grid-cols-3 gap-3 text-center sm:text-left">
                      <div className="bg-white/6 px-3.5 py-2.5 border border-white/10">
                        <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#C89564]">
                          UV Koruma
                        </span>
                        <span className="font-mono text-sm text-[#EFEBE6]">
                          {LENS_SPECS[selectedLensSpec].uvProtection}
                        </span>
                      </div>
                      <div className="bg-white/6 px-3.5 py-2.5 border border-white/10">
                        <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#C89564]">
                          Mavi Işık Süzme
                        </span>
                        <span className="font-mono text-sm text-[#EFEBE6]">
                          {LENS_SPECS[selectedLensSpec].blueLightFilter}
                        </span>
                      </div>
                      <div className="bg-white/6 px-3.5 py-2.5 border border-white/10">
                        <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#C89564]">
                          Işık Geçirgenliği
                        </span>
                        <span className="font-mono text-sm text-[#EFEBE6]">
                          {LENS_SPECS[selectedLensSpec].lightTransmission}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== SLIDE 6: HAKKIMIZDA ==================== */}
            {activeSlide === 'hakkimizda' && (
              <div className="w-full max-w-[1060px] grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-7 space-y-6">
                  <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#7A6C62]">
                    06 / 07 · HAKKIMIZDA
                  </p>
                  <h2 className="font-serif text-[clamp(2.2rem,4.4vw,3.6rem)] font-medium text-[#32201A] leading-[1.1]">
                    A’dan Z’ye, her adımda.
                  </h2>
                  <div className="space-y-4 text-[16px] sm:text-[17.5px] leading-[1.75] text-[#4E4139] font-light max-w-[580px]">
                    <p>
                      Muayeneden çerçeve seçimine, cam üretiminden teslimata kadar süreci tek elden
                      yürütüyoruz.
                    </p>
                    <p>
                      Çalışkan adı bize işimizi anlatır: titiz ölçü, dikkatli montaj, düzenli takip.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#32201A]/15 max-w-[540px]">
                    <div>
                      <span className="font-serif text-2xl text-[#32201A] block">Titiz ölçü</span>
                      <span className="text-xs text-[#7A6C62]">Kişisel odak kalibrasyonu</span>
                    </div>
                    <div>
                      <span className="font-serif text-2xl text-[#32201A] block">Dikkatli montaj</span>
                      <span className="text-xs text-[#7A6C62]">Atölye hassasiyeti</span>
                    </div>
                    <div>
                      <span className="font-serif text-2xl text-[#32201A] block">Düzenli takip</span>
                      <span className="text-xs text-[#7A6C62]">Satış sonrası destek</span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="relative bg-[#EFEBE6] border border-[#32201A]/14 p-8 sm:p-10 space-y-6">
                    <img
                      src={LOGO_SRC}
                      alt="Çalışkan Optik"
                      className="w-40 h-40 mx-auto object-contain logo-blend"
                    />
                    <div className="border-t border-[#32201A]/12 pt-5 space-y-2.5 font-mono text-xs text-[#5B4D45]">
                      <div className="flex justify-between">
                        <span>A · MUAYENE</span>
                        <span className="text-[#32201A]">01</span>
                      </div>
                      <div className="flex justify-between">
                        <span>ÇERÇEVE SEÇİMİ</span>
                        <span className="text-[#32201A]">02</span>
                      </div>
                      <div className="flex justify-between">
                        <span>CAM ÜRETİMİ</span>
                        <span className="text-[#32201A]">03</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Z · TESLİMAT & TAKİP</span>
                        <span className="text-[#32201A]">04</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== SLIDE 7: İLETİŞİM & RANDEVU ==================== */}
            {activeSlide === 'iletisim' && (
              <div className="w-full max-w-[1140px] space-y-6">
                <div className="space-y-1.5 border-b border-[#32201A]/12 pb-4">
                  <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#7A6C62]">
                    07 / 07 · İLETİŞİM
                  </p>
                  <h2 className="font-serif text-[clamp(1.9rem,3.5vw,2.85rem)] font-medium text-[#32201A] leading-tight">
                    Randevu alın
                  </h2>
                  <p className="text-[15px] text-[#5B4D45]">
                    Randevu ile bekleme olmadan ilgilenelim. Randevusuz da gelebilirsiniz.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Form */}
                  <div className="lg:col-span-7 bg-[#EFEBE6] border border-[#32201A]/15 p-6 sm:p-7">
                    <form onSubmit={handleAppointmentSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="block space-y-1.5">
                          <span className="text-xs font-medium uppercase tracking-[0.1em] text-[#7A6C62]">
                            Ad soyad
                          </span>
                          <input
                            type="text"
                            required
                            value={apptName}
                            onChange={(e) => setApptName(e.target.value)}
                            placeholder="Adınız ve soyadınız"
                            className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#32201A]/20 text-sm text-[#32201A] focus:outline-none focus:border-[#32201A]"
                          />
                        </label>

                        <label className="block space-y-1.5">
                          <span className="text-xs font-medium uppercase tracking-[0.1em] text-[#7A6C62]">
                            Telefon
                          </span>
                          <input
                            type="tel"
                            required
                            value={apptPhone}
                            onChange={(e) => setApptPhone(e.target.value)}
                            placeholder="05XX XXX XX XX"
                            className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#32201A]/20 text-sm text-[#32201A] focus:outline-none focus:border-[#32201A]"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="block space-y-1.5">
                          <span className="text-xs font-medium uppercase tracking-[0.1em] text-[#7A6C62]">
                            Tercih edilen gün
                          </span>
                          <input
                            type="date"
                            min={todayStr}
                            value={apptDate}
                            onChange={(e) => setApptDate(e.target.value)}
                            className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#32201A]/20 text-sm text-[#32201A] focus:outline-none focus:border-[#32201A]"
                          />
                        </label>

                        <label className="block space-y-1.5">
                          <span className="text-xs font-medium uppercase tracking-[0.1em] text-[#7A6C62]">
                            Zaman
                          </span>
                          <select
                            value={apptTime}
                            onChange={(e) => setApptTime(e.target.value)}
                            className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#32201A]/20 text-sm text-[#32201A] focus:outline-none focus:border-[#32201A]"
                          >
                            <option value="Sabah">Sabah</option>
                            <option value="Öğle">Öğle</option>
                            <option value="Akşamüstü">Akşamüstü</option>
                          </select>
                        </label>
                      </div>

                      {apptError && <p className="text-xs text-[#9B2C2C]">{apptError}</p>}

                      <button
                        type="submit"
                        className="w-full sm:w-auto px-7 py-3.5 bg-[#32201A] text-[#EFEBE6] text-[12px] tracking-[0.12em] uppercase hover:bg-[#231711] transition-colors cursor-pointer"
                      >
                        Randevu talebini WhatsApp ile gönder
                      </button>
                    </form>

                    {apptSubmittedMsg && (
                      <div className="mt-5 p-4 bg-[#FAF7F2] border border-[#32201A]/25 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#32201A]">
                            <Check className="w-4 h-4 text-[#9E6E46]" />
                            Randevu mesajınız hazırlandı
                          </span>
                          <button
                            type="button"
                            onClick={handleCopyAppt}
                            className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.1em] text-[#7A6C62] hover:text-[#32201A] cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>{copiedAppt ? 'Kopyalandı' : 'Kopyala'}</span>
                          </button>
                        </div>
                        <pre className="text-xs whitespace-pre-wrap font-sans text-[#5B4D45] bg-[#EFEBE6] p-3 border border-[#32201A]/10">
                          {apptSubmittedMsg}
                        </pre>
                        <div className="flex flex-wrap gap-2.5">
                          <a
                            href={`https://wa.me/${CONTACT.phoneRaw}?text=${encodeURIComponent(apptSubmittedMsg)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-[#32201A] text-[#EFEBE6] text-[11px] tracking-[0.12em] uppercase hover:bg-[#231711]"
                          >
                            WhatsApp’ı aç
                          </a>
                          <a
                            href={`mailto:${CONTACT.email}?subject=${encodeURIComponent('Randevu Talebi - Çalışkan Optik')}&body=${encodeURIComponent(apptSubmittedMsg)}`}
                            className="inline-flex items-center gap-2 px-4 py-2 border border-[#32201A]/30 text-[#32201A] text-[11px] tracking-[0.12em] uppercase hover:bg-[#32201A]/6"
                          >
                            E-posta ile ilet
                          </a>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Contact Details Card */}
                  <div className="lg:col-span-5 bg-[#EFEBE6] border border-[#32201A]/15 p-6 sm:p-7 space-y-5">
                    <div className="space-y-4 divide-y divide-[#32201A]/10">
                      <div className="pb-3">
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A6C62]">
                          Adres
                        </p>
                        <p className="text-[15px] text-[#32201A] mt-1">{CONTACT.address}</p>
                      </div>

                      <div className="pt-3 pb-3">
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A6C62]">
                          Telefon
                        </p>
                        <a
                          href={CONTACT.phoneHref}
                          className="text-[15px] text-[#32201A] hover:underline underline-offset-4 mt-1 inline-block"
                        >
                          {CONTACT.phoneDisplay}
                        </a>
                      </div>

                      <div className="pt-3 pb-3">
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A6C62]">
                          E-posta
                        </p>
                        <a
                          href={`mailto:${CONTACT.email}`}
                          className="text-[15px] text-[#32201A] hover:underline underline-offset-4 mt-1 inline-block break-all"
                        >
                          {CONTACT.email}
                        </a>
                      </div>

                      <div className="pt-3">
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A6C62]">
                          Instagram
                        </p>
                        <a
                          href={CONTACT.instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[15px] text-[#32201A] hover:underline underline-offset-4 mt-1 inline-block"
                        >
                          {CONTACT.instagramHandle}
                        </a>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#32201A]/12 flex items-center justify-between text-xs text-[#7A6C62]">
                      <span>© 2026 {CONTACT.brand}</span>
                      <button
                        type="button"
                        onClick={() => navigateToIndex(0)}
                        className="font-mono uppercase tracking-[0.12em] text-[#32201A] hover:underline cursor-pointer"
                      >
                        Başa dön
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.section>
      </AnimatePresence>

      {/* Right-Edge Futuristic Slide Rail Navigation */}
      <aside
        aria-label="Slayt gezintisi"
        className="fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 z-30 hidden sm:flex flex-col items-end gap-2.5"
      >
        {SLIDES.map((s, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => navigateToIndex(idx)}
              className="group flex items-center gap-2.5 py-1 cursor-pointer focus-visible:outline-none"
              aria-label={`${s.index} ${s.label}`}
              aria-current={isActive ? 'step' : undefined}
            >
              <span
                className={`text-[10px] font-mono tracking-[0.14em] uppercase transition-all ${
                  isActive
                    ? 'opacity-100 text-[#32201A] translate-x-0'
                    : 'opacity-0 group-hover:opacity-100 text-[#7A6C62] translate-x-1 group-hover:translate-x-0'
                }`}
              >
                {s.label}
              </span>
              <span
                className={`block transition-all ${
                  isActive
                    ? 'w-6 h-[2px] bg-[#32201A]'
                    : 'w-2.5 h-[2px] bg-[#32201A]/28 group-hover:w-4 group-hover:bg-[#32201A]/65'
                }`}
              />
            </button>
          );
        })}
      </aside>

      {/* Slide 1 Scroll Cue */}
      {activeSlide === 'anasayfa' && (
        <button
          type="button"
          onClick={() => navigateToIndex(1)}
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-2 px-3.5 py-1.5 text-[11px] font-mono tracking-[0.18em] uppercase text-[#7A6C62] hover:text-[#32201A] transition-colors cursor-pointer"
        >
          <span>Kaydırın</span>
          <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
        </button>
      )}

      {/* Bottom Precision Slide Progress Bar */}
      <div className="fixed bottom-0 left-0 right-0 h-[3px] bg-[#32201A]/10 z-40">
        <div
          className="h-full bg-[#32201A] transition-all duration-500 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  );
}
