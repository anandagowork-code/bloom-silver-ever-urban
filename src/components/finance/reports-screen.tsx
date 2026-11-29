import { useEffect, useState, type ReactElement } from "react";
import { toast } from "sonner";
import { CONSUMPTIVE_CATEGORIES, categoryLabel } from "@/lib/finance/categories";
import {
  actualBalance,
  buildMonths,
  txsForWeek,
  weeklyReportText,
  type MonthSummary,
} from "@/lib/finance/calc";
import { rupiah } from "@/lib/finance/format";
import { Button, EmptyNote } from "./bits";
import { useFinance } from "./provider";
import { ScreenState } from "./shell";

export function ReportsScreen() {
  return (
    <ScreenState>
      <ReportsBody />
    </ScreenState>
  );
}

function ReportsBody() {
  const { bundle } = useFinance();
  const [mode, setMode] = useState<"minggu" | "bulan">("minggu");
  if (!bundle || !bundle.settings.onboarded) {
    return <EmptyNote>Selesaikan pengaturan awal di Beranda dulu.</EmptyNote>;
  }
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-semibold">Laporan</h1>
      <div className="grid grid-cols-2 gap-2">
        <TabButton active={mode === "minggu"} onClick={() => setMode("minggu")}>
          Mingguan
        </TabButton>
        <TabButton active={mode === "bulan"} onClick={() => setMode("bulan")}>
          Bulanan
        </TabButton>
      </div>
      {mode === "minggu" ? <Weekly /> : <Monthly />}
    </div>
  );
}

function Weekly() {
  const { bundle } = useFinance();
  const weeks = [...(bundle?.weeks ?? [])].reverse();
  const [weekId, setWeekId] = useState(weeks[0]?.id ?? "");
  if (!bundle) return null;
  const week = bundle.weeks.find((item) => item.id === weekId) ?? weeks[0];
  if (!week) return <EmptyNote>Belum ada periode.</EmptyNote>;
  const saldo = actualBalance({
    initialIncome: bundle.settings.initialIncome,
    weeks: bundle.weeks,
    transactions: bundle.transactions,
  });
  const text = weeklyReportText({ week, transactions: bundle.transactions, saldo });
  const count = txsForWeek(bundle.transactions, week.id).length;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Laporan disalin.");
    } catch {
      toast.error("Tidak bisa menyalin. Pilih teks laporan secara manual.");
    }
  }

  return (
    <div className="grid gap-3">
      <label className="block text-sm font-medium">
        Periode
        <select
          className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-3 text-base"
          value={week.id}
          onChange={(event) => setWeekId(event.target.value)}
        >
          {weeks.map((item) => (
            <option key={item.id} value={item.id}>
              {item.weekStart} – {item.weekEnd}
              {item.status === "closed" ? " · arsip" : " · berjalan"}
            </option>
          ))}
        </select>
      </label>
      <pre className="overflow-x-auto rounded-2xl border border-line bg-surface p-4 text-base leading-relaxed whitespace-pre-wrap text-ink">
        {text}
      </pre>
      <Button type="button" tone="ghost" onClick={() => void copy()}>
        Salin laporan
      </Button>
      {week.status === "closed" ? (
        <p className="text-sm text-muted">
          Sisa yang dibawa saat penutupan: {rupiah(week.carriedOut)}. Angka itu tidak diterapkan ulang jika transaksi
          lama diubah. Jumlah transaksi periode ini: {count}. Saldo aktual di laporan adalah saldo akun saat ini.
        </p>
      ) : (
        <p className="text-sm text-muted">Saldo aktual di laporan sama dengan saldo di beranda.</p>
      )}
    </div>
  );
}

function Monthly() {
  const { bundle } = useFinance();
  if (!bundle) return null;
  const months = buildMonths({
    initialIncome: bundle.settings.initialIncome,
    weeks: bundle.weeks,
    transactions: bundle.transactions,
    today: bundle.today,
  });
  const [key, setKey] = useState(months[months.length - 1]?.key ?? "");
  const month = months.find((item) => item.key === key) ?? months[months.length - 1];
  if (!month) return <EmptyNote>Belum ada data bulanan.</EmptyNote>;
  const saldo = actualBalance({
    initialIncome: bundle.settings.initialIncome,
    weeks: bundle.weeks,
    transactions: bundle.transactions,
  });

  return (
    <div className="grid gap-3">
      <MonthChart months={months} />
      <label className="block text-sm font-medium">
        Bulan
        <select
          className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-3 text-base"
          value={month.key}
          onChange={(event) => setKey(event.target.value)}
        >
          {[...months].reverse().map((item) => (
            <option key={item.key} value={item.key}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <section className="grid grid-cols-2 gap-3">
        <Stat label="Total pengeluaran" value={rupiah(month.consumptive)} />
        <Stat label="Total tabungan" value={rupiah(month.totalSavings)} />
        <Stat label="Tabungan wajib" value={rupiah(month.mandatory)} />
        <Stat label="Tabungan tambahan" value={rupiah(month.extraSavings)} />
        <Stat label="Pemasukan tambahan" value={rupiah(month.additionalIncome)} />
        <Stat label="Saldo akhir bulan" value={rupiah(month.endingBalance)} />
      </section>
      <section className="rounded-2xl border border-line bg-surface p-4">
        <h2 className="text-base font-semibold">Pengeluaran per kategori</h2>
        <ul className="mt-3 grid gap-2">
          {CONSUMPTIVE_CATEGORIES.map((id) => (
            <li key={id} className="flex items-center justify-between gap-3 text-base">
              <span>{categoryLabel(id)}</span>
              <span className="font-semibold tabular-nums">{rupiah(month.byCategory[id])}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl border border-line bg-surface p-4">
        <h2 className="text-base font-semibold">Perbandingan bulanan</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-full text-left text-sm">
            <thead className="text-muted">
              <tr>
                <th className="py-2 pr-3 font-medium">Bulan</th>
                <th className="py-2 pr-3 font-medium">Pengeluaran</th>
                <th className="py-2 pr-3 font-medium">Tabungan</th>
                <th className="py-2 font-medium">Saldo akhir</th>
              </tr>
            </thead>
            <tbody>
              {months.map((item) => (
                <tr key={item.key} className="border-t border-line">
                  <td className="py-2 pr-3">{item.label}</td>
                  <td className="py-2 pr-3 tabular-nums">{rupiah(item.consumptive)}</td>
                  <td className="py-2 pr-3 tabular-nums">{rupiah(item.totalSavings)}</td>
                  <td className="py-2 tabular-nums">{rupiah(item.endingBalance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <p className="text-sm text-muted">Saldo aktual saat ini {rupiah(saldo)}.</p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-lg font-semibold tabular-nums">{value}</p>
    </section>
  );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-11 rounded-xl border text-base font-semibold ${
        active ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function MonthChart({ months }: { months: MonthSummary[] }) {
  const [Chart, setChart] = useState<null | ((props: { months: MonthSummary[] }) => ReactElement)>(null);
  useEffect(() => {
    void import("./month-chart").then((mod) => setChart(() => mod.MonthChart));
  }, []);
  if (!Chart) return <div className="h-56 animate-pulse rounded-2xl bg-primary-soft" />;
  return <Chart months={months} />;
}
