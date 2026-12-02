import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { Material } from '../types/buildwise';

interface MaterialVisualProps {
  material: Material;
  className?: string;
  compact?: boolean;
}

export function MaterialVisual({
  material,
  className = '',
  compact = false,
}: MaterialVisualProps) {
  const [imgError, setImgError] = useState(false);

  const altText =
    material.imageAlt ??
    `${material.name} — ${material.brand} (${material.specification})`;

  if (material.visualVariant === 'photo' && material.imageUrl && !imgError) {
    const isContain = material.imageFit === 'contain';
    return (
      <div
        className={`relative overflow-hidden ${
          isContain ? 'bg-white' : 'bg-[#F7F5EE]'
        } ${className}`}
      >
        <img
          src={material.imageUrl}
          alt={altText}
          loading="lazy"
          onError={() => setImgError(true)}
          className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.03] ${
            isContain
              ? compact
                ? 'object-contain p-1'
                : 'object-contain p-3'
              : 'object-cover'
          }`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden bg-[#F7F4EC] text-center ${
        compact ? 'p-2' : 'p-5'
      } ${className}`}
      role="img"
      aria-label={`${material.name} — genuine product image unavailable`}
    >
      <div
        className={`flex items-center justify-center rounded-xl border border-[#E5DFD2] bg-white text-[#7A818D] ${
          compact ? 'h-8 w-8' : 'h-12 w-12'
        }`}
      >
        <ImageOff className={compact ? 'h-4 w-4' : 'h-5 w-5'} />
      </div>
      {!compact && (
        <div className="mt-3 max-w-[200px]">
          <p className="text-xs font-semibold text-[#292D32] line-clamp-1">
            {material.brand}
          </p>
          <p className="mt-0.5 text-[11px] leading-snug text-[#6C7480]">
            Genuine product photo pending verification
          </p>
        </div>
      )}
    </div>
  );
}
