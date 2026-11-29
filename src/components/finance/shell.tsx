import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChartColumn, Home, List, Plus, Settings } from "lucide-react";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUser, useCurrentUserState } from "@/lib/auth/use-current-user";
import { resolveCarry } from "@/lib/finance/api";
import {
  actualBalance,
  isPendingCarry,
  remainingBudget,
  txsForWeek,
} from "@/lib/finance/calc";
import { formatIdDate } from "@/lib/finance/dates";
import { rupiah } from "@/lib/finance/format";
import { Button, Dialog } from "./bits";
import { useFinance } from "./provider";

const TABS = [
  { to: "/", label: "Beranda", icon: Home },
  { to: "/transaksi", label: "Transaksi", icon: Plus },
  { to: "/riwayat", label: "Riwayat", icon: List },
  { to: "/laporan", label: "Laporan", icon: ChartColumn },
  { to: "/pengaturan", label: "Pengaturan", icon: Settings },
] as const;

function Skeleton() {
  return (
    <div className="mx-auto min-h-dvh max-w-lg px-4 py-6">
      <div className="h-6 w-40 animate-pulse rounded-lg bg-primary-soft" />
      <div className="mt-4 h-36 animate-pulse rounded-3xl bg-primary-soft" />
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="h-24 animate-pulse rounded-2xl bg-primary-soft" />
        <div className="h-24 animate-pulse rounded-2xl bg-primary-soft" />
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { user, isPending } = useCurrentUserState();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready || isPending) return <Skeleton />;
  if (!user) return <RedirectToSignIn />;
  return (
    <div className="min-h-dvh bg-bg text-ink">
      <Header />
      <main className="mx-auto w-full max-w-lg px-4 pt-4 pb-32">{children}</main>
      <CarryGate />
      <RecoveryGate />
      <BottomNav />
    </div>
  );
}

function Header() {
  const user = useCurrentUser();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/95 backdrop-blur">
      <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
        <div className="min-w-0">
          <p className="text-base font-semibold text-primary">Keuangan Pribadi</p>
          <p className="truncate text-sm text-muted">{user?.primaryEmail ?? user?.displayName}</p>
        </div>
      </div>
    </header>
  );
}

function BottomNav() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return (
    <nav className="nav-pad fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface" aria-label="Menu utama">
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {TABS.map((tab) => {
          const active = pathname === tab.to;
          const Icon = tab.icon;
          return (
            <li key={tab.to}>
              <Link
                to={tab.to}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-sm font-medium ${
                  active ? "text-primary" : "text-muted"
                }`}
              >
                <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function CarryGate() {
  const { bundle, refresh } = useFinance();
  const [open, setOpen] = useState(true);
  const [busy, setBusy] = useState<"carry" | "discard" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  if (!bundle) return null;
  const week = bundle.weeks.find((item) => item.status === "open");
  if (!week || !isPendingCarry(week, bundle.currentMonday)) return null;
  const txs = txsForWeek(bundle.transactions, week.id);
  const remaining = remainingBudget(week, txs);

  async function choose(decision: "carry" | "discard") {
    if (!week || busy) return;
    setBusy(decision);
    setMessage(null);
    try {
      const result = await resolveCarry({ data: { weekId: week.id, decision } });
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      await refresh();
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "Gagal menyimpan pilihan.");
    } finally {
      setBusy(null);
    }
  }

  const period = `${formatIdDate(week.weekStart)} – ${formatIdDate(week.weekEnd)}`;
  return (
    <>
      {!open ? (
        <div className="fixed inset-x-0 bottom-20 z-30 mx-auto w-full max-w-lg px-4">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="w-full rounded-2xl bg-primary px-4 py-3 text-left text-sm font-semibold text-primary-fg"
          >
            Minggu {period} menunggu keputusan sisa anggaran {rupiah(remaining)}.
          </button>
        </div>
      ) : null}
      <Dialog open={open} title="Minggu baru">
        <p>
          Periode {period} sudah berakhir. Sisa anggaran {rupiah(remaining)}. Pilihan ini hanya
          diterapkan sekali.
        </p>
        <p className="text-sm text-muted">
          Tabungan wajib {rupiah(week.mandatoryAllocated)} sudah dialokasikan dan tidak mengurangi sisa
          anggaran belanja. Tabungan tambahan juga tidak mengurangi sisa itu.
        </p>
        {message ? <p className="text-sm text-danger">{message}</p> : null}
        <div className="grid gap-2">
          <Button type="button" disabled={busy !== null} onClick={() => void choose("carry")}>
            {busy === "carry" ? "Menyimpan…" : "Bawa sisa anggaran"}
          </Button>
          <Button type="button" tone="ghost" disabled={busy !== null} onClick={() => void choose("discard")}>
            {busy === "discard" ? "Menyimpan…" : "Jangan bawa sisa anggaran"}
          </Button>
          <Button type="button" tone="ghost" disabled={busy !== null} onClick={() => setOpen(false)}>
            Nanti, saya periksa transaksi dulu
          </Button>
        </div>
      </Dialog>
    </>
  );
}

function RecoveryGate() {
  const { recoveryCode, dismissRecovery } = useFinance();
  return (
    <Dialog open={Boolean(recoveryCode)} title="Simpan kode pemulihan">
      <p>
        Kode ini hanya ditampilkan sekali. Dipakai jika lupa kata sandi. Aplikasi tidak mengirim email.
      </p>
      <p className="rounded-xl bg-primary-soft px-3 py-3 text-center font-mono text-xl font-semibold tracking-wide text-primary">
        {recoveryCode}
      </p>
      <Button type="button" onClick={dismissRecovery}>
        Saya sudah menyimpan kode
      </Button>
    </Dialog>
  );
}

export function ScreenState({ children }: { children: ReactNode }) {
  const { bundle, loading, error, refresh } = useFinance();
  if (!bundle && loading) {
    return (
      <div className="grid gap-3">
        <div className="h-28 animate-pulse rounded-3xl bg-primary-soft" />
        <div className="h-24 animate-pulse rounded-2xl bg-primary-soft" />
      </div>
    );
  }
  if (error && !bundle) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-5">
        <p className="text-base">{error}</p>
        <Button type="button" className="mt-4" onClick={() => void refresh()}>
          Coba lagi
        </Button>
      </div>
    );
  }
  if (!bundle) return null;
  return children;
}

export function useOpenWeek() {
  const { bundle } = useFinance();
  if (!bundle) return null;
  const week = bundle.weeks.find((item) => item.status === "open") ?? null;
  if (!week) return { bundle, week: null, pending: false, saldo: 0 };
  return {
    bundle,
    week,
    pending: isPendingCarry(week, bundle.currentMonday),
    saldo: actualBalance({
      initialIncome: bundle.settings.initialIncome,
      weeks: bundle.weeks,
      transactions: bundle.transactions,
    }),
  };
}
