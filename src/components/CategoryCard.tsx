import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Construction,
  DoorOpen,
  Droplets,
  Grid3X3,
  Hammer,
  Home,
  Layers,
  LayoutGrid,
  PaintBucket,
  Zap,
} from 'lucide-react';
import { useBuildwise } from '../context/BuildwiseContext';
import { MaterialCategory } from '../types/buildwise';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  Layers,
  Grid3X3,
  Construction,
  Home,
  Droplets,
  Zap,
  PaintBucket,
  LayoutGrid,
  DoorOpen,
  Hammer,
};

export function CategoryCard({ category }: { category: MaterialCategory }) {
  const { materials } = useBuildwise();
  const Icon = ICON_MAP[category.iconName] ?? Layers;
  const actualCount = materials.filter(
    (m) => m.categorySlug === category.slug
  ).length;

  return (
    <Link
      to={`/materials?category=${category.slug}`}
      style={{ backgroundColor: category.pastelBg }}
      className="group flex flex-col justify-between rounded-2xl border border-black/5 p-5 transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4D91E8]"
    >
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-xs">
            <Icon className="h-5 w-5" style={{ color: category.accentColor }} />
          </div>
          <span className="text-xs font-medium text-[#5A626E] tabular-nums">
            {actualCount} {actualCount === 1 ? 'listing' : 'listings'}
          </span>
        </div>
        <h3 className="font-display text-base font-bold text-[#292D32] leading-snug">
          {category.name}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[#525866]">
          {category.shortDescription}
        </p>
      </div>

      <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#292D32] group-hover:text-[#F47745] transition-colors">
        <span>Browse materials</span>
        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}
