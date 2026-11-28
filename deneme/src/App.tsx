import { AnimatePresence, motion } from 'motion/react';
import { Check } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import CartPage, { CartItem } from './components/CartPage';
import CollectionPage from './components/CollectionPage';
import ModelDetailPage from './components/ModelDetailPage';
import Navbar, { ActiveRoute } from './components/Navbar';
import SlideDeck from './components/SlideDeck';
import {
  EyewearModel,
  LENS_OPTIONS,
  LensOption,
  MODELS,
  SLIDES,
  SlideId,
  getModelById,
} from './data/eyewear';

const CART_STORAGE_KEY = 'ck-cart';

function parseHashToRoute(): ActiveRoute {
  const raw = window.location.hash.replace(/^#/, '').trim();
  if (!raw || raw === 'anasayfa') return { type: 'deck', slide: 'anasayfa' };
  if (raw === 'koleksiyon') return { type: 'koleksiyon' };
  if (raw === 'sepet') return { type: 'sepet' };
  if (raw.startsWith('model-')) {
    const id = raw.slice('model-'.length);
    if (getModelById(id)) return { type: 'model', id };
  }
  const matchingSlide = SLIDES.find((s) => s.id === raw);
  if (matchingSlide) return { type: 'deck', slide: matchingSlide.id };
  return { type: 'deck', slide: 'anasayfa' };
}

function routeToHash(route: ActiveRoute): string {
  if (route.type === 'deck') return `#${route.slide}`;
  if (route.type === 'koleksiyon') return '#koleksiyon';
  if (route.type === 'sepet') return '#sepet';
  return `#model-${route.id}`;
}

function loadCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is CartItem =>
          item &&
          typeof item.modelId === 'string' &&
          !!getModelById(item.modelId) &&
          typeof item.lens === 'string' &&
          (LENS_OPTIONS as string[]).includes(item.lens) &&
          typeof item.quantity === 'number' &&
          Number.isFinite(item.quantity) &&
          item.quantity > 0,
      )
      .map((item) => ({ ...item, quantity: Math.min(10, Math.floor(item.quantity)) }))
      .filter((item) => item.quantity > 0);
  } catch {
    return [];
  }
}

export default function App() {
  const [route, setRoute] = useState<ActiveRoute>(() => parseHashToRoute());
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [toast, setToast] = useState<{ message: string; id: number } | null>(null);
  const toastSeq = useRef(0);

  // Sync cart to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  // Listen for browser back/forward hash changes
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashToRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next: ActiveRoute) => {
    setRoute(next);
    const nextHash = routeToHash(next);
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    if (next.type !== 'deck') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  const showToast = useCallback((message: string) => {
    toastSeq.current += 1;
    setToast({ message, id: toastSeq.current });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  const handleAddToCart = useCallback(
    (model: EyewearModel, lens: LensOption, quantity = 1) => {
      setCart((prev) => {
        const idx = prev.findIndex((item) => item.modelId === model.id && item.lens === lens);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: Math.min(10, updated[idx].quantity + quantity),
          };
          return updated;
        }
        return [...prev, { modelId: model.id, lens, quantity }];
      });
      showToast(`${model.ad} (${lens}) sepete eklendi.`);
    },
    [showToast],
  );

  const handleBuyNow = useCallback(
    (model: EyewearModel, lens: LensOption, quantity = 1) => {
      handleAddToCart(model, lens, quantity);
      navigate({ type: 'sepet' });
    },
    [handleAddToCart, navigate],
  );

  const handleUpdateQty = useCallback((index: number, delta: number) => {
    setCart((prev) => {
      const next = [...prev];
      const current = next[index];
      if (!current) return prev;
      const qty = current.quantity + delta;
      if (qty <= 0) {
        next.splice(index, 1);
      } else {
        next[index] = { ...current, quantity: Math.min(10, qty) };
      }
      return next;
    });
  }, []);

  const handleRemoveItem = useCallback((index: number) => {
    setCart((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
    showToast('Sepet temizlendi.');
  }, [showToast]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const goSlide = useCallback((slide: SlideId) => navigate({ type: 'deck', slide }), [navigate]);
  const goCollection = useCallback(() => navigate({ type: 'koleksiyon' }), [navigate]);
  const goCart = useCallback(() => navigate({ type: 'sepet' }), [navigate]);
  const openModel = useCallback((id: string) => navigate({ type: 'model', id }), [navigate]);

  const activeModel =
    route.type === 'model' ? getModelById(route.id) ?? MODELS[0] : MODELS[0];

  return (
    <div className="min-h-screen bg-[#DBD5CF] text-[#32201A]">
      <Navbar
        route={route}
        cartCount={cartCount}
        onGoSlide={goSlide}
        onGoCollection={goCollection}
        onGoCart={goCart}
      />

      <AnimatePresence mode="wait">
        {route.type === 'deck' && (
          <motion.div
            key="deck-shell"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
          >
            <SlideDeck
              activeSlide={route.slide}
              onChangeSlide={goSlide}
              onOpenModel={openModel}
              onOpenCollection={goCollection}
              onOpenCart={goCart}
              onAddToCart={(m, lens) => handleAddToCart(m, lens, 1)}
            />
          </motion.div>
        )}

        {route.type === 'koleksiyon' && (
          <motion.div
            key="koleksiyon-view"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <CollectionPage
              onOpenModel={openModel}
              onAddToCart={(m, lens) => handleAddToCart(m, lens, 1)}
              onGoSlide={goSlide}
              onGoCollection={goCollection}
              onGoCart={goCart}
            />
          </motion.div>
        )}

        {route.type === 'model' && (
          <motion.div
            key={`model-${activeModel.id}`}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <ModelDetailPage
              model={activeModel}
              onOpenModel={openModel}
              onGoSlide={goSlide}
              onGoCollection={goCollection}
              onGoCart={goCart}
              onAddToCart={handleAddToCart}
              onBuyNow={handleBuyNow}
            />
          </motion.div>
        )}

        {route.type === 'sepet' && (
          <motion.div
            key="sepet-view"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <CartPage
              items={cart}
              onUpdateQty={handleUpdateQty}
              onRemoveItem={handleRemoveItem}
              onClearCart={handleClearCart}
              onOpenModel={openModel}
              onGoSlide={goSlide}
              onGoCollection={goCollection}
              onGoCart={goCart}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Non-blocking Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            transition={{ duration: 0.22 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 bg-[#32201A] text-[#EFEBE6] px-4 py-3 text-xs tracking-[0.04em] shadow-lg border border-[#C89564]/35"
          >
            <Check className="w-4 h-4 text-[#C89564]" />
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
