import { useState } from 'react';
import { Material } from '../types/buildwise';

interface MaterialVisualProps {
  material: Material;
  className?: string;
}

export function MaterialVisual({ material, className = '' }: MaterialVisualProps) {
  const [imgError, setImgError] = useState(false);

  if (material.visualVariant === 'photo' && material.imageUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#F7F5EE] ${className}`}>
        <img
          src={material.imageUrl}
          alt={material.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-[#F8F6EE] p-5 ${className}`}
      aria-label={material.name}
    >
      <CustomStudioIllustration variant={material.visualVariant} />
    </div>
  );
}

function CustomStudioIllustration({
  variant,
}: {
  variant: Material['visualVariant'];
}) {
  switch (variant) {
    case 'bua-cement':
      return (
        <svg viewBox="0 0 240 180" className="h-full w-full max-h-44" fill="none">
          <rect x="38" y="138" width="164" height="12" rx="3" fill="#D5C4A1" />
          <rect x="52" y="150" width="18" height="10" rx="2" fill="#B8A37E" />
          <rect x="111" y="150" width="18" height="10" rx="2" fill="#B8A37E" />
          <rect x="170" y="150" width="18" height="10" rx="2" fill="#B8A37E" />
          <rect x="48" y="84" width="144" height="54" rx="10" fill="#E8D8BE" stroke="#C5B08E" strokeWidth="2" />
          <rect x="64" y="84" width="112" height="54" fill="#FDFBF7" />
          <rect x="64" y="96" width="112" height="16" fill="#F47745" />
          <text x="120" y="108" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700" fontFamily="sans-serif">50KG CEM II</text>
          <text x="120" y="128" textAnchor="middle" fill="#292D32" fontSize="9" fontWeight="600" fontFamily="sans-serif">PORTLAND LIMESTONE</text>
          <rect x="52" y="34" width="136" height="50" rx="10" fill="#EFE2CB" stroke="#C5B08E" strokeWidth="2" />
          <rect x="68" y="34" width="104" height="50" fill="#FFFFFF" />
          <rect x="68" y="45" width="104" height="15" fill="#F47745" />
          <text x="120" y="56" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700" fontFamily="sans-serif">BUA GRADE 42.5R</text>
          <text x="120" y="74" textAnchor="middle" fill="#5A626E" fontSize="8.5" fontWeight="600" fontFamily="sans-serif">STRUCTURAL CEMENT</text>
        </svg>
      );

    case 'lafarge-cement':
      return (
        <svg viewBox="0 0 240 180" className="h-full w-full max-h-44" fill="none">
          <ellipse cx="120" cy="148" rx="74" ry="10" fill="#E2DFD5" />
          <rect x="50" y="80" width="140" height="58" rx="10" fill="#E9EFEA" stroke="#9DBBAE" strokeWidth="2" />
          <rect x="66" y="80" width="108" height="58" fill="#FFFFFF" />
          <rect x="66" y="92" width="108" height="18" fill="#38A875" />
          <text x="120" y="104" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="800" fontFamily="sans-serif">ELEPHANT 50KG</text>
          <text x="120" y="126" textAnchor="middle" fill="#292D32" fontSize="8.5" fontWeight="600" fontFamily="sans-serif">LAFARGE SUPASET</text>
          <rect x="54" y="30" width="132" height="50" rx="10" fill="#E2EDE6" stroke="#9DBBAE" strokeWidth="2" />
          <rect x="70" y="30" width="100" height="50" fill="#FFFFFF" />
          <rect x="70" y="40" width="100" height="16" fill="#267B54" />
          <text x="120" y="51" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">LAFARGE 42.5N</text>
          <text x="120" y="70" textAnchor="middle" fill="#525866" fontSize="8" fontWeight="600" fontFamily="sans-serif">PORTLAND CEMENT</text>
        </svg>
      );

    case 'block-6inch':
      return (
        <svg viewBox="0 0 240 180" className="h-full w-full max-h-44" fill="none">
          <ellipse cx="120" cy="150" rx="76" ry="10" fill="#E4E0D6" />
          {/* 6-inch sleeker hollow block isometric */}
          <rect x="48" y="88" width="144" height="52" rx="4" fill="#9EA4AC" stroke="#7A818B" strokeWidth="2" />
          <polygon points="48,88 76,68 206,68 192,88" fill="#B8BEC6" stroke="#7A818B" strokeWidth="2" />
          <polygon points="192,88 206,68 206,120 192,140" fill="#7D848D" stroke="#646B73" strokeWidth="2" />
          <polygon points="74,82 90,72 122,72 108,82" fill="#5D646D" />
          <polygon points="134,82 148,72 180,72 166,82" fill="#5D646D" />
          <rect x="74" y="102" width="92" height="22" rx="4" fill="#292D32" />
          <text x="120" y="116" textAnchor="middle" fill="#F6C945" fontSize="8.5" fontWeight="700" fontFamily="monospace">6-INCH PARTITION</text>
        </svg>
      );

    case 'rebar-16mm':
      return (
        <svg viewBox="0 0 240 180" className="h-full w-full max-h-44" fill="none">
          <ellipse cx="120" cy="148" rx="82" ry="10" fill="#E3E1D8" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(0, ${i * 18})`}>
              <rect x="28" y="54" width="184" height="12" rx="6" fill="#4B525C" stroke="#292D32" strokeWidth="1.5" />
              {[44, 64, 84, 104, 124, 144, 164, 184].map((rx) => (
                <line key={rx} x1={rx} y1="54" x2={rx + 4} y2="66" stroke="#9AA1AB" strokeWidth="2" />
              ))}
            </g>
          ))}
          <rect x="74" y="128" width="92" height="20" rx="4" fill="#292D32" />
          <text x="120" y="141" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="700" fontFamily="monospace">Y16 · 16MM × 12M</text>
        </svg>
      );

    case 'cable-reel':
      return (
        <svg viewBox="0 0 240 180" className="h-full w-full max-h-44" fill="none">
          <ellipse cx="120" cy="148" rx="68" ry="10" fill="#E5E0D5" />
          <circle cx="120" cy="90" r="56" fill="#F6C945" stroke="#292D32" strokeWidth="2.5" />
          <circle cx="120" cy="90" r="44" fill="#292D32" />
          <circle cx="120" cy="90" r="36" fill="#D95338" />
          <circle cx="120" cy="90" r="28" fill="#F47745" />
          <circle cx="120" cy="90" r="18" fill="#FFFDF7" stroke="#292D32" strokeWidth="2" />
          <path d="M168 122C184 128 196 138 202 146" stroke="#D95338" strokeWidth="6" strokeLinecap="round" />
          <path d="M202 146L212 151" stroke="#C87533" strokeWidth="3.5" strokeLinecap="round" />
          <text x="120" y="93" textAnchor="middle" fill="#292D32" fontSize="8.5" fontWeight="700" fontFamily="monospace">2.5mm</text>
        </svg>
      );

    case 'upvc-pipe':
      return (
        <svg viewBox="0 0 240 180" className="h-full w-full max-h-44" fill="none">
          <ellipse cx="120" cy="148" rx="76" ry="9" fill="#E4E1D8" />
          <rect x="34" y="102" width="166" height="32" rx="6" fill="#E8EEF5" stroke="#9BB5D1" strokeWidth="2" />
          <rect x="172" y="98" width="28" height="40" rx="4" fill="#D4E2F1" stroke="#7A9EC4" strokeWidth="2" />
          <ellipse cx="200" cy="118" rx="7" ry="19" fill="#4D91E8" fillOpacity="0.28" stroke="#7A9EC4" strokeWidth="2" />
          <rect x="44" y="56" width="154" height="32" rx="6" fill="#FFFFFF" stroke="#9BB5D1" strokeWidth="2" />
          <rect x="44" y="65" width="120" height="5" fill="#4D91E8" fillOpacity="0.35" />
          <rect x="170" y="52" width="28" height="40" rx="4" fill="#EBF2FA" stroke="#7A9EC4" strokeWidth="2" />
          <ellipse cx="198" cy="72" rx="7" ry="19" fill="#4D91E8" fillOpacity="0.28" stroke="#7A9EC4" strokeWidth="2" />
          <text x="108" y="81" textAnchor="middle" fill="#35587E" fontSize="8" fontWeight="700" fontFamily="monospace">75MM HEAVY uPVC</text>
        </svg>
      );

    case 'paint-bucket':
      return (
        <svg viewBox="0 0 240 180" className="h-full w-full max-h-44" fill="none">
          <ellipse cx="120" cy="150" rx="58" ry="10" fill="#E5DFD2" />
          <path d="M68 56H172L162 144H78L68 56Z" fill="#FFFFFF" stroke="#CBD2D9" strokeWidth="2" />
          <rect x="64" y="44" width="112" height="14" rx="4" fill="#4D91E8" />
          <rect x="74" y="76" width="92" height="44" rx="4" fill="#FEF6DC" />
          <rect x="74" y="76" width="92" height="14" fill="#F6C945" />
          <text x="120" y="86" textAnchor="middle" fill="#292D32" fontSize="8.5" fontWeight="800" fontFamily="sans-serif">WEATHERSHIELD</text>
          <text x="120" y="106" textAnchor="middle" fill="#292D32" fontSize="11" fontWeight="700" fontFamily="monospace">20 LITRES</text>
          <path d="M68 58C68 24 172 24 172 58" stroke="#7B8490" strokeWidth="2.5" fill="none" />
          <circle cx="152" cy="130" r="8" fill="#38A875" />
        </svg>
      );

    case 'sharp-sand':
      return (
        <svg viewBox="0 0 240 180" className="h-full w-full max-h-44" fill="none">
          <ellipse cx="120" cy="146" rx="88" ry="14" fill="#E7DEC9" />
          <path d="M36 144C56 96 86 52 120 46C154 52 184 96 204 144H36Z" fill="#E5B974" />
          <path d="M120 46C154 52 184 96 204 144H120V46Z" fill="#D3A258" />
          <circle cx="92" cy="112" r="2.5" fill="#B5833B" />
          <circle cx="106" cy="94" r="2" fill="#B5833B" />
          <circle cx="136" cy="108" r="2.5" fill="#9E6E2B" />
          <circle cx="152" cy="126" r="2" fill="#9E6E2B" />
          <circle cx="78" cy="128" r="2" fill="#B5833B" />
          <rect x="76" y="132" width="88" height="20" rx="4" fill="#292D32" />
          <text x="120" y="145" textAnchor="middle" fill="#FFFDF7" fontSize="8.5" fontWeight="700" fontFamily="monospace">20-TON SHARP SAND</text>
        </svg>
      );

    case 'granite-stone':
      return (
        <svg viewBox="0 0 240 180" className="h-full w-full max-h-44" fill="none">
          <ellipse cx="120" cy="146" rx="86" ry="14" fill="#E3E3E0" />
          <path d="M40 142L78 72L116 54L162 76L200 142H40Z" fill="#7D848D" />
          <path d="M116 54L162 76L200 142H118L116 54Z" fill="#5D646D" />
          <polygon points="88,108 104,94 114,112 96,118" fill="#A5ACB5" />
          <polygon points="124,96 142,88 150,108 128,112" fill="#8C939D" />
          <polygon points="64,130 82,118 92,134 68,138" fill="#9BA2AC" />
          <polygon points="146,124 166,114 176,134 150,136" fill="#464C54" />
          <rect x="72" y="132" width="96" height="20" rx="4" fill="#292D32" />
          <text x="120" y="145" textAnchor="middle" fill="#F6C945" fontSize="8.5" fontWeight="700" fontFamily="monospace">3/4" CRUSHED GRANITE</text>
        </svg>
      );

    case 'security-door':
      return (
        <svg viewBox="0 0 240 180" className="h-full w-full max-h-44" fill="none">
          <ellipse cx="120" cy="156" rx="54" ry="8" fill="#E4DFD4" />
          <rect x="76" y="22" width="88" height="132" rx="4" fill="#292D32" />
          <rect x="84" y="30" width="72" height="122" rx="2" fill="#4F3829" stroke="#7A5A43" strokeWidth="2" />
          <rect x="94" y="42" width="52" height="40" rx="2" fill="#614533" stroke="#8C684E" strokeWidth="1.5" />
          <rect x="94" y="94" width="52" height="44" rx="2" fill="#614533" stroke="#8C684E" strokeWidth="1.5" />
          <circle cx="120" cy="60" r="3.5" fill="#F6C945" />
          <rect x="142" y="88" width="8" height="18" rx="2" fill="#D9DFE6" />
          <rect x="136" y="93" width="12" height="4" rx="1" fill="#F6C945" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 240 180" className="h-full w-full max-h-44" fill="none">
          <rect x="48" y="44" width="144" height="92" rx="12" fill="#EAE6DA" />
          <rect x="68" y="64" width="104" height="52" rx="6" fill="#FFFFFF" />
          <circle cx="120" cy="90" r="16" fill="#F6C945" />
        </svg>
      );
  }
}
