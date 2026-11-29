import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { ensureRecoveryCode, getFinance } from "@/lib/finance/api";
import type { FinanceBundle } from "@/lib/finance/calc";

type FinanceContextValue = {
  bundle: FinanceBundle | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  recoveryCode: string | null;
  dismissRecovery: () => void;
  showRecovery: (code: string) => void;
};

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: ReactNode }) {
  const { user } = useCurrentUserState();
  const userId = user?.id ?? null;
  const [bundle, setBundle] = useState<FinanceBundle | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);
  const recoveryStarted = useRef<string | null>(null);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await getFinance();
      setBundle(data);
      setError(null);
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Gagal memuat data.";
      setError(message === "Unauthorized" ? "Sesi berakhir. Masuk lagi." : message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      setBundle(null);
      setError(null);
      return;
    }
    void refresh();
  }, [userId, refresh]);

  useEffect(() => {
    if (!userId || !bundle || recoveryStarted.current === userId) return;
    recoveryStarted.current = userId;
    void ensureRecoveryCode()
      .then((result) => {
        if (result.code) setRecoveryCode(result.code);
      })
      .catch(() => {
        recoveryStarted.current = null;
      });
  }, [userId, bundle]);

  const value = useMemo<FinanceContextValue>(
    () => ({
      bundle,
      loading,
      error,
      refresh,
      recoveryCode,
      dismissRecovery: () => setRecoveryCode(null),
      showRecovery: (code: string) => setRecoveryCode(code),
    }),
    [bundle, loading, error, refresh, recoveryCode],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance(): FinanceContextValue {
  const value = useContext(FinanceContext);
  if (!value) throw new Error("Data keuangan belum siap.");
  return value;
}
