import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DemoUser,
  Material,
  ModerationStatus,
  PriceAlert,
  PriceReport,
  Supplier,
  SupplierQuote,
  UserRole,
  VerificationRecord,
  VerificationStatus,
} from '../types/buildwise';
import {
  DEFAULT_LOCATION,
  SelectedLocation,
} from '../data/nigeriaLocations';
import { INITIAL_MATERIALS, INITIAL_PRICE_REPORTS } from '../data/materials';
import {
  INITIAL_SUPPLIERS,
  INITIAL_VERIFICATION_RECORDS,
} from '../data/suppliers';

interface BuildwiseContextValue {
  selectedLocation: SelectedLocation;
  setSelectedLocation: (loc: SelectedLocation) => void;
  materials: Material[];
  suppliers: Supplier[];
  priceReports: PriceReport[];
  verificationRecords: VerificationRecord[];
  savedMaterialIds: string[];
  savedSupplierIds: string[];
  priceAlerts: PriceAlert[];
  currentUser: DemoUser | null;
  toggleSaveMaterial: (materialId: string) => void;
  toggleSaveSupplier: (supplierId: string) => void;
  addPriceAlert: (alert: Omit<PriceAlert, 'id' | 'createdAt'>) => void;
  removePriceAlert: (alertId: string) => void;
  submitPriceReport: (
    report: Omit<PriceReport, 'id' | 'status' | 'submittedAt'>
  ) => void;
  moderatePriceReport: (reportId: string, status: ModerationStatus) => void;
  updateSupplierVerification: (
    supplierId: string,
    status: VerificationStatus
  ) => void;
  registerSupplier: (
    supplier: Omit<
      Supplier,
      'id' | 'initials' | 'brandColor' | 'verificationStatus' | 'isDemo' | 'servedLocations'
    > & { servedLocations?: Supplier['servedLocations'] }
  ) => void;
  addSupplierQuote: (
    quote: Omit<
      SupplierQuote,
      'id' | 'lastUpdated' | 'priceSource' | 'verificationStatus'
    >
  ) => void;
  signInDemo: (user: DemoUser) => void;
  signOutDemo: () => void;
  switchDemoRole: (role: UserRole) => void;
}

const BuildwiseContext = createContext<BuildwiseContextValue | undefined>(
  undefined
);

const STORAGE_KEY = 'buildwise_ng_state_v2';

interface PersistedState {
  selectedLocation: SelectedLocation;
  savedMaterialIds: string[];
  savedSupplierIds: string[];
  priceAlerts: PriceAlert[];
  priceReports: PriceReport[];
  verificationRecords: VerificationRecord[];
  suppliers: Supplier[];
  materials: Material[];
  currentUser: DemoUser | null;
}

const DEFAULT_USER: DemoUser = {
  id: 'usr-demo-1',
  name: 'Tunde Adeyemi',
  email: 'tunde.adeyemi@example.ng',
  role: 'buyer',
  state: 'Lagos',
  lga: 'Ikeja',
};

const DEFAULT_ALERTS: PriceAlert[] = [
  {
    id: 'alt-1',
    materialId: 'mat-dangote-cement',
    materialName: 'Dangote 3X Cement 50kg',
    state: 'Lagos',
    lga: 'Eti-Osa',
    targetPrice: 13000,
    currentPrice: 13500,
    createdAt: '2026-11-24',
  },
  {
    id: 'alt-2',
    materialId: 'mat-rebar-12mm',
    materialName: '12mm TMT Iron Rod (12m)',
    state: 'Lagos',
    lga: 'Surulere',
    targetPrice: 11800,
    currentPrice: 12200,
    createdAt: '2026-11-26',
  },
];

