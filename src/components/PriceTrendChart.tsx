import { useMemo, useState } from 'react';
import { PricePoint } from '../types/buildwise';
import { formatNaira } from '../utils/formatters';

interface PriceTrendChartProps {
  points: PricePoint[];
  height?: number;
}

export function PriceTrendChart({ points, height = 240 }: PriceTrendChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const chartData = useMemo(() => {
    if (points.length === 0) return null;
    const width = 640;
    const padLeft = 64;
    const padRight = 24;
    const padTop = 24;
    const padBottom = 34;

    const prices = points.map((p) => p.price);
    const minRaw = Math.min(...prices);
    const maxRaw = Math.max(...prices);
    const spread = maxRaw - minRaw || minRaw * 0.1 || 1000;
    const minVal = Math.max(0, minRaw - spread * 0.25);
    const maxVal = maxRaw + spread * 0.25;

    const innerW = width - padLeft - padRight;
    const innerH = height - padTop - padBottom;

    const coords = points.map((p, idx) => {
      const x =
        points.length === 1
          ? padLeft + innerW / 2
          : padLeft + (idx / (points.length - 1)) * innerW;
      const y =
        padTop + innerH - ((p.price - minVal) / (maxVal - minVal || 1)) * innerH;
      return { ...p, x, y };
    });

    const linePath = coords
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');

    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(
      padTop + innerH
    ).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`;

    const firstPrice = points[0].price;
    const lastPrice = points[points.length - 1].price;
    const isUp = lastPrice > firstPrice;
    const strokeColor = isUp ? '#F47745' : '#38A875';

    const yTicks = [0, 0.5, 1].map((t) => {
      const value = minVal + (maxVal - minVal) * (1 - t);
      const y = padTop + innerH * t;
      return { value, y };
    });

    return {
      width,
      height,
      padLeft,
      padTop,
      innerH,
      coords,
      linePath,
      areaPath,
      strokeColor,
      yTicks,
    };
  }, [points, height]);

  if (!chartData) {
    return (
      <div className="flex h-52 items-center justify-center rounded-xl border border-[#EAE5DA] bg-[#FFFDF7] text-sm text-[#5A626E]">
        No price history available for this selection.
      </div>
    );
  }

  const activePoint =
    hoveredIndex !== null ? chartData.coords[hoveredIndex] : null;

  return (
    <div className="relative w-full select-none">
      <svg
        viewBox={`0 0 ${chartData.width} ${chartData.height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Indicative historical material price chart"
      >
        <defs>
          <linearGradient id="bwAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={chartData.strokeColor} stopOpacity="0.18" />
            <stop offset="100%" stopColor={chartData.strokeColor} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal Gridlines & Y Labels */}
        {chartData.yTicks.map((tick, idx) => (
          <g key={idx}>
            <line
              x1={chartData.padLeft}
              y1={tick.y}
              x2={chartData.width - 24}
              y2={tick.y}
              stroke="#EAE5DA"
              strokeDasharray="4 4"
            />
            <text
              x={chartData.padLeft - 10}
              y={tick.y + 4}
              textAnchor="end"
              fill="#6C7480"
              fontSize="11"
              className="font-mono tabular-nums"
            >
              {formatNaira(tick.value)}
            </text>
          </g>
        ))}

        {/* Area & Line */}
        <path d={chartData.areaPath} fill="url(#bwAreaGrad)" />
        <path
          d={chartData.linePath}
          fill="none"
          stroke={chartData.strokeColor}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Interactive Points & X Labels */}
        {chartData.coords.map((pt, idx) => {
          const isHovered = hoveredIndex === idx;
          return (
            <g
              key={pt.date}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {isHovered && (
                <line
                  x1={pt.x}
                  y1={chartData.padTop}
                  x2={pt.x}
                  y2={chartData.padTop + chartData.innerH}
                  stroke="#CBD2D9"
                  strokeWidth="1"
                />
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isHovered ? 6 : 4}
                fill="#FFFFFF"
                stroke={chartData.strokeColor}
                strokeWidth={isHovered ? 3 : 2.5}
              />
              {/* Invisible generous hit target */}
              <circle cx={pt.x} cy={pt.y} r="18" fill="transparent" />
              <text
                x={pt.x}
                y={chartData.height - 8}
                textAnchor="middle"
                fill={isHovered ? '#292D32' : '#6C7480'}
                fontSize="11"
                fontWeight={isHovered ? 600 : 500}
              >
                {pt.label}
              </text>
            </g>
          );
        })}

        {/* Tooltip */}
        {activePoint && (
          <g
            transform={`translate(${Math.min(
              Math.max(activePoint.x - 58, chartData.padLeft),
              chartData.width - 135
            )}, ${Math.max(activePoint.y - 46, 4)})`}
          >
            <rect
              width="116"
              height="36"
              rx="8"
              fill="#292D32"
            />
            <text
              x="58"
              y="15"
              textAnchor="middle"
              fill="#CBD2D9"
              fontSize="9.5"
            >
              {activePoint.label} 2026
            </text>
            <text
              x="58"
              y="29"
              textAnchor="middle"
              fill="#F6C945"
              fontSize="11.5"
              fontWeight="700"
              className="font-mono tabular-nums"
            >
              {formatNaira(activePoint.price)}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
