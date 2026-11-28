import {
  ArrowLeft,
  ArrowRight,
  Box,
  Camera,
  Check,
  Minus,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  CONTACT,
  EyewearModel,
  LENS_OPTIONS,
  LENS_SPECS,
  LensOption,
  MODELS,
  SlideId,
  formatPrice,
} from '../data/eyewear';
import Eyewear3DViewer from './Eyewear3DViewer';
import Footer from './Footer';
import PhotoSpin360Viewer from './PhotoSpin360Viewer';

interface ModelDetailPageProps {
  model: EyewearModel;
  onOpenModel: (id: string) => void;
  onGoSlide: (slide: SlideId) => void;
  onGoCollection: () => void;
  onGoCart: () => void;
  onAddToCart: (model: EyewearModel, lens: LensOption, quantity: number) => void;
  onBuyNow: (model: EyewearModel, lens: LensOption, quantity: number) => void;
}

export default function ModelDetailPage({
  model,
  onOpenModel,
  onGoSlide,
  onGoCollection,
  onGoCart,
  onAddToCart,
  onBuyNow,
}: ModelDetailPageProps) {
  const [viewMode, setViewMode] = useState<'3d' | '360'>('3d');
  const [selectedFinishIdx, setSelectedFinishIdx] = useState(0);
  const [selectedLens, setSelectedLens] = useState<LensOption>(model.defaultLens);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedFinishIdx(0);
    setSelectedLens(model.defaultLens);
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [model.id, model.defaultLens]);

  const activeFinish = model.finishes[selectedFinishIdx] ?? model.finishes[0];
  const activeLensSpec = LENS_SPECS[selectedLens];

  const currentIndex = MODELS.findIndex((m) => m.id === model.id);
  const prevModel = MODELS[(currentIndex - 1 + MODELS.length) % MODELS.length];
  const nextModel = MODELS[(currentIndex + 1) % MODELS.length];
  const relatedModels = MODELS.filter((m) => m.id !== model.id).slice(0, 3);

  return (
    <div className="min-h-screen pt-16 bg-[#DBD5CF] optical-grid-subtle flex flex-col justify-between">
      <main className="max-w-[1220px] w-full mx-auto px-5 sm:px-8 py-8 sm:py-12 space-y-12">
        {/* Breadcrumb */}
        <nav
          aria-label="Sayfa yolu"
          className="flex flex-wrap items-center gap-2 text-xs font-mono tracking-[0.12em] uppercase text-[#7A6C62]"
        >
          <button
            type="button"
            onClick={() => onGoSlide('anasayfa')}
            className="hover:text-[#32201A] cursor-pointer"
          >
            Ana sayfa
          </button>
          <span>/</span>
          <button
            type="button"
            onClick={onGoCollection}
            className="hover:text-[#32201A] cursor-pointer"
          >
            Koleksiyon
          </button>
          <span>/</span>
          <span className="text-[#32201A]">{model.ad}</span>
        </nav>

        {/* Primary 2-column Inspection & Purchase Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 cols: Dual-mode 3D / 360° Inspector */}
          <div className="lg:col-span-7 space-y-4">
            {/* Mode Switcher */}
            <div className="flex items-center justify-between gap-3 bg-[#EFEBE6] border border-[#32201A]/15 p-1.5">
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 text-xs tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                  viewMode === '3d'
                    ? 'bg-[#32201A] text-[#EFEBE6]'
                    : 'text-[#7A6C62] hover:text-[#32201A]'
                }`}
              >
                <Box className="w-4 h-4" />
                <span>3B Etkileşimli Model</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('360')}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 text-xs tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                  viewMode === '360'
                    ? 'bg-[#32201A] text-[#EFEBE6]'
                    : 'text-[#7A6C62] hover:text-[#32201A]'
                }`}
              >
                <Camera className="w-4 h-4" />
                <span>360° Stüdyo Çekimi</span>
              </button>
            </div>

            {viewMode === '3d' ? (
              <Eyewear3DViewer
                model={model}
                finish={activeFinish}
                lensOption={selectedLens}
              />
            ) : (
              <PhotoSpin360Viewer model={model} />
            )}

            {/* 3D Surface Finish Swatches */}
            <div className="bg-[#EFEBE6] border border-[#32201A]/14 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A6C62] block">
                  3B Yüzey & Kaplama Önizlemesi
                </span>
                <span className="text-sm font-medium text-[#32201A]">{activeFinish.name}</span>
              </div>
              <div className="flex items-center gap-2.5">
                {model.finishes.map((fin, idx) => {
                  const selected = idx === selectedFinishIdx;
                  return (
                    <button
                      key={fin.id}
                      type="button"
                      onClick={() => {
                        setSelectedFinishIdx(idx);
                        setViewMode('3d');
                      }}
                      title={fin.name}
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-transform cursor-pointer ${
                        selected
                          ? 'border-[#32201A] scale-110'
                          : 'border-[#32201A]/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: fin.swatch }}
                    >
                      {selected && (
                        <Check className="w-3.5 h-3.5 text-[#EFEBE6] drop-shadow" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 5 cols: Details & Order Configuration */}
          <div className="lg:col-span-5 bg-[#EFEBE6] border border-[#32201A]/15 p-6 sm:p-8 space-y-6">
            <div className="space-y-2 border-b border-[#32201A]/12 pb-5">
              <div className="flex items-center justify-between text-xs font-mono tracking-[0.14em] uppercase text-[#7A6C62]">
                <span>{model.code}</span>
                <span>{model.dimensions}</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#32201A]">
                {model.ad}
              </h1>
              <p className="font-mono text-2xl font-medium text-[#32201A] pt-1">
                {formatPrice(model.fiyat)}
              </p>
            </div>

            <div className="space-y-2 text-[15px] leading-relaxed text-[#4E4139]">
              <p className="text-[#32201A] font-medium">{model.ozet}</p>
              <p>{model.use}</p>
            </div>

            {/* Key Specs */}
            <dl className="grid grid-cols-2 gap-4 py-4 border-y border-[#32201A]/12 text-sm">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A6C62]">
                  Yüz tipi
                </dt>
                <dd className="text-[#32201A] font-medium mt-0.5">{model.yuz}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A6C62]">
                  Malzeme
                </dt>
                <dd className="text-[#32201A] font-medium mt-0.5">{model.mal}</dd>
              </div>
            </dl>

            {/* Cam seçimi */}
            <div className="space-y-3">
              <label className="block space-y-1.5">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A6C62]">
                  Cam seçimi
                </span>
                <select
                  value={selectedLens}
                  onChange={(e) => setSelectedLens(e.target.value as LensOption)}
                  className="w-full px-3.5 py-3 bg-[#FAF7F2] border border-[#32201A]/25 text-sm text-[#32201A] focus:outline-none focus:border-[#32201A]"
                >
                  {LENS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>

              {/* Live Optical Lens Spec Strip */}
              <div className="bg-[#FAF7F2] border border-[#32201A]/12 p-3.5 space-y-2">
                <p className="text-xs text-[#5B4D45] leading-relaxed">
                  {activeLensSpec.summary}
                </p>
                <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] font-mono">
                  <div>
                    <span className="text-[#7A6C62] block text-[9px] uppercase">UV</span>
                    <span className="text-[#32201A]">{activeLensSpec.uvProtection}</span>
                  </div>
                  <div>
                    <span className="text-[#7A6C62] block text-[9px] uppercase">Mavi Işık</span>
                    <span className="text-[#32201A]">{activeLensSpec.blueLightFilter}</span>
                  </div>
                  <div>
                    <span className="text-[#7A6C62] block text-[9px] uppercase">Geçirgenlik</span>
                    <span className="text-[#32201A]">{activeLensSpec.lightTransmission}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quantity & CTA Buttons */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A6C62]">
                  Adet
                </span>
                <div className="inline-flex items-center border border-[#32201A]/25 bg-[#FAF7F2]">
                  <button
                    type="button"
                    aria-label="Adeti azalt"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 flex items-center justify-center text-[#32201A] hover:bg-[#32201A]/8 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center font-mono text-sm text-[#32201A]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Adeti artır"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    className="w-9 h-9 flex items-center justify-center text-[#32201A] hover:bg-[#32201A]/8 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onBuyNow(model, selectedLens, quantity)}
                  className="py-3.5 px-5 bg-[#32201A] text-[#EFEBE6] text-xs tracking-[0.14em] uppercase hover:bg-[#231711] transition-colors cursor-pointer"
                >
                  Hemen satın al
                </button>
                <button
                  type="button"
                  onClick={() => onAddToCart(model, selectedLens, quantity)}
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-5 border border-[#32201A]/35 text-[#32201A] text-xs tracking-[0.14em] uppercase hover:bg-[#32201A]/8 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Sepete ekle</span>
                </button>
              </div>
            </div>

            {/* Trust strip matching sample design */}
            <div className="grid grid-cols-3 gap-2 pt-4 border-t border-[#32201A]/12 text-[11px] text-[#5B4D45] text-center">
              <div className="bg-[#FAF7F2] py-2.5 px-2 border border-[#32201A]/10">
                Mağazada deneyin
              </div>
              <div className="bg-[#FAF7F2] py-2.5 px-2 border border-[#32201A]/10">
                Cam ölçümü
              </div>
              <div className="bg-[#FAF7F2] py-2.5 px-2 border border-[#32201A]/10">
                Hızlı sipariş
              </div>
            </div>

            <div className="text-xs text-[#7A6C62] flex flex-wrap items-center justify-between gap-2 pt-1">
              <span>Sorunuz mu var?</span>
              <div className="flex items-center gap-4">
                <a
                  href={CONTACT.phoneHref}
                  className="text-[#32201A] hover:underline underline-offset-4"
                >
                  {CONTACT.phoneDisplay}
                </a>
                <a
                  href={`https://wa.me/${CONTACT.phoneRaw}?text=${encodeURIComponent(`Merhaba, ${model.ad} modeli (${selectedLens}) hakkında bilgi almak istiyorum.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#32201A] hover:underline underline-offset-4"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Prev / Next Model Navigation */}
        <div className="flex items-center justify-between gap-4 border-y border-[#32201A]/15 py-5">
          <button
            type="button"
            onClick={() => onOpenModel(prevModel.id)}
            className="inline-flex items-center gap-2.5 text-sm text-[#32201A] hover:opacity-75 transition-opacity cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-left">
              <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A6C62]">
                Önceki model
              </span>
              <span className="font-serif text-base">{prevModel.ad}</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModel(nextModel.id)}
            className="inline-flex items-center gap-2.5 text-sm text-[#32201A] hover:opacity-75 transition-opacity cursor-pointer"
          >
            <span className="text-right">
              <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A6C62]">
                Sonraki model
              </span>
              <span className="font-serif text-base">{nextModel.ad}</span>
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Related Models */}
        <section className="space-y-5">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-2xl font-medium text-[#32201A]">Diğer modeller</h2>
            <button
              type="button"
              onClick={onGoCollection}
              className="text-xs font-mono uppercase tracking-[0.14em] text-[#7A6C62] hover:text-[#32201A] cursor-pointer"
            >
              Tümünü gör
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {relatedModels.map((rm) => (
              <button
                key={rm.id}
                type="button"
                onClick={() => onOpenModel(rm.id)}
                className="group text-left bg-[#EFEBE6] border border-[#32201A]/14 hover:border-[#32201A]/45 transition-colors cursor-pointer"
              >
                <div className="aspect-[16/10] bg-white p-5 flex items-center justify-center border-b border-[#32201A]/10">
                  <img
                    src={rm.views[0].src}
                    alt={rm.ad}
                    className="w-[82%] h-[82%] object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 flex items-baseline justify-between gap-2">
                  <span className="font-serif text-lg text-[#32201A]">{rm.ad}</span>
                  <span className="font-mono text-sm text-[#32201A]">
                    {formatPrice(rm.fiyat)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>

      <Footer
        onGoSlide={onGoSlide}
        onGoCollection={onGoCollection}
        onGoCart={onGoCart}
      />
    </div>
  );
}
