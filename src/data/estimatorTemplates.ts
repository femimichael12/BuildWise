import { ProjectTemplate } from '../types/buildwise';

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: 'tpl-1bed',
    name: 'One-bedroom apartment',
    description:
      'Indicative core shell & finishes estimate for a standard 55 m² Nigerian 1-bedroom flat.',
    defaultAreaSqm: 55,
    unitLabel: 'm² Floor Area',
    items: [
      { materialId: 'mat-dangote-cement', quantityPerUnit: 2.2, baseQuantity: 40 },
      { materialId: 'mat-9inch-blocks', quantityPerUnit: 32, baseQuantity: 450 },
      { materialId: 'mat-rebar-12mm', quantityPerUnit: 0.75, baseQuantity: 18 },
      { materialId: 'mat-stone-roofing', quantityPerUnit: 1.9, baseQuantity: 20 },
      { materialId: 'mat-ceramic-tiles', quantityPerUnit: 0.72, baseQuantity: 4 },
      { materialId: 'mat-coleman-cable', quantityPerUnit: 0.12, baseQuantity: 4 },
      { materialId: 'mat-upvc-pipe', quantityPerUnit: 0.35, baseQuantity: 10 },
      { materialId: 'mat-dulux-paint', quantityPerUnit: 0.08, baseQuantity: 3 },
      { materialId: 'mat-security-door', quantityPerUnit: 0, baseQuantity: 1 },
    ],
  },
  {
    id: 'tpl-2bed',
    name: 'Two-bedroom apartment',
    description:
      'Indicative core masonry, reinforcement, roofing, and finishes estimate for an 85 m² 2-bedroom unit.',
    defaultAreaSqm: 85,
    unitLabel: 'm² Floor Area',
    items: [
      { materialId: 'mat-dangote-cement', quantityPerUnit: 2.4, baseQuantity: 60 },
      { materialId: 'mat-9inch-blocks', quantityPerUnit: 34, baseQuantity: 650 },
      { materialId: 'mat-rebar-12mm', quantityPerUnit: 0.85, baseQuantity: 25 },
      { materialId: 'mat-sharp-sand', quantityPerUnit: 0.02, baseQuantity: 1 },
      { materialId: 'mat-granite-20t', quantityPerUnit: 0.012, baseQuantity: 1 },
      { materialId: 'mat-stone-roofing', quantityPerUnit: 2.0, baseQuantity: 25 },
      { materialId: 'mat-ceramic-tiles', quantityPerUnit: 0.75, baseQuantity: 6 },
      { materialId: 'mat-coleman-cable', quantityPerUnit: 0.14, baseQuantity: 5 },
      { materialId: 'mat-dulux-paint', quantityPerUnit: 0.09, baseQuantity: 4 },
      { materialId: 'mat-security-door', quantityPerUnit: 0, baseQuantity: 2 },
    ],
  },
  {
    id: 'tpl-3bed',
    name: 'Three-bedroom apartment',
    description:
      'Full indicative structural & finishing bill for a standard 130 m² Nigerian 3-bedroom bungalow.',
    defaultAreaSqm: 130,
    unitLabel: 'm² Floor Area',
    items: [
      { materialId: 'mat-dangote-cement', quantityPerUnit: 2.6, baseQuantity: 90 },
      { materialId: 'mat-9inch-blocks', quantityPerUnit: 36, baseQuantity: 900 },
      { materialId: 'mat-rebar-12mm', quantityPerUnit: 0.95, baseQuantity: 38 },
      { materialId: 'mat-sharp-sand', quantityPerUnit: 0.025, baseQuantity: 1 },
      { materialId: 'mat-granite-20t', quantityPerUnit: 0.015, baseQuantity: 1 },
      { materialId: 'mat-stone-roofing', quantityPerUnit: 2.1, baseQuantity: 30 },
      { materialId: 'mat-ceramic-tiles', quantityPerUnit: 0.78, baseQuantity: 10 },
      { materialId: 'mat-coleman-cable', quantityPerUnit: 0.15, baseQuantity: 8 },
      { materialId: 'mat-upvc-pipe', quantityPerUnit: 0.4, baseQuantity: 18 },
      { materialId: 'mat-dulux-paint', quantityPerUnit: 0.1, baseQuantity: 5 },
      { materialId: 'mat-security-door', quantityPerUnit: 0, baseQuantity: 2 },
    ],
  },
  {
    id: 'tpl-fence',
    name: 'Fencing project',
    description:
      'Perimeter block wall (approx. 120 linear metres / standard 648 m² Nigerian plot) at 2.4m height with piers.',
    defaultAreaSqm: 120,
    unitLabel: 'Linear Metres',
    items: [
      { materialId: 'mat-9inch-blocks', quantityPerUnit: 24, baseQuantity: 120 },
      { materialId: 'mat-bua-cement', quantityPerUnit: 0.85, baseQuantity: 20 },
      { materialId: 'mat-rebar-12mm', quantityPerUnit: 0.35, baseQuantity: 10 },
      { materialId: 'mat-sharp-sand', quantityPerUnit: 0.012, baseQuantity: 1 },
    ],
  },
  {
    id: 'tpl-foundation',
    name: 'Foundation work',
    description:
      'Strip & pad foundation substructure work including blinding, trench blocks, and starter reinforcement.',
    defaultAreaSqm: 100,
    unitLabel: 'm² Footprint',
    items: [
      { materialId: 'mat-dangote-cement', quantityPerUnit: 1.2, baseQuantity: 30 },
      { materialId: 'mat-9inch-blocks', quantityPerUnit: 14, baseQuantity: 200 },
      { materialId: 'mat-rebar-12mm', quantityPerUnit: 0.45, baseQuantity: 15 },
      { materialId: 'mat-sharp-sand', quantityPerUnit: 0.015, baseQuantity: 1 },
      { materialId: 'mat-granite-20t', quantityPerUnit: 0.01, baseQuantity: 1 },
    ],
  },
  {
    id: 'tpl-roofing',
    name: 'Roofing project',
    description:
      'Roof covering replacement or new installation with stone-coated tiles and ridge accessories.',
    defaultAreaSqm: 140,
    unitLabel: 'm² Roof Area',
    items: [
      { materialId: 'mat-stone-roofing', quantityPerUnit: 2.15, baseQuantity: 12 },
      { materialId: 'mat-dangote-cement', quantityPerUnit: 0.05, baseQuantity: 4 },
    ],
  },
  {
    id: 'tpl-renovation',
    name: 'General renovation',
    description:
      'Interior & exterior refresh covering re-tiling, painting, electrical rewiring, and security door upgrade.',
    defaultAreaSqm: 90,
    unitLabel: 'm² Floor Area',
    items: [
      { materialId: 'mat-ceramic-tiles', quantityPerUnit: 0.72, baseQuantity: 5 },
      { materialId: 'mat-dulux-paint', quantityPerUnit: 0.09, baseQuantity: 3 },
      { materialId: 'mat-coleman-cable', quantityPerUnit: 0.08, baseQuantity: 3 },
      { materialId: 'mat-upvc-pipe', quantityPerUnit: 0.2, baseQuantity: 6 },
      { materialId: 'mat-bua-cement', quantityPerUnit: 0.3, baseQuantity: 10 },
      { materialId: 'mat-security-door', quantityPerUnit: 0, baseQuantity: 1 },
    ],
  },
];
