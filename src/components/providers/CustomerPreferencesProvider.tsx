"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { MotionConfig } from "framer-motion";

export type InterfaceMode = "light" | "dark" | "system";
export type BrandTheme = "forest" | "leaf" | "ocean" | "cream";
export type TextSpacing = "normal" | "comfortable" | "wide";
export type CatalogLayout = "grid" | "list";

export interface CustomerPreferencesState {
  mode: InterfaceMode;
  theme: BrandTheme;
  fontScale: number;
  textSpacing: TextSpacing;
  readableFont: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  defaultLayout: CatalogLayout;
}

const DEFAULT_PREFS: CustomerPreferencesState = {
  mode: "light",
  theme: "forest",
  fontScale: 1,
  textSpacing: "normal",
  readableFont: false,
  highContrast: false,
  reducedMotion: false,
  defaultLayout: "grid",
};

const PREFS_KEY = "shroombari_prefs_v1";
const WISHLIST_KEY = "shroombari_wishlist_v1";
const COMPARE_KEY = "shroombari_compare_v1";
const RECENT_KEY = "shroombari_recent_v1";

interface ContextValue {
  prefs: CustomerPreferencesState;
  resolvedMode: "light" | "dark";
  updatePrefs: (patch: Partial<CustomerPreferencesState>) => void;
  resetPrefs: () => void;
  increaseFont: () => void;
  decreaseFont: () => void;
  resetFont: () => void;
  preferencesOpen: boolean;
  setPreferencesOpen: (open: boolean) => void;
  wishlistIds: string[];
  toggleWishlist: (id: string) => void;
  isWishlisted: (id: string) => boolean;
  compareIds: string[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  recentSlugs: string[];
  recordRecentSlug: (slug: string) => void;
}

const CustomerPreferencesContext = createContext<ContextValue | null>(null);

export function CustomerPreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [prefs, setPrefs] = useState<CustomerPreferencesState>(DEFAULT_PREFS);
  const [systemDark, setSystemDark] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate stored state on mount
  useEffect(() => {
    try {
      const savedPrefs = localStorage.getItem(PREFS_KEY);
      if (savedPrefs) {
        setPrefs({ ...DEFAULT_PREFS, ...JSON.parse(savedPrefs) });
      }
      const savedWishlist = localStorage.getItem(WISHLIST_KEY);
      if (savedWishlist) setWishlistIds(JSON.parse(savedWishlist));

      const savedCompare = localStorage.getItem(COMPARE_KEY);
      if (savedCompare) setCompareIds(JSON.parse(savedCompare));

      const savedRecent = localStorage.getItem(RECENT_KEY);
      if (savedRecent) setRecentSlugs(JSON.parse(savedRecent));
    } catch {
      // ignore storage errors
    }

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", onChange);

    setHydrated(true);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const resolvedMode: "light" | "dark" =
    prefs.mode === "system" ? (systemDark ? "dark" : "light") : prefs.mode;

  // Apply CSS variables & attributes onto <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", prefs.theme);
    root.setAttribute("data-resolved-mode", resolvedMode);
    root.setAttribute("data-spacing", prefs.textSpacing);
    root.setAttribute("data-contrast", prefs.highContrast ? "high" : "normal");
    root.setAttribute("data-motion", prefs.reducedMotion ? "reduced" : "normal");
    root.setAttribute(
      "data-readable-font",
      prefs.readableFont ? "true" : "false"
    );
    root.style.setProperty("--ff-font-scale", String(prefs.fontScale));

    if (hydrated) {
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
      } catch {
        // ignore
      }
    }
  }, [prefs, resolvedMode, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(COMPARE_KEY, JSON.stringify(compareIds));
    } catch {
      // ignore
    }
  }, [compareIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recentSlugs));
    } catch {
      // ignore
    }
  }, [recentSlugs, hydrated]);

  const updatePrefs = useCallback((patch: Partial<CustomerPreferencesState>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetPrefs = useCallback(() => {
    setPrefs(DEFAULT_PREFS);
  }, []);

  const increaseFont = useCallback(() => {
    setPrefs((prev) => ({
      ...prev,
      fontScale: Math.min(1.25, Number((prev.fontScale + 0.0625).toFixed(4))),
    }));
  }, []);

  const decreaseFont = useCallback(() => {
    setPrefs((prev) => ({
      ...prev,
      fontScale: Math.max(0.875, Number((prev.fontScale - 0.0625).toFixed(4))),
    }));
  }, []);

  const resetFont = useCallback(() => {
    setPrefs((prev) => ({ ...prev, fontScale: 1 }));
  }, []);

  const toggleWishlist = useCallback((id: string) => {
    setWishlistIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const isWishlisted = useCallback(
    (id: string) => wishlistIds.includes(id),
    [wishlistIds]
  );

  const toggleCompare = useCallback((id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }, []);

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const recordRecentSlug = useCallback((slug: string) => {
    setRecentSlugs((prev) => {
      const next = [slug, ...prev.filter((s) => s !== slug)];
      return next.slice(0, 6);
    });
  }, []);

  const value = useMemo<ContextValue>(
    () => ({
      prefs,
      resolvedMode,
      updatePrefs,
      resetPrefs,
      increaseFont,
      decreaseFont,
      resetFont,
      preferencesOpen,
      setPreferencesOpen,
      wishlistIds,
      toggleWishlist,
      isWishlisted,
      compareIds,
      toggleCompare,
      clearCompare,
      recentSlugs,
      recordRecentSlug,
    }),
    [
      prefs,
      resolvedMode,
      updatePrefs,
      resetPrefs,
      increaseFont,
      decreaseFont,
      resetFont,
      preferencesOpen,
      wishlistIds,
      toggleWishlist,
      isWishlisted,
      compareIds,
      toggleCompare,
      clearCompare,
      recentSlugs,
      recordRecentSlug,
    ]
  );

  return (
    <CustomerPreferencesContext.Provider value={value}>
      <MotionConfig reducedMotion={prefs.reducedMotion ? "always" : "user"}>
        {children}
      </MotionConfig>
    </CustomerPreferencesContext.Provider>
  );
}

export function useCustomerPreferences() {
  const ctx = useContext(CustomerPreferencesContext);
  if (!ctx) {
    throw new Error(
      "useCustomerPreferences must be used within CustomerPreferencesProvider"
    );
  }
  return ctx;
}
