import { ServedArea, Supplier, SupplierQuote } from '../types/buildwise';
import { SelectedLocation } from '../data/nigeriaLocations';

export type MatchTier = 'exact-area' | 'exact-lga' | 'serves-lga' | 'state-only' | 'none';

export function supplierServesLocation(
  supplier: Pick<Supplier, 'state' | 'lga' | 'area' | 'servedLocations'>,
  location: SelectedLocation
): MatchTier {
  if (supplier.state.toLowerCase() !== location.state.toLowerCase()) {
    // Check if supplier serves across state border (e.g. Ogun/Sagamu serving Lagos border LGAs)
    const crossStateServed = supplier.servedLocations.find(
      (srv) => srv.state.toLowerCase() === location.state.toLowerCase()
    );
    if (crossStateServed) {
      if (!location.lga) return 'serves-lga';
      if (
        crossStateServed.lgas.some(
          (l) => l.toLowerCase() === location.lga!.toLowerCase()
        )
      ) {
        return 'serves-lga';
      }
    }
    return 'none';
  }

  // Same state!
  if (!location.lga) {
    return 'state-only';
  }

  const targetLga = location.lga.toLowerCase();

  if (supplier.lga.toLowerCase() === targetLga) {
    if (
      location.area &&
      supplier.area.toLowerCase() === location.area.toLowerCase()
    ) {
      return 'exact-area';
    }
    return 'exact-lga';
  }

  // Check if supplier explicitly serves the selected LGA
  const stateService = supplier.servedLocations.find(
    (srv) => srv.state.toLowerCase() === location.state.toLowerCase()
  );
  if (
    stateService?.lgas.some((l) => l.toLowerCase() === targetLga)
  ) {
    return 'serves-lga';
  }

  // IMPORTANT RULE: Do NOT mark a supplier as local just because it is in the same state!
  return 'none';
}

export function getLocationMatchedQuotes(
  quotes: SupplierQuote[],
  location: SelectedLocation,
  suppliers: { id: string; servedLocations: ServedArea[] }[]
): {
  matchingQuotes: SupplierQuote[];
  sameStateOtherQuotes: SupplierQuote[];
} {
  const matchingQuotes: SupplierQuote[] = [];
  const sameStateOtherQuotes: SupplierQuote[] = [];

  for (const quote of quotes) {
    const supplier = suppliers.find((s) => s.id === quote.supplierId);
    const sameState =
      quote.state.toLowerCase() === location.state.toLowerCase();

    if (!location.lga) {
      // State-level selection: all quotes in this state or serving this state
      const servesCrossState = supplier?.servedLocations.some(
        (srv) => srv.state.toLowerCase() === location.state.toLowerCase()
      );
      if (sameState || servesCrossState) {
        matchingQuotes.push(quote);
      }
      continue;
    }

    const targetLga = location.lga.toLowerCase();
    const isInLga = sameState && quote.lga.toLowerCase() === targetLga;
    const servesLga = supplier?.servedLocations.some(
      (srv) =>
        srv.state.toLowerCase() === location.state.toLowerCase() &&
        srv.lgas.some((l) => l.toLowerCase() === targetLga)
    );

    if (isInLga || servesLga) {
      matchingQuotes.push(quote);
    } else if (sameState) {
      // Same state but does NOT serve the selected LGA
      sameStateOtherQuotes.push(quote);
    }
  }

  // Prioritize exact area -> exact LGA -> serving LGA -> lowest price
  matchingQuotes.sort((a, b) => {
    const score = (q: SupplierQuote) => {
      if (
        location.area &&
        q.area.toLowerCase() === location.area.toLowerCase()
      ) {
        return 0;
      }
      if (
        location.lga &&
        q.lga.toLowerCase() === location.lga.toLowerCase()
      ) {
        return 1;
      }
      return 2;
    };
    const diff = score(a) - score(b);
    return diff !== 0 ? diff : a.unitPrice - b.unitPrice;
  });

  return { matchingQuotes, sameStateOtherQuotes };
}

export function getLocationMatchedSuppliers(
  suppliers: Supplier[],
  location: SelectedLocation
): {
  localAndServingSuppliers: { supplier: Supplier; tier: MatchTier }[];
  sameStateOtherSuppliers: Supplier[];
} {
  const localAndServingSuppliers: { supplier: Supplier; tier: MatchTier }[] = [];
  const sameStateOtherSuppliers: Supplier[] = [];

  for (const sup of suppliers) {
    const tier = supplierServesLocation(sup, location);
    if (tier !== 'none') {
      localAndServingSuppliers.push({ supplier: sup, tier });
    } else if (sup.state.toLowerCase() === location.state.toLowerCase()) {
      sameStateOtherSuppliers.push(sup);
    }
  }

  const rank: Record<MatchTier, number> = {
    'exact-area': 0,
    'exact-lga': 1,
    'serves-lga': 2,
    'state-only': 3,
    none: 4,
  };

  localAndServingSuppliers.sort((a, b) => rank[a.tier] - rank[b.tier]);

  return { localAndServingSuppliers, sameStateOtherSuppliers };
}