export function BuildwiseProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        const initialMap = new Map(INITIAL_MATERIALS.map((m) => [m.id, m]));
        const hydratedMaterials = parsed.materials
          ? parsed.materials.map((mat) => {
              const latest = initialMap.get(mat.id);
              if (!latest) return mat;
              return {
                ...mat,
                imageUrl: latest.imageUrl,
                imageAlt: latest.imageAlt,
                imageFit: latest.imageFit,
                visualVariant: latest.visualVariant,
              };
            })
          : INITIAL_MATERIALS;
        return {
          selectedLocation: parsed.selectedLocation ?? DEFAULT_LOCATION,
          savedMaterialIds: parsed.savedMaterialIds ?? [
            'mat-dangote-cement',
            'mat-rebar-12mm',
          ],
          savedSupplierIds: parsed.savedSupplierIds ?? ['sup-eko-depot'],
          priceAlerts: parsed.priceAlerts ?? DEFAULT_ALERTS,
          priceReports: parsed.priceReports ?? INITIAL_PRICE_REPORTS,
          verificationRecords:
            parsed.verificationRecords ?? INITIAL_VERIFICATION_RECORDS,
          suppliers: parsed.suppliers ?? INITIAL_SUPPLIERS,
          materials: hydratedMaterials,
          currentUser:
            parsed.currentUser !== undefined ? parsed.currentUser : null,
        };
      }
    } catch {
      // Ignore storage errors
    }
    return {
      selectedLocation: DEFAULT_LOCATION,
      savedMaterialIds: ['mat-dangote-cement', 'mat-rebar-12mm'],
      savedSupplierIds: ['sup-eko-depot'],
      priceAlerts: DEFAULT_ALERTS,
      priceReports: INITIAL_PRICE_REPORTS,
      verificationRecords: INITIAL_VERIFICATION_RECORDS,
      suppliers: INITIAL_SUPPLIERS,
      materials: INITIAL_MATERIALS,
      currentUser: null,
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const setSelectedLocation = (selectedLocation: SelectedLocation) => {
    setState((prev) => ({ ...prev, selectedLocation }));
  };

  const toggleSaveMaterial = (materialId: string) => {
    setState((prev) => {
      const exists = prev.savedMaterialIds.includes(materialId);
      return {
        ...prev,
        savedMaterialIds: exists
          ? prev.savedMaterialIds.filter((id) => id !== materialId)
          : [...prev.savedMaterialIds, materialId],
      };
    });
  };

  const toggleSaveSupplier = (supplierId: string) => {
    setState((prev) => {
      const exists = prev.savedSupplierIds.includes(supplierId);
      return {
        ...prev,
        savedSupplierIds: exists
          ? prev.savedSupplierIds.filter((id) => id !== supplierId)
          : [...prev.savedSupplierIds, supplierId],
      };
    });
  };

  const addPriceAlert = (alert: Omit<PriceAlert, 'id' | 'createdAt'>) => {
    const newAlert: PriceAlert = {
      ...alert,
      id: `alt-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      priceAlerts: [newAlert, ...prev.priceAlerts],
    }));
  };

  const removePriceAlert = (alertId: string) => {
    setState((prev) => ({
      ...prev,
      priceAlerts: prev.priceAlerts.filter((a) => a.id !== alertId),
    }));
  };

  const submitPriceReport = (
    report: Omit<PriceReport, 'id' | 'status' | 'submittedAt'>
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    const created: PriceReport = {
      ...report,
      id: `rep-${Date.now()}`,
      status: 'Pending',
      submittedAt: today,
    };
    setState((prev) => ({
      ...prev,
      priceReports: [created, ...prev.priceReports],
    }));
  };

  const moderatePriceReport = (reportId: string, status: ModerationStatus) => {
    setState((prev) => ({
      ...prev,
      priceReports: prev.priceReports.map((r) =>
        r.id === reportId ? { ...r, status } : r
      ),
    }));
  };

  const updateSupplierVerification = (
    supplierId: string,
    verificationStatus: VerificationStatus
  ) => {
    const newRecordId = `ver-rec-${Date.now()}`;
    const newRecord: VerificationRecord | null =
      verificationStatus === 'Verified'
        ? {
            id: newRecordId,
            targetType: 'supplier',
            targetId: supplierId,
            verifiedBy: 'BUILDWISE Admin Moderator',
            verifiedAt: new Date().toISOString(),
            method: 'Manual Admin Verification',
            notes: 'Approved via Administrator Console',
          }
        : null;

    setState((prev) => ({
      ...prev,
      verificationRecords: newRecord
        ? [newRecord, ...prev.verificationRecords]
        : prev.verificationRecords,
      suppliers: prev.suppliers.map((s) =>
        s.id === supplierId
          ? {
              ...s,
              verificationStatus,
              verificationRecordId: newRecord ? newRecordId : undefined,
            }
          : s
      ),
    }));
  };

  const registerSupplier = (
    supplier: Omit<
      Supplier,
      'id' | 'initials' | 'brandColor' | 'verificationStatus' | 'isDemo' | 'servedLocations'
    > & { servedLocations?: Supplier['servedLocations'] }
  ) => {
    const words = supplier.name.trim().split(/\s+/);
    const initials = words
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');
    const palette = ['#38A875', '#4D91E8', '#F47745', '#F6C945'];
    const created: Supplier = {
      ...supplier,
      id: `sup-${Date.now()}`,
      initials: initials || 'BW',
      brandColor: palette[Math.floor(Math.random() * palette.length)],
      verificationStatus: 'Pending',
      servedLocations: supplier.servedLocations ?? [
        { state: supplier.state, lgas: [supplier.lga] },
      ],
      isDemo: true,
    };
    setState((prev) => ({
      ...prev,
      suppliers: [created, ...prev.suppliers],
    }));
  };

  const addSupplierQuote = (
    quote: Omit<
      SupplierQuote,
      'id' | 'lastUpdated' | 'priceSource' | 'verificationStatus'
    >
  ) => {
    const nowIso = new Date().toISOString().slice(0, 19);
    const newQuote: SupplierQuote = {
      ...quote,
      id: `q-${Date.now()}`,
      lastUpdated: nowIso,
      priceSource: 'Supplier Portal Submission',
      verificationStatus: 'Pending',
    };
    setState((prev) => ({
      ...prev,
      materials: prev.materials.map((mat) =>
        mat.id === quote.materialId
          ? { ...mat, quotes: [newQuote, ...mat.quotes] }
          : mat
      ),
    }));
  };

  const signInDemo = (user: DemoUser) => {
    setState((prev) => ({ ...prev, currentUser: user }));
  };

  const signOutDemo = () => {
    setState((prev) => ({ ...prev, currentUser: null }));
  };

  const switchDemoRole = (role: UserRole) => {
    const presets: Record<UserRole, DemoUser> = {
      buyer: DEFAULT_USER,
      supplier: {
        id: 'sup-eko-depot',
        name: 'Kolawole Balogun',
        email: 'sales@ekocrest-demo.ng',
        role: 'supplier',
        state: 'Lagos',
        lga: 'Eti-Osa',
        businessName: 'Eko Crest Building Depot (Demo)',
      },
      admin: {
        id: 'adm-demo-1',
        name: 'BUILDWISE Moderator',
        email: 'moderation@buildwise.ng',
        role: 'admin',
        state: 'Lagos',
        lga: 'Ikeja',
      },
    };
    setState((prev) => ({ ...prev, currentUser: presets[role] }));
  };

  return (
    <BuildwiseContext.Provider
      value={{
        selectedLocation: state.selectedLocation,
        setSelectedLocation,
        materials: state.materials,
        suppliers: state.suppliers,
        priceReports: state.priceReports,
        verificationRecords: state.verificationRecords,
        savedMaterialIds: state.savedMaterialIds,
        savedSupplierIds: state.savedSupplierIds,
        priceAlerts: state.priceAlerts,
        currentUser: state.currentUser,
        toggleSaveMaterial,
        toggleSaveSupplier,
        addPriceAlert,
        removePriceAlert,
        submitPriceReport,
        moderatePriceReport,
        updateSupplierVerification,
        registerSupplier,
        addSupplierQuote,
        signInDemo,
        signOutDemo,
        switchDemoRole,
      }}
    >
      {children}
    </BuildwiseContext.Provider>
  );
}

export function useBuildwise() {
  const ctx = useContext(BuildwiseContext);
  if (!ctx) {
    throw new Error('useBuildwise must be used inside BuildwiseProvider');
  }
  return ctx;
}
