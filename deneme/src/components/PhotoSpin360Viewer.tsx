import { useEffect, useRef, useState } from 'react';
import { EyewearModel } from '../data/eyewear';

interface PhotoSpin360ViewerProps {
  model: EyewearModel;
}

const ANGLE_BUTTONS = [
  { label: 'Önden', idx: 0 },
  { label: 'Çapraz', idx: 1 },
  { label: 'Yandan', idx: 2 },
  { label: 'Arkadan', idx: 3 },
  { label: 'Üstten', idx: 6 },
];

export default function PhotoSpin360Viewer({ model }: PhotoSpin360ViewerProps) {
  const [viewIndex, setViewIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStartX = useRef(0);
  const dragStartIdx = useRef(0);

  // Reset angle when switching model
  useEffect(() => {
    setViewIndex(0);
  }, [model.id]);

  // Preload all 6 angles smoothly
  useEffect(() => {
    model.views.forEach((v) => {
      const img = new Image();
      img.src = v.src;
    });
  }, [model.id, model.views]);

  const activeView = model.views[viewIndex] ?? model.views[0];
  const spinLength = 6; // first 6 are turntable angles; index 6 is top view

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    dragStartX.current = e.clientX;
    dragStartIdx.current = viewIndex === 6 ? 0 : viewIndex;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartX.current;
    const steps = Math.round(dx / 55);
    const next = (((dragStartIdx.current + steps) % spinLength) + spinLength) % spinLength;
    setViewIndex(next);
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setViewIndex((prev) => ((prev === 6 ? 0 : prev) + 1) % spinLength);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setViewIndex((prev) => (((prev === 6 ? 0 : prev) - 1 + spinLength) % spinLength));
    }
  };

  return (
    <div className="relative flex flex-col w-full bg-[#FBF9F6] border border-[#32201A]/15">
      {/* Top technical readout */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#32201A]/10 text-[11px] font-mono tracking-[0.14em] uppercase text-[#7A6C62]">
        <span>{model.code} · 360° STÜDYO ÇEKİMİ</span>
        <span>
          {activeView.label} · {viewIndex === 6 ? 'ÜST' : `${activeView.deg}°`}
        </span>
      </div>

      {/* Turntable canvas */}
      <div
        role="region"
        tabIndex={0}
        aria-label={`${model.ad} 360 derece fotoğraf görünümü`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className={`relative aspect-[4/3] sm:aspect-[16/11] w-full flex items-center justify-center overflow-hidden bg-white select-none outline-none focus-visible:ring-2 focus-visible:ring-[#32201A] ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 left-3 w-3 h-3 border-t border-l border-[#32201A]/20"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-3 w-3 h-3 border-t border-r border-[#32201A]/20"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-3 w-3 h-3 border-b border-l border-[#32201A]/20"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-3 w-3 h-3 border-b border-r border-[#32201A]/20"
        />

        <img
          src={activeView.src}
          alt={`${model.ad} — ${activeView.label}`}
          draggable={false}
          className="w-[88%] h-[88%] object-contain transition-transform duration-200 ease-out pointer-events-none"
          style={{
            transform: activeView.flip ? 'scaleX(-1)' : 'none',
          }}
        />

        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#EFEBE6] border border-[#32201A]/15 text-[11px] tracking-[0.06em] text-[#7A6C62]">
          Sürükleyerek çevirin · Yön tuşları
        </div>
      </div>

      {/* Angle bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 border-t border-[#32201A]/10 bg-[#F6F2ED]">
        <div className="flex flex-wrap items-center gap-1">
          {ANGLE_BUTTONS.map((btn) => {
            const active =
              btn.idx === viewIndex ||
              (btn.idx === 1 && viewIndex === 5) ||
              (btn.idx === 2 && viewIndex === 4);
            return (
              <button
                key={btn.label}
                type="button"
                onClick={() => setViewIndex(btn.idx)}
                className={`px-2.5 py-1.5 text-[11px] tracking-[0.08em] uppercase transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#32201A] text-[#EFEBE6]'
                    : 'text-[#7A6C62] hover:text-[#32201A] hover:bg-[#32201A]/6'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-[11px] tracking-[0.12em] text-[#7A6C62] pr-1">
          {viewIndex + 1} / {model.views.length}
        </span>
      </div>
    </div>
  );
}
