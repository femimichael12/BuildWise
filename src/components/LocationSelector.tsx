import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, MapPin } from 'lucide-react';
import {
  NIGERIAN_STATES,
  SelectedLocation,
  getAreasForLga,
  getLgasForState,
} from '../data/nigeriaLocations';

interface LocationSelectorProps {
  value: SelectedLocation;
  onChange: (next: SelectedLocation) => void;
  variant?: 'navbar' | 'field';
  labelPrefix?: string;
}

type OpenMenu = 'state' | 'lga' | 'area' | null;

interface DropdownCoords {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
}

export function LocationSelector({
  value,
  onChange,
  variant = 'field',
  labelPrefix = 'Deliver to:',
}: LocationSelectorProps) {
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [coords, setCoords] = useState<DropdownCoords | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const stateBtnRef = useRef<HTMLButtonElement>(null);
  const lgaBtnRef = useRef<HTMLButtonElement>(null);
  const areaBtnRef = useRef<HTMLButtonElement>(null);

  const lgasForCurrentState = useMemo(
    () => (value.state ? getLgasForState(value.state) : []),
    [value.state]
  );

  const areasForCurrentLga = useMemo(
    () =>
      value.state && value.lga ? getAreasForLga(value.state, value.lga) : [],
    [value.state, value.lga]
  );

  const shortStateLabel = value.state.startsWith('Federal Capital Territory')
    ? 'FCT Abuja'
    : value.state;

  const computeCoords = useCallback((menu: OpenMenu): DropdownCoords | null => {
    if (!menu) return null;
    const btn =
      menu === 'state'
        ? stateBtnRef.current
        : menu === 'lga'
        ? lgaBtnRef.current
        : areaBtnRef.current;

    if (!btn) return null;
    const rect = btn.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const edgePad = 12;

    const desiredWidth = Math.max(rect.width, vw < 640 ? 240 : 230);
    const width = Math.min(desiredWidth, vw - edgePad * 2);
    const left = Math.max(edgePad, Math.min(rect.left, vw - width - edgePad));

    const spaceBelow = vh - rect.bottom - edgePad;
    const spaceAbove = rect.top - edgePad;

    if (spaceBelow >= 190 || spaceBelow >= spaceAbove) {
      return {
        top: rect.bottom + 6,
        left,
        width,
        maxHeight: Math.min(296, Math.max(150, spaceBelow)),
      };
    }

    return {
      bottom: vh - rect.top + 6,
      left,
      width,
      maxHeight: Math.min(296, Math.max(150, spaceAbove)),
    };
  }, []);

  const toggleMenu = (menu: Exclude<OpenMenu, null>) => {
    if (openMenu === menu) {
      setOpenMenu(null);
      return;
    }
    setCoords(computeCoords(menu));
    setOpenMenu(menu);
  };

  useEffect(() => {
    if (!openMenu) return;

    const update = () => {
      setCoords(computeCoords(openMenu));
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current?.contains(target) ||
        dropdownRef.current?.contains(target)
      ) {
        return;
      }
      setOpenMenu(null);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
      }
    };

    const handleScroll = (e: Event) => {
      if (dropdownRef.current?.contains(e.target as Node)) {
        return;
      }
      update();
    };

    window.addEventListener('resize', update);
    window.addEventListener('scroll', handleScroll, true);
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', handleScroll, true);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu, computeCoords]);

  const isNavbar = variant === 'navbar';

  const triggerBase = isNavbar
    ? 'inline-flex h-9 items-center justify-between gap-1 rounded-xl border bg-white px-2.5 text-xs font-medium text-[#292D32] transition-colors cursor-pointer'
    : 'inline-flex h-11 items-center justify-between gap-1.5 rounded-xl border bg-[#FFFDF7] px-3 text-sm font-medium text-[#292D32] hover:bg-white transition-colors cursor-pointer';

  const getBorderClass = (active: boolean) =>
    active
      ? 'border-[#4D91E8] bg-white ring-2 ring-[#4D91E8]/15'
      : 'border-[#DFD9CC] hover:border-[#C9C1B0]';

  return (
    <>
      <div
        ref={containerRef}
        className={
          isNavbar
            ? 'flex flex-wrap items-center gap-1.5'
            : 'flex flex-wrap items-center gap-2 w-full'
        }
      >
        {isNavbar && labelPrefix && (
          <span className="hidden 2xl:inline text-xs font-medium text-[#6C7480] whitespace-nowrap">
            {labelPrefix}
          </span>
        )}

        {/* Level 1: State / FCT Dropdown Trigger */}
        <button
          ref={stateBtnRef}
          type="button"
          onClick={() => toggleMenu('state')}
          aria-haspopup="listbox"
          aria-expanded={openMenu === 'state'}
          aria-label={`Select state, currently ${value.state}`}
          className={`${triggerBase} ${getBorderClass(openMenu === 'state')} ${
            isNavbar
              ? 'max-w-[138px]'
              : 'flex-1 min-w-[125px]'
          }`}
        >
          <span className="flex items-center gap-1.5 min-w-0">
            <MapPin
              className={`${
                isNavbar ? 'h-3.5 w-3.5' : 'h-4 w-4'
              } text-[#F47745] shrink-0`}
            />
            <span className="font-semibold truncate">{shortStateLabel}</span>
          </span>
          <ChevronDown
            className={`${
              isNavbar ? 'h-3.5 w-3.5' : 'h-4 w-4'
            } text-[#6C7480] shrink-0 transition-transform ${
              openMenu === 'state' ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* Level 2: LGA Dropdown Trigger (shown after a state is selected) */}
        {value.state && lgasForCurrentState.length > 0 && (
          <button
            ref={lgaBtnRef}
            type="button"
            onClick={() => toggleMenu('lga')}
            aria-haspopup="listbox"
            aria-expanded={openMenu === 'lga'}
            aria-label={`Select Local Government Area, currently ${
              value.lga ?? 'All LGAs'
            }`}
            className={`${triggerBase} ${getBorderClass(openMenu === 'lga')} ${
              isNavbar
                ? 'max-w-[140px]'
                : 'flex-1 min-w-[125px]'
            }`}
          >
            <span
              className={`truncate ${
                value.lga ? 'font-semibold text-[#292D32]' : 'text-[#5A626E]'
              }`}
            >
              {value.lga ?? 'Select LGA'}
            </span>
            <ChevronDown
              className={`${
                isNavbar ? 'h-3.5 w-3.5' : 'h-4 w-4'
              } text-[#6C7480] shrink-0 transition-transform ${
                openMenu === 'lga' ? 'rotate-180' : ''
              }`}
            />
          </button>
        )}

        {/* Level 3: Area / Neighbourhood Dropdown Trigger (shown only when relevant) */}
        {value.state && value.lga && areasForCurrentLga.length > 0 && (
          <button
            ref={areaBtnRef}
            type="button"
            onClick={() => toggleMenu('area')}
            aria-haspopup="listbox"
            aria-expanded={openMenu === 'area'}
            aria-label={`Select area or neighbourhood, currently ${
              value.area ?? 'All areas'
            }`}
            className={`${triggerBase} ${getBorderClass(openMenu === 'area')} ${
              isNavbar
                ? 'max-w-[132px]'
                : 'flex-1 min-w-[120px]'
            }`}
          >
            <span
              className={`truncate ${
                value.area ? 'font-semibold text-[#292D32]' : 'text-[#5A626E]'
              }`}
            >
              {value.area ?? 'Select Area'}
            </span>
            <ChevronDown
              className={`${
                isNavbar ? 'h-3.5 w-3.5' : 'h-4 w-4'
              } text-[#6C7480] shrink-0 transition-transform ${
                openMenu === 'area' ? 'rotate-180' : ''
              }`}
            />
          </button>
        )}
      </div>

      {/* Compact Viewport-Safe Dropdown List */}
      {openMenu &&
        coords &&
        createPortal(
          <div
            ref={dropdownRef}
            role="listbox"
            aria-label={
              openMenu === 'state'
                ? 'Nigerian States and FCT'
                : openMenu === 'lga'
                ? `Local Government Areas in ${value.state}`
                : `Areas in ${value.lga}`
            }
            style={{
              position: 'fixed',
              top: coords.top,
              bottom: coords.bottom,
              left: coords.left,
              width: coords.width,
              maxHeight: coords.maxHeight,
            }}
            className="z-50 overflow-y-auto overscroll-contain rounded-xl border border-[#DFD9CC] bg-white py-1.5 shadow-lg"
          >
            {openMenu === 'state' &&
              NIGERIAN_STATES.map((st) => {
                const isSelected =
                  st.name.toLowerCase() === value.state.toLowerCase();
                return (
                  <button
                    key={st.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange({
                        state: st.name,
                        lga: null,
                        area: null,
                      });
                      setOpenMenu(null);
                    }}
                    className={`flex min-h-[40px] w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#FEF6DC] font-semibold text-[#292D32]'
                        : 'text-[#292D32] hover:bg-[#FFFDF7] active:bg-[#FEF6DC]'
                    }`}
                  >
                    <span className="truncate">{st.name}</span>
                    {isSelected && (
                      <Check className="h-4 w-4 shrink-0 text-[#F47745]" />
                    )}
                  </button>
                );
              })}

            {openMenu === 'lga' && (
              <>
                <button
                  type="button"
                  role="option"
                  aria-selected={value.lga === null}
                  onClick={() => {
                    onChange({
                      state: value.state,
                      lga: null,
                      area: null,
                    });
                    setOpenMenu(null);
                  }}
                  className={`flex min-h-[40px] w-full items-center justify-between gap-2 border-b border-[#F3EFE4] px-3.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                    value.lga === null
                      ? 'bg-[#FEF6DC] font-semibold text-[#292D32]'
                      : 'text-[#525866] hover:bg-[#FFFDF7] active:bg-[#FEF6DC]'
                  }`}
                >
                  <span className="truncate">All LGAs in {shortStateLabel}</span>
                  {value.lga === null && (
                    <Check className="h-4 w-4 shrink-0 text-[#F47745]" />
                  )}
                </button>
                {lgasForCurrentState.map((lga) => {
                  const isSelected =
                    value.lga?.toLowerCase() === lga.name.toLowerCase();
                  return (
                    <button
                      key={lga.name}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange({
                          state: value.state,
                          lga: lga.name,
                          area: null,
                        });
                        setOpenMenu(null);
                      }}
                      className={`flex min-h-[40px] w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#FEF6DC] font-semibold text-[#292D32]'
                          : 'text-[#292D32] hover:bg-[#FFFDF7] active:bg-[#FEF6DC]'
                      }`}
                    >
                      <span className="truncate">{lga.name}</span>
                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0 text-[#F47745]" />
                      )}
                    </button>
                  );
                })}
              </>
            )}

            {openMenu === 'area' && (
              <>
                <button
                  type="button"
                  role="option"
                  aria-selected={value.area === null}
                  onClick={() => {
                    onChange({
                      state: value.state,
                      lga: value.lga,
                      area: null,
                    });
                    setOpenMenu(null);
                  }}
                  className={`flex min-h-[40px] w-full items-center justify-between gap-2 border-b border-[#F3EFE4] px-3.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                    value.area === null
                      ? 'bg-[#FEF6DC] font-semibold text-[#292D32]'
                      : 'text-[#525866] hover:bg-[#FFFDF7] active:bg-[#FEF6DC]'
                  }`}
                >
                  <span className="truncate">All areas in {value.lga}</span>
                  {value.area === null && (
                    <Check className="h-4 w-4 shrink-0 text-[#F47745]" />
                  )}
                </button>
                {areasForCurrentLga.map((areaName) => {
                  const isSelected =
                    value.area?.toLowerCase() === areaName.toLowerCase();
                  return (
                    <button
                      key={areaName}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange({
                          state: value.state,
                          lga: value.lga,
                          area: areaName,
                        });
                        setOpenMenu(null);
                      }}
                      className={`flex min-h-[40px] w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#FEF6DC] font-semibold text-[#292D32]'
                          : 'text-[#292D32] hover:bg-[#FFFDF7] active:bg-[#FEF6DC]'
                      }`}
                    >
                      <span className="truncate">{areaName}</span>
                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0 text-[#F47745]" />
                      )}
                    </button>
                  );
                })}
              </>
            )}
          </div>,
          document.body
        )}
    </>
  );
}
