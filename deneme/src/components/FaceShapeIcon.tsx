import { FaceShapeId } from '../data/eyewear';

interface FaceShapeIconProps {
  id: FaceShapeId;
  className?: string;
}

export default function FaceShapeIcon({ id, className = 'w-8 h-9' }: FaceShapeIconProps) {
  return (
    <svg
      viewBox="0 0 44 52"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      className={className}
      aria-hidden="true"
    >
      {id === 'oval' && <ellipse cx="22" cy="26" rx="14" ry="20" />}
      {id === 'yuvarlak' && <circle cx="22" cy="26" r="16" />}
      {id === 'kare' && <rect x="8" y="8" width="28" height="36" rx="6" />}
      {id === 'kalp' && <path d="M8 18 C8 10 15 6 22 6 C29 6 36 10 36 18 C36 30 27 42 22 46 C17 42 8 30 8 18 Z" />}
      {id === 'uzun' && <ellipse cx="22" cy="26" rx="11" ry="22" />}
      {/* Subtle optical symmetry hairline */}
      <line x1="6" y1="22" x2="38" y2="22" strokeWidth="0.6" strokeDasharray="2 2" opacity="0.45" />
    </svg>
  );
}
