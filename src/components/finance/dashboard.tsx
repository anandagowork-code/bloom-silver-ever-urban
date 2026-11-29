import { useState } from "react";
import { toast } from "sonner";
import { saveSettings } from "@/lib/finance/api";
import {
  actualBalance,
  categoryTotals,
  extraSavingsTotal,
  incomeTotal,
  remainingBudget,
  txsForWeek,
  weekAllowance,
} from "@/lib/finance/calc";
import { formatIdDate } from "@/lib/finance/dates";
import { rupiah } from "@/lib/finance/format";
import { Button, Field, Metric, MoneyInput } from "./bits";
import { useFinance } from "./provider";
import { ScreenState } from "./shell";

export function Dashboard() {
  return (
    <ScreenState>
      <DashboardBody />
    </ScreenState>
  );
}

function DashboardBody() {
  const { bundle, refresh } = useFinance();
  if (!bundle) return null;
  if (!bundle.settings.onboarded) return <Onboarding />;

  const week = bundle.weeks.find((item) => item.status === "open");
  if (!week) {
    return <p className="text-base text-muted">Minggu ini belum siap. Muat ulang halaman.</p>;
  }
  const txs = txsForWeek(bundle.transactions, week.id);
  const spent = categoryTotals(txs);
  const consumptive = spent.makan + spent.transport + spent.kuliah + spent.jajan + spent.kos;
  const allowance = weekAllowance(week);
  const remaining = remainingBudget(week, txs);
  const extra = extraSavingsTotal(txs);
  const saldo = actualBalance({
    initialIncome: bundle.settings.initialIncome,
    weeks: bundle.weeks,
    transactions: bundle.transactions,
  });
  const used = allowance <= 0 ? 0 : Math.min(100, Math.max(0, (consumptive / allowance) * 100));
  const pending = week.weekStart < bundle.currentMonday;

  return (
    <div className="grid gap-3">
      <p className="text-sm text-muted">
        {pending ? "Periode yang belum ditutup" : "Periode minggu ini"}: {formatIdDate(week.weekStart)} –{" "}
        {formatIdDate(week.weekEnd)}
      </p>
      <section className="rounded-3xl bg-primary px-5 py-6 text-primary-fg">
        <p className="text-sm font-medium">Saldo aktual</p>
        <p data-testid="saldo-aktual" className="mt-1 font-serif text-4xl leading-tight font-semibold tabular-nums">
          {rupiah(saldo)}
        </p>
        <p className="mt-3 text-sm text-primary-fg/80">
          Pemasukan awal {rupiah(bundle.settings.initialIncome)}
          {incomeTotal(bundle.transactions) > 0
            ? ` · pemasukan tambahan ${rupiah(incomeTotal(bundle.transactions))}`
            : ""}
        </p>
      </section>
      <div className="grid grid-cols-2 gap-3">
        <Metric
          label="Anggaran minggu ini"
          value={rupiah(allowance)}
          testId="anggaran-minggu"
          hint={week.carryIn !== 0 ? `Dasar ${rupiah(week.baseBudget)} + sisa ${rupiah(week.carryIn)}` : "Anggaran dasar minggu ini"}
        />
        <Metric label="Total pengeluaran" value={rupiah(consumptive)} testId="total-pengeluaran" hint="Bukan tabungan" />
        <Metric
          label="Sisa anggaran"
          value={rupiah(remaining)}
          testId="sisa-anggaran"
          danger={remaining < 0}
          hint="Tidak berkurang oleh tabungan"
        />
        <Metric label="Tabungan wajib" value={rupiah(week.mandatoryAllocated)} testId="tabungan-wajib" hint="Dialokasikan untuk minggu ini" />
        <Metric label="Tabungan tambahan" value={rupiah(extra)} testId="tabungan-tambahan" hint="Minggu ini, terpisah dari wajib" />
        <Metric label="Pemasukan awal" value={rupiah(bundle.settings.initialIncome)} testId="pemasukan-awal" />
      </div>
      <section className="rounded-2xl border border-line bg-surface p-4">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-muted">Pemakaian anggaran</span>
          <span className="font-semibold tabular-nums">{Math.round(used)}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-primary-soft" aria-hidden="true">
          <div className={`h-full rounded-full ${remaining < 0 ? "bg-danger" : "bg-primary"}`} style={{ width: `${used}%` }} />
        </div>
      </section>
      <button type="button" className="text-left text-sm text-muted underline-offset-2 hover:underline" onClick={() => void refresh()}>
        Muat ulang angka
      </button>
    </div>
  );
}

function Onboarding() {
  const { refresh } = useFinance();
  const [income, setIncome] = useState<number | null>(null);
  const [budget, setBudget] = useState<number | null>(200_000);
  const [savings, setSavings] = useState<number | null>(50_000);
  const [busy, setBusy] = useState(false);

  async function start() {
    if (income === null || budget === null || savings === null) return;
    setBusy(true);
    try {
      const result = await saveSettings({
        data: { initialIncome: income, weeklyBudget: budget, mandatorySavings: savings },
      });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success("Minggu ini dimulai.");
      await refresh();
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Gagal menyimpan.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-4">
      <section className="rounded-3xl bg-primary px-5 py-6 text-primary-fg">
        <h1 className="font-serif text-3xl font-semibold text-balance">Mulai dari saldo yang benar</h1>
        <p className="mt-2 text-sm text-primary-fg/80">
          Isi pemasukan awal sekali. Anggaran dan tabungan wajib bisa diubah kapan saja.
        </p>
      </section>
      <form
        className="grid gap-4 rounded-2xl border border-line bg-surface p-4"
        onSubmit={(event) => {
          event.preventDefault();
          void start();
        }}
      >
        <Field label="Pemasukan awal">
          <MoneyInput id="income" value={income} onChange={setIncome} allowZero placeholder="Contoh 1.050.000" />
        </Field>
        <Field label="Anggaran mingguan">
          <MoneyInput id="budget" value={budget} onChange={setBudget} allowZero />
        </Field>
        <Field label="Tabungan wajib mingguan">
          <MoneyInput id="savings" value={savings} onChange={setSavings} allowZero />
        </Field>
        <Button type="submit" disabled={busy || income === null || budget === null || savings === null}>
          {busy ? "Menyimpan…" : "Mulai minggu ini"}
        </Button>
      </form>
    </div>
  );
}
