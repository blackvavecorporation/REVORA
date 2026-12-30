"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  demoActivities,
  demoCustomers,
  demoLeads,
  demoStaff,
  demoVehicles,
  type DemoActivity,
  type DemoCustomer,
  type DemoLead,
  type DemoStaff,
  type DemoVehicle,
} from "@/data/demo";

const STORAGE_KEY = "revora-demo-state-v1";

type DemoState = {
  vehicles: DemoVehicle[];
  leads: DemoLead[];
  customers: DemoCustomer[];
  staff: DemoStaff[];
  activities: DemoActivity[];
  savedCars: string[];
};

const initialState: DemoState = {
  vehicles: demoVehicles,
  leads: demoLeads,
  customers: demoCustomers,
  staff: demoStaff,
  activities: demoActivities,
  savedCars: demoCustomers[0]?.savedCars ?? [],
};

type Toast = { id: string; message: string; tone: "success" | "info" | "error" };

type DemoContextValue = DemoState & {
  setVehicles: (value: DemoVehicle[] | ((prev: DemoVehicle[]) => DemoVehicle[])) => void;
  setLeads: (value: DemoLead[] | ((prev: DemoLead[]) => DemoLead[])) => void;
  setCustomers: (value: DemoCustomer[] | ((prev: DemoCustomer[]) => DemoCustomer[])) => void;
  setStaff: (value: DemoStaff[] | ((prev: DemoStaff[]) => DemoStaff[])) => void;
  addLead: (lead: DemoLead) => void;
  toggleSavedCar: (slug: string) => void;
  resetDemo: () => void;
  pushToast: (message: string, tone?: Toast["tone"]) => void;
  toasts: Toast[];
  dismissToast: (id: string) => void;
};

const DemoContext = createContext<DemoContextValue | null>(null);

function loadState(): DemoState {
  if (typeof window === "undefined") return initialState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw) as Partial<DemoState>;
    return {
      vehicles: parsed.vehicles ?? initialState.vehicles,
      leads: parsed.leads ?? initialState.leads,
      customers: parsed.customers ?? initialState.customers,
      staff: parsed.staff ?? initialState.staff,
      activities: parsed.activities ?? initialState.activities,
      savedCars: parsed.savedCars ?? initialState.savedCars,
    };
  } catch {
    return initialState;
  }
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(initialState);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    setState(loadState());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors in demo mode.
    }
  }, [state, hydrated]);

  const setVehicles = useCallback(
    (value: DemoVehicle[] | ((prev: DemoVehicle[]) => DemoVehicle[])) => {
      setState((prev) => ({
        ...prev,
        vehicles: typeof value === "function" ? (value as (p: DemoVehicle[]) => DemoVehicle[])(prev.vehicles) : value,
      }));
    },
    [],
  );

  const setLeads = useCallback(
    (value: DemoLead[] | ((prev: DemoLead[]) => DemoLead[])) => {
      setState((prev) => ({
        ...prev,
        leads: typeof value === "function" ? (value as (p: DemoLead[]) => DemoLead[])(prev.leads) : value,
      }));
    },
    [],
  );

  const addLead = useCallback((lead: DemoLead) => {
    setState((prev) => ({ ...prev, leads: [lead, ...prev.leads] }));
  }, []);

  const setStaff = useCallback(
    (value: DemoStaff[] | ((prev: DemoStaff[]) => DemoStaff[])) => {
      setState((prev) => ({
        ...prev,
        staff: typeof value === "function" ? (value as (p: DemoStaff[]) => DemoStaff[])(prev.staff) : value,
      }));
    },
    [],
  );

  const setCustomers = useCallback(
    (value: DemoCustomer[] | ((prev: DemoCustomer[]) => DemoCustomer[])) => {
      setState((prev) => ({
        ...prev,
        customers: typeof value === "function" ? (value as (p: DemoCustomer[]) => DemoCustomer[])(prev.customers) : value,
      }));
    },
    [],
  );

  const toggleSavedCar = useCallback((slug: string) => {
    setState((prev) => ({
      ...prev,
      savedCars: prev.savedCars.includes(slug)
        ? prev.savedCars.filter((item) => item !== slug)
        : [...prev.savedCars, slug],
    }));
  }, []);

  const resetDemo = useCallback(() => {
    setState(initialState);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore.
    }
  }, []);

  const pushToast = useCallback((message: string, tone: Toast["tone"] = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const value = useMemo<DemoContextValue>(
    () => ({
      ...state,
      setVehicles,
      setLeads,
      setCustomers,
      setStaff,
      addLead,
      toggleSavedCar,
      resetDemo,
      pushToast,
      toasts,
      dismissToast,
    }),
    [state, setVehicles, setLeads, setCustomers, toggleSavedCar, resetDemo, pushToast, toasts, dismissToast],
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("useDemo must be used within DemoProvider");
  return context;
}