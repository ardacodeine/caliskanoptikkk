import { ArrowLeft, Check, Copy, Minus, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import {
  CONTACT,
  LensOption,
  SlideId,
  formatPrice,
  getModelById,
  isValidPhone,
} from '../data/eyewear';
import Footer from './Footer';

export interface CartItem {
  modelId: string;
  lens: LensOption;
  quantity: number;
}

interface CartPageProps {
  items: CartItem[];
  onUpdateQty: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
  onOpenModel: (id: string) => void;
  onGoSlide: (slide: SlideId) => void;
  onGoCollection: () => void;
  onGoCart: () => void;
}

export default function CartPage({
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOpenModel,
  onGoSlide,
  onGoCollection,
  onGoCart,
}: CartPageProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [delivery, setDelivery] = useState<'Mağazadan teslim' | 'Kargo'>('Mağazadan teslim');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [orderSummary, setOrderSummary] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const enrichedItems = items
    .map((item, idx) => {
      const model = getModelById(item.modelId);
      if (!model) return null;
      return { ...item, idx, model, lineTotal: model.fiyat * item.quantity };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const total = enrichedItems.reduce((sum, item) => sum + item.lineTotal, 0);

  const buildOrderMessage = () => {
    const lines = [
      'Merhaba Çalışkan Optik, yeni sipariş talebim:',
      '',
      ...enrichedItems.map(
        (it) =>
          `- ${it.model.ad} (${it.lens}) x${it.quantity} — ${formatPrice(it.lineTotal)}`,
      ),
      '',
      `Toplam: ${formatPrice(total)}`,
      `Ad soyad: ${name.trim()}`,
      `Telefon: ${phone.trim()}`,
      `Teslimat: ${delivery}`,
      delivery === 'Kargo' ? `Adres: ${address.trim() || 'Belirtilmedi'}` : '',
      note.trim() ? `Not: ${note.trim()}` : '',
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handlePrepareOrder = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError('Lütfen ad soyad ve telefon bilginizi girin.');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Lütfen geçerli bir telefon numarası girin (örn. 05XX XXX XX XX).');
      return;
    }
    if (delivery === 'Kargo' && !address.trim()) {
      setError('Kargo teslimatı için lütfen adres bilginizi yazın.');
      return;
    }
    setError('');
    setOrderSummary(buildOrderMessage());
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!orderSummary) return;
    try {
      await navigator.clipboard.writeText(orderSummary);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen pt-16 bg-[#DBD5CF] optical-grid-subtle flex flex-col justify-between">
      <main className="max-w-[1160px] w-full mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-8">
        <div className="space-y-3 border-b border-[#32201A]/15 pb-6">
          <button
            type="button"
            onClick={onGoCollection}
            className="inline-flex items-center gap-2 text-xs font-mono tracking-[0.14em] uppercase text-[#7A6C62] hover:text-[#32201A] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Koleksiyona dön</span>
          </button>

          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h1 className="font-serif text-[clamp(2rem,3.8vw,3.1rem)] font-medium text-[#32201A]">
              Sepet
            </h1>
            {enrichedItems.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="text-xs font-mono uppercase tracking-[0.12em] text-[#7A6C62] hover:text-[#32201A] cursor-pointer"
              >
                Sepeti temizle
              </button>
            )}
          </div>
        </div>

        {enrichedItems.length === 0 ? (
          <div className="bg-[#EFEBE6] border border-[#32201A]/14 p-12 text-center space-y-5">
            <p className="font-serif text-2xl text-[#32201A]">Sepetiniz şu an boş.</p>
            <p className="text-sm text-[#5B4D45] max-w-md mx-auto">
              Koleksiyondan dilediğiniz çerçeveyi 3 boyutlu inceleyip cam seçimiyle sepetinize
              ekleyebilirsiniz.
            </p>
            <button
              type="button"
              onClick={onGoCollection}
              className="px-7 py-3.5 bg-[#32201A] text-[#EFEBE6] text-xs tracking-[0.14em] uppercase hover:bg-[#231711] transition-colors cursor-pointer"
            >
              Koleksiyonu incele
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-7 space-y-3">
              {enrichedItems.map((item) => (
                <div
                  key={`${item.modelId}-${item.lens}-${item.idx}`}
                  className="bg-[#EFEBE6] border border-[#32201A]/14 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  <button
                    type="button"
                    onClick={() => onOpenModel(item.model.id)}
                    className="w-full sm:w-28 aspect-[16/10] bg-white border border-[#32201A]/10 p-2.5 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <img
                      src={item.model.views[0].src}
                      alt={item.model.ad}
                      className="w-full h-full object-contain"
                    />
                  </button>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenModel(item.model.id)}
                        className="font-serif text-xl font-medium text-[#32201A] hover:underline underline-offset-4 text-left cursor-pointer"
                      >
                        {item.model.ad}
                      </button>
                      <span className="font-mono text-base font-medium text-[#32201A] whitespace-nowrap">
                        {formatPrice(item.lineTotal)}
                      </span>
                    </div>
                    <p className="text-xs text-[#7A6C62]">{item.lens}</p>
                    <p className="font-mono text-[11px] text-[#7A6C62]">
                      Birim: {formatPrice(item.model.fiyat)}
                    </p>

                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center border border-[#32201A]/20 bg-[#FAF7F2]">
                        <button
                          type="button"
                          aria-label="Azalt"
                          onClick={() => onUpdateQty(item.idx, -1)}
                          className="w-8 h-8 flex items-center justify-center text-[#32201A] hover:bg-[#32201A]/8 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs text-[#32201A]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Artır"
                          onClick={() => onUpdateQty(item.idx, 1)}
                          className="w-8 h-8 flex items-center justify-center text-[#32201A] hover:bg-[#32201A]/8 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.idx)}
                        className="inline-flex items-center gap-1 text-xs text-[#7A6C62] hover:text-[#32201A] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Kaldır</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="bg-[#EFEBE6] border border-[#32201A]/15 p-5 flex items-baseline justify-between">
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#7A6C62]">
                  Genel toplam
                </span>
                <span className="font-mono text-2xl font-medium text-[#32201A]">
                  {formatPrice(total)}
                </span>
              </div>
            </div>

            {/* Order Submission Form */}
            <div className="lg:col-span-5 bg-[#EFEBE6] border border-[#32201A]/15 p-6 sm:p-7 space-y-5">
              <div className="border-b border-[#32201A]/12 pb-3">
                <h2 className="font-serif text-2xl font-medium text-[#32201A]">
                  Siparişi tamamlayın
                </h2>
                <p className="text-xs text-[#7A6C62] mt-1">
                  Siparişinizi WhatsApp veya e-posta ile iletin; mağazamız onay için sizi arar.
                </p>
              </div>

              <form onSubmit={handlePrepareOrder} className="space-y-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium uppercase tracking-[0.1em] text-[#7A6C62]">
                    Ad soyad
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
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
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="05XX XXX XX XX"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#32201A]/20 text-sm text-[#32201A] focus:outline-none focus:border-[#32201A]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium uppercase tracking-[0.1em] text-[#7A6C62]">
                    Teslimat
                  </span>
                  <select
                    value={delivery}
                    onChange={(e) =>
                      setDelivery(e.target.value as 'Mağazadan teslim' | 'Kargo')
                    }
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#32201A]/20 text-sm text-[#32201A] focus:outline-none focus:border-[#32201A]"
                  >
                    <option value="Mağazadan teslim">Mağazadan teslim</option>
                    <option value="Kargo">Kargo</option>
                  </select>
                </label>

                {delivery === 'Kargo' && (
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium uppercase tracking-[0.1em] text-[#7A6C62]">
                      Adres
                    </span>
                    <textarea
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Teslimat adresiniz"
                      className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#32201A]/20 text-sm text-[#32201A] focus:outline-none focus:border-[#32201A]"
                    />
                  </label>
                )}

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium uppercase tracking-[0.1em] text-[#7A6C62]">
                    Not (isteğe bağlı)
                  </span>
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Reçete veya çerçeve notunuz"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#32201A]/20 text-sm text-[#32201A] focus:outline-none focus:border-[#32201A]"
                  />
                </label>

                {error && <p className="text-xs text-[#9B2C2C]">{error}</p>}

                <button
                  type="submit"
                  className="w-full py-3.5 px-5 bg-[#32201A] text-[#EFEBE6] text-xs tracking-[0.14em] uppercase hover:bg-[#231711] transition-colors cursor-pointer"
                >
                  Siparişi WhatsApp ile gönder
                </button>
              </form>

              {orderSummary && (
                <div className="p-4 bg-[#FAF7F2] border border-[#32201A]/25 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#32201A]">
                      <Check className="w-4 h-4 text-[#9E6E46]" />
                      Sipariş özetiniz hazır
                    </span>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.1em] text-[#7A6C62] hover:text-[#32201A] cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copied ? 'Kopyalandı' : 'Kopyala'}</span>
                    </button>
                  </div>
                  <pre className="text-xs whitespace-pre-wrap font-sans text-[#5B4D45] bg-[#EFEBE6] p-3 border border-[#32201A]/10">
                    {orderSummary}
                  </pre>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <a
                      href={`https://wa.me/${CONTACT.phoneRaw}?text=${encodeURIComponent(orderSummary)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-center py-2.5 px-3 bg-[#32201A] text-[#EFEBE6] text-[11px] tracking-[0.12em] uppercase hover:bg-[#231711]"
                    >
                      WhatsApp’ı aç
                    </a>
                    <a
                      href={`mailto:${CONTACT.email}?subject=${encodeURIComponent('Yeni Sipariş - Çalışkan Optik')}&body=${encodeURIComponent(orderSummary)}`}
                      className="text-center py-2.5 px-3 border border-[#32201A]/30 text-[#32201A] text-[11px] tracking-[0.12em] uppercase hover:bg-[#32201A]/6"
                    >
                      E-posta ile gönder
                    </a>
                  </div>
                </div>
              )}
            </div>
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
