import { createFileRoute } from "@tanstack/react-router";
import { EmptyNote } from "@/components/finance/bits";
import { useFinance } from "@/components/finance/provider";
import { AppShell, ScreenState } from "@/components/finance/shell";
import { TransactionEditor } from "@/components/finance/transaction-editor";
import { formatIdDate } from "@/lib/finance/dates";

export const Route = createFileRoute("/transaksi")({
  component: () => (
    <AppShell>
      <TransaksiPage />
    </AppShell>
  ),
});

function TransaksiPage() {
  return (
    <ScreenState>
      <TransaksiBody />
    </ScreenState>
  );
}

function TransaksiBody() {
  const { bundle, refresh } = useFinance();
  if (!bundle || !bundle.settings.onboarded) {
    return <EmptyNote>Selesaikan pengaturan awal di Beranda dulu.</EmptyNote>;
  }
  const week = bundle.weeks.find((item) => item.status === "open");
  if (!week) return <EmptyNote>Minggu berjalan belum tersedia.</EmptyNote>;
  const pending = week.weekStart < bundle.currentMonday;
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Transaksi</h1>
        <p className="text-sm text-muted">
          {pending ? "Masih masuk periode yang belum ditutup" : "Periode"} {formatIdDate(week.weekStart)} –{" "}
          {formatIdDate(week.weekEnd)}. Simpan hanya setelah konfirmasi.
        </p>
      </div>
      <TransactionEditor bundle={bundle} week={week} onDone={() => void refresh()} />
    </div>
  );
}
