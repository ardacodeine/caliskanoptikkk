import { ArrowLeft, Box, ShoppingBag } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  EyewearModel,
  FACE_SHAPES,
  FaceShapeId,
  LensOption,
  MODELS,
  SlideId,
  formatPrice,
} from '../data/eyewear';
import Footer from './Footer';

interface CollectionPageProps {
  onOpenModel: (id: string) => void;
  onAddToCart: (model: EyewearModel, lens: LensOption) => void;
  onGoSlide: (slide: SlideId) => void;
  onGoCollection: () => void;
  onGoCart: () => void;
}

type MaterialFilter = 'tumu' | 'metal' | 'asetat' | 'karma';

export default function CollectionPage({
  onOpenModel,
  onAddToCart,
  onGoSlide,
  onGoCollection,
  onGoCart,
}: CollectionPageProps) {
  const [materialFilter, setMaterialFilter] = useState<MaterialFilter>('tumu');
  const [faceFilter, setFaceFilter] = useState<FaceShapeId | 'tumu'>('tumu');

  const filteredModels = useMemo(() => {
    return MODELS.filter((m) => {
      if (materialFilter !== 'tumu' && m.category !== materialFilter) return false;
      if (faceFilter !== 'tumu') {
        const key = FACE_SHAPES.find((f) => f.id === faceFilter)?.key ?? faceFilter;
        if (!m.yuz.toLocaleLowerCase('tr-TR').includes(key)) return false;
      }
      return true;
    });
  }, [materialFilter, faceFilter]);

  return (
    <div className="min-h-screen pt-16 bg-[#DBD5CF] optical-grid-subtle flex flex-col justify-between">
      <main className="max-w-[1200px] w-full mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
        {/* Top Header */}
        <div className="space-y-4 border-b border-[#32201A]/15 pb-7">
          <button
            type="button"
            onClick={() => onGoSlide('anasayfa')}
            className="inline-flex items-center gap-2 text-xs font-mono tracking-[0.14em] uppercase text-[#7A6C62] hover:text-[#32201A] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Ana sayfaya dön</span>
          </button>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-[clamp(2.2rem,4vw,3.3rem)] font-medium text-[#32201A] leading-tight">
                Koleksiyon
              </h1>
              <p className="text-[16px] text-[#5B4D45] mt-1.5">
                Her model mağazamızda denenebilir ve yüz hatlarınıza göre önerilir.
              </p>
            </div>
            <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#7A6C62]">
              {filteredModels.length} / {MODELS.length} MODEL GÖSTERİLİYOR
            </p>
          </div>
        </div>

        {/* Precision Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#EFEBE6] border border-[#32201A]/14 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A6C62] mr-1">
              Malzeme:
            </span>
            {(
              [
                ['tumu', 'Tümü'],
                ['metal', 'Metal'],
                ['asetat', 'Asetat'],
                ['karma', 'Asetat & Metal'],
              ] as [MaterialFilter, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setMaterialFilter(val)}
                className={`px-3 py-1.5 text-xs tracking-[0.06em] transition-colors cursor-pointer ${
                  materialFilter === val
                    ? 'bg-[#32201A] text-[#EFEBE6]'
                    : 'text-[#32201A] hover:bg-[#32201A]/8'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A6C62] mr-1">
              Yüz tipi:
            </span>
            <button
              type="button"
              onClick={() => setFaceFilter('tumu')}
              className={`px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                faceFilter === 'tumu'
                  ? 'bg-[#32201A] text-[#EFEBE6]'
                  : 'text-[#32201A] hover:bg-[#32201A]/8'
              }`}
            >
              Tümü
            </button>
            {FACE_SHAPES.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFaceFilter(f.id)}
                className={`px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                  faceFilter === f.id
                    ? 'bg-[#32201A] text-[#EFEBE6]'
                    : 'text-[#32201A] hover:bg-[#32201A]/8'
                }`}
              >
                {f.ad}
              </button>
            ))}
          </div>
        </div>

        {/* Architectural Model Grid */}
        {filteredModels.length === 0 ? (
          <div className="bg-[#EFEBE6] border border-[#32201A]/14 p-12 text-center space-y-4">
            <p className="font-serif text-xl text-[#32201A]">
              Bu filtre kombinasyonuna uygun model bulunamadı.
            </p>
            <button
              type="button"
              onClick={() => {
                setMaterialFilter('tumu');
                setFaceFilter('tumu');
              }}
              className="px-5 py-2.5 bg-[#32201A] text-[#EFEBE6] text-xs uppercase tracking-[0.12em] cursor-pointer"
            >
              Filtreleri sıfırla
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredModels.map((m) => (
              <article
                key={m.id}
                className="group bg-[#EFEBE6] border border-[#32201A]/14 flex flex-col justify-between transition-colors hover:border-[#32201A]/50"
              >
                <div>
                  {/* Image stage */}
                  <button
                    type="button"
                    onClick={() => onOpenModel(m.id)}
                    className="relative w-full aspect-[16/11] bg-white border-b border-[#32201A]/10 p-6 flex items-center justify-center overflow-hidden cursor-pointer"
                  >
                    <span className="absolute top-3 left-3.5 font-mono text-[10px] tracking-[0.16em] text-[#7A6C62]">
                      {m.code}
                    </span>
                    <span className="absolute top-3 right-3.5 font-mono text-[10px] tracking-[0.12em] text-[#7A6C62]">
                      {m.weightGrams}G
                    </span>
                    <img
                      src={m.views[0].src}
                      alt={m.ad}
                      className="w-[86%] h-[86%] object-contain transition-transform duration-300 ease-out group-hover:scale-105"
                    />
                  </button>

                  {/* Copy & Specs */}
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h2 className="font-serif text-[21px] font-medium text-[#32201A]">
                        <button
                          type="button"
                          onClick={() => onOpenModel(m.id)}
                          className="text-left hover:underline underline-offset-4 cursor-pointer"
                        >
                          {m.ad}
                        </button>
                      </h2>
                      <span className="font-mono text-[15px] font-medium text-[#32201A] whitespace-nowrap">
                        {formatPrice(m.fiyat)}
                      </span>
                    </div>

                    <p className="text-sm text-[#4E4139]">{m.ozet}</p>

                    <div className="pt-2 border-t border-[#32201A]/10 flex items-center justify-between text-xs text-[#7A6C62]">
                      <span>{m.yuz}</span>
                      <span>{m.mal}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="px-5 pb-5 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenModel(m.id)}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 bg-[#32201A] text-[#EFEBE6] text-[11px] tracking-[0.12em] uppercase hover:bg-[#231711] transition-colors cursor-pointer"
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>3 boyutlu incele</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddToCart(m, m.defaultLens)}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 border border-[#32201A]/30 text-[#32201A] text-[11px] tracking-[0.1em] uppercase hover:bg-[#32201A]/8 transition-colors cursor-pointer"
                    title="Sepete ekle"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Ekle</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <Footer
        onGoSlide={onGoSlide}
        onGoCollection={onGoCollection}
        onGoCart={onGoCart}
      />
    </div>
  );
}
