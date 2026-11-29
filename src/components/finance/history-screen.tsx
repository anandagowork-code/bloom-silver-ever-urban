import { useState } from "react";
import { toast } from "sonner";
import { deleteTransaction } from "@/lib/finance/api";
import { CATEGORIES, categoryLabel } from "@/lib/finance/categories";
import type { MoneyTx } from "@/lib/finance/calc";
import { formatIdDateTime } from "@/lib/finance/dates";
import { rupiah } from "@/lib/finance/format";
import { Button, Dialog, EmptyNote } from "./bits";
import { useFinance } from "./provider";
import { ScreenState } from "./shell";
import { TransactionEditor } from "./transaction-editor";

export function HistoryScreen() {
  return (
    <ScreenState>
      <HistoryBody />
    </ScreenState>
  );
}

function HistoryBody() {
  const { bundle, refresh } = useFinance();
  const [filter, setFilter] = useState("semua");
  const [editing, setEditing] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<MoneyTx | null>(null);
  const [busy, setBusy] = useState(false);
  if (!bundle) return null;
  if (!bundle.settings.onboarded) {
    return <EmptyNote>Selesaikan pengaturan awal di Beranda dulu.</EmptyNote>;
  }

  const rows = bundle.transactions.filter((tx) => filter === "semua" || tx.category === filter);
  const editingTx = bundle.transactions.find((tx) => tx.id === editing) ?? null;
  const editingWeek = editingTx ? bundle.weeks.find((week) => week.id === editingTx.weekId) ?? null : null;

  async function confirmDelete() {
    if (!pendingDelete) return;
    setBusy(true);
    try {
      const result = await deleteTransaction({ data: { id: pendingDelete.id } });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success("Transaksi dihapus. Saldo dan laporan ikut berubah.");
      setPendingDelete(null);
      await refresh();
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Gagal menghapus.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-3">
      <h1 className="text-2xl font-semibold">Riwayat</h1>
      <div className="flex gap-2 overflow-x-auto pb-1">
        <FilterChip active={filter === "semua"} onClick={() => setFilter("semua")}>
          Semua
        </FilterChip>
        {CATEGORIES.map((item) => (
          <FilterChip key={item.id} active={filter === item.id} onClick={() => setFilter(item.id)}>
            {item.label}
          </FilterChip>
        ))}
      </div>
      {rows.length === 0 ? <EmptyNote>Belum ada transaksi pada filter ini.</EmptyNote> : null}
      {rows.map((tx) => (
        <article key={tx.id} className="rounded-2xl border border-line bg-surface p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">{categoryLabel(tx.category)}</h2>
              <p className="text-sm text-muted">{formatIdDateTime(tx.occurredAt)}</p>
              {tx.note ? <p className="mt-1 text-base">{tx.note}</p> : null}
            </div>
            <p className={`text-lg font-semibold tabular-nums ${tx.kind === "income" ? "text-primary" : "text-ink"}`}>
              {tx.kind === "income" ? "+" : ""}
              {rupiah(tx.amount)}
            </p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button type="button" tone="ghost" onClick={() => setEditing(tx.id)}>
              Ubah
            </Button>
            <Button type="button" tone="danger" onClick={() => setPendingDelete(tx)}>
              Hapus
            </Button>
          </div>
          {editing === tx.id && editingWeek ? (
            <div className="mt-4 border-t border-line pt-4">
              <TransactionEditor
                bundle={bundle}
                week={editingWeek}
                initial={tx}
                onDone={() => {
                  setEditing(null);
                  void refresh();
                }}
              />
            </div>
          ) : null}
        </article>
      ))}
      <Dialog open={pendingDelete !== null} title="Hapus transaksi?">
        {pendingDelete ? (
          <p>
            {categoryLabel(pendingDelete.category)} {rupiah(pendingDelete.amount)} pada{" "}
            {formatIdDateTime(pendingDelete.occurredAt)} akan dihapus. Saldo dan laporan dihitung ulang.
          </p>
        ) : null}
        <Button type="button" tone="danger" disabled={busy} onClick={() => void confirmDelete()}>
          {busy ? "Menghapus…" : "Ya, hapus"}
        </Button>
        <Button type="button" tone="ghost" disabled={busy} onClick={() => setPendingDelete(null)}>
          Batalkan
        </Button>
      </Dialog>
    </div>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3 py-2 text-sm font-semibold ${
        active ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface text-ink"
      }`}
    >
      {children}
    </button>
  );
}
