import { useMemo, useState } from 'react';
import {
  ChevronDown,
  MapPin,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  NIGERIAN_STATES,
  SelectedLocation,
  formatSelectedLocation,
  getAreasForLga,
  getLgasForState,
} from '../data/nigeriaLocations';
import { Button } from './ui/Button';

interface LocationSelectorProps {
  value: SelectedLocation;
  onChange: (next: SelectedLocation) => void;
  variant?: 'navbar' | 'field';
  labelPrefix?: string;
}

interface SearchHit {
  state: string;
  lga: string | null;
  area: string | null;
  displayLabel: string;
  levelLabel: string;
}

export function LocationSelector({
  value,
  onChange,
  variant = 'field',
  labelPrefix = 'Deliver to:',
}: LocationSelectorProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<SelectedLocation>(value);
  const [searchQuery, setSearchQuery] = useState('');

  const handleOpen = () => {
    setDraft(value);
    setSearchQuery('');
    setOpen(true);
  };

  const lgasForDraftState = useMemo(
    () => getLgasForState(draft.state),
    [draft.state]
  );

  const areasForDraftLga = useMemo(
    () => (draft.lga ? getAreasForLga(draft.state, draft.lga) : []),
    [draft.state, draft.lga]
  );

  // Instant search across all 37 states, 774 LGAs, and Areas
  const searchResults = useMemo<SearchHit[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];

    const hits: (SearchHit & { rank: number })[] = [];

    for (const st of NIGERIAN_STATES) {
      const stLower = st.name.toLowerCase();
      if (stLower.includes(q)) {
        hits.push({
          state: st.name,
          lga: null,
          area: null,
          displayLabel: st.name,
          levelLabel: 'State',
          rank: stLower === q ? 0 : stLower.startsWith(q) ? 1 : 3,
        });
      }
      for (const lga of st.lgas) {
        const lgaLower = lga.name.toLowerCase();
        if (lgaLower.includes(q)) {
          hits.push({
            state: st.name,
            lga: lga.name,
            area: null,
            displayLabel: `${lga.name}, ${st.name}`,
            levelLabel: 'LGA',
            rank: lgaLower === q ? 0 : lgaLower.startsWith(q) ? 1 : 4,
          });
        }
        for (const area of lga.areas) {
          const areaLower = area.toLowerCase();
          if (areaLower.includes(q)) {
            hits.push({
              state: st.name,
              lga: lga.name,
              area,
              displayLabel: `${area} (${lga.name}, ${st.name})`,
              levelLabel: 'Area',
              rank: areaLower === q ? 0 : areaLower.startsWith(q) ? 2 : 5,
            });
          }
        }
      }
    }

    hits.sort((a, b) => a.rank - b.rank || a.displayLabel.localeCompare(b.displayLabel));
    return hits.slice(0, 12);
  }, [searchQuery]);

  const handleConfirm = () => {
    onChange(draft);
    setOpen(false);
  };

  const handleClear = () => {
    setDraft({ state: draft.state, lga: null, area: null });
    setSearchQuery('');
  };

  const formatted = formatSelectedLocation(value);

  return (
    <>
      {variant === 'navbar' ? (
        <button
          type="button"
          onClick={handleOpen}
          aria-label={`Change location, currently ${formatted}`}
          className="inline-flex h-9 max-w-[148px] sm:max-w-[220px] items-center gap-1.5 rounded-xl border border-[#DFD9CC] bg-white px-2.5 sm:px-3 text-xs font-medium text-[#292D32] hover:border-[#C9C1B0] hover:bg-[#FFFDF7] transition-colors cursor-pointer"
        >
          <MapPin className="h-3.5 w-3.5 text-[#F47745] shrink-0" />
          <span className="text-[#6C7480] whitespace-nowrap hidden sm:inline">
            {labelPrefix}
          </span>
          <span className="font-semibold text-[#292D32] truncate">
            {formatted}
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-[#6C7480] shrink-0" />
        </button>
      ) : (
        <button
          type="button"
          onClick={handleOpen}
          aria-label={`Select location, currently ${formatted}`}
          className="flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-left text-sm font-medium text-[#292D32] hover:border-[#4D91E8] hover:bg-white transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2 min-w-0">
            <MapPin className="h-4 w-4 text-[#F47745] shrink-0" />
            <span className="truncate">{formatted}</span>
          </span>
          <ChevronDown className="h-4 w-4 text-[#6C7480] shrink-0" />
        </button>
      )}

      {/* Cascading Location Selector Panel Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#292D32]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Select Nigerian Location"
        >
          <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#EAE5DA] bg-[#FFFDF7] px-6 py-4">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#292D32]">
                  Select Delivery &amp; Market Location
                </h2>
                <p className="text-xs text-[#5A626E]">
                  36 Nigerian States + FCT Abuja · 774 Official LGAs &amp;
                  Recognised Areas
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close location selector"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAE5DA] bg-white text-[#5A626E] hover:text-[#292D32] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 p-6 max-h-[80vh] overflow-y-auto">
              {/* Quick Search Across States / LGAs / Areas */}
              <div>
                <label className="block text-xs font-semibold text-[#292D32]">
                  Quick Search Location
                </label>
                <div className="relative mt-1.5">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C7480]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Type state, LGA, or town (e.g. Ikeja, Lagos Island, Sango-Ota, Kubwa)..."
                    className="h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] pl-10 pr-3 text-sm text-[#292D32] focus:border-[#4D91E8] focus:bg-white focus:outline-none"
                  />
                </div>

                {searchResults.length > 0 && (
                  <div className="mt-2 max-h-44 overflow-y-auto rounded-xl border border-[#EAE5DA] bg-[#FFFDF7] divide-y divide-[#F1EDE2]">
                    {searchResults.map((hit, idx) => (
                      <button
                        key={`${hit.displayLabel}-${idx}`}
                        type="button"
                        onClick={() => {
                          setDraft({
                            state: hit.state,
                            lga: hit.lga,
                            area: hit.area,
                          });
                          setSearchQuery('');
                        }}
                        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs hover:bg-[#FEF6DC] transition-colors cursor-pointer"
                      >
                        <span className="font-semibold text-[#292D32]">
                          {hit.displayLabel}
                        </span>
                        <span className="text-[11px] font-medium text-[#5A626E]">
                          {hit.levelLabel}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 3-Level Cascading Selection */}
              <div className="space-y-4 border-t border-[#F1EDE2] pt-4">
                {/* Level 1: State / FCT */}
                <div>
                  <label className="block text-xs font-semibold text-[#292D32]">
                    Level 1 — State or FCT ({NIGERIAN_STATES.length} available)
                  </label>
                  <select
                    value={draft.state}
                    onChange={(e) =>
                      setDraft({
                        state: e.target.value,
                        lga: null,
                        area: null,
                      })
                    }
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-white px-3.5 text-sm font-semibold text-[#292D32] focus:border-[#4D91E8] focus:outline-none cursor-pointer"
                  >
                    {NIGERIAN_STATES.map((st) => (
                      <option key={st.code} value={st.name}>
                        {st.name} ({st.lgas.length}{' '}
                        {st.code === 'FC' ? 'Area Councils' : 'LGAs'})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Level 2: LGA */}
                <div>
                  <label className="block text-xs font-semibold text-[#292D32]">
                    Level 2 — Local Government Area ({lgasForDraftState.length}{' '}
                    in {draft.state})
                  </label>
                  <select
                    value={draft.lga ?? ''}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        lga: e.target.value || null,
                        area: null,
                      })
                    }
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-white px-3.5 text-sm text-[#292D32] focus:border-[#4D91E8] focus:outline-none cursor-pointer"
                  >
                    <option value="">
                      All of {draft.state} (Choose specific LGA...)
                    </option>
                    {lgasForDraftState.map((lga) => (
                      <option key={lga.name} value={lga.name}>
                        {lga.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Level 3: Area / Neighbourhood */}
                <div>
                  <label className="block text-xs font-semibold text-[#292D32]">
                    Level 3 — Area / Neighbourhood / Town
                  </label>
                  <select
                    value={draft.area ?? ''}
                    disabled={!draft.lga || areasForDraftLga.length === 0}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        area: e.target.value || null,
                      })
                    }
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-white px-3.5 text-sm text-[#292D32] focus:border-[#4D91E8] focus:outline-none disabled:bg-[#F7F5EE] disabled:text-[#8A919C] cursor-pointer"
                  >
                    <option value="">
                      {draft.lga
                        ? `All areas in ${draft.lga}`
                        : 'Select an LGA first to pick an area'}
                    </option>
                    {areasForDraftLga.map((areaName) => (
                      <option key={areaName} value={areaName}>
                        {areaName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Active Selection Preview */}
              <div className="rounded-xl border border-[#EFE3B4] bg-[#FEF6DC] px-4 py-3 text-xs text-[#292D32]">
                Selected location:{' '}
                <strong className="font-bold">
                  {formatSelectedLocation(draft)}
                </strong>
                {draft.lga ? ` (${draft.lga} LGA)` : ' (State-wide)'}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE5DA] bg-[#FFFDF7] px-6 py-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleClear}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear Selection
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={handleConfirm}
                >
                  Confirm Location
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
