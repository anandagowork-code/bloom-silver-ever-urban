import { useMemo, useState } from "react";
import { Bus, Cookie, GraduationCap, House, PiggyBank, Utensils, Wallet } from "lucide-react";
import { toast } from "sonner";
import { addTransaction, updateTransaction } from "@/lib/finance/api";
import { EXPENSE_CATEGORIES, categoryLabel, type ExpenseCategory } from "@/lib/finance/categories";
import {
  actualBalance,
  extraSavingsTotal,
  remainingBudget,
  txsForWeek,
  type MoneyTx,
  type MoneyWeek,
  type FinanceBundle,
} from "@/lib/finance/calc";
import { defaultWhenForWeek, localInputFromOccurred } from "@/lib/finance/dates";
import { rupiah } from "@/lib/finance/format";
import { Button, Field, MoneyInput, inputClass } from "./bits";

const ICONS = {
  makan: Utensils,
  transport: Bus,
  kuliah: GraduationCap,
  jajan: Cookie,
  kos: House,
  tabungan_tambahan: PiggyBank,
  pemasukan: Wallet,
} as const;

type Kind = "expense" | "income";

export function TransactionEditor({
  bundle,
  week,
  initial,
  onDone,
}: {
  bundle: FinanceBundle;
  week: MoneyWeek;
  initial?: MoneyTx | null;
  onDone?: () => void;
}) {
  const [kind, setKind] = useState<Kind>(initial?.kind ?? "expense");
  const [category, setCategory] = useState<ExpenseCategory>(
    initial && initial.category !== "pemasukan" ? (initial.category as ExpenseCategory) : "makan",
  );
  const [amount, setAmount] = useState<number | null>(initial?.amount ?? null);
  const [note, setNote] = useState(initial?.note ?? "");
  const [when, setWhen] = useState(
    initial ? localInputFromOccurred(initial.occurredAt) : defaultWhenForWeek(week.weekStart, week.weekEnd, bundle.today),
  );
  const [step, setStep] = useState<"form" | "confirm">("form");
  const [busy, setBusy] = useState(false);

  const preview = useMemo(() => {
    if (amount === null) return null;
    const others = bundle.transactions.filter((tx) => tx.id !== initial?.id);
    const weekTxs = txsForWeek(others, week.id);
    const draft: MoneyTx = {
      id: initial?.id ?? "draft",
      weekId: week.id,
      kind,
      category: kind === "income" ? "pemasukan" : category,
      amount,
      note,
      occurredAt: when.replace("T", " "),
    };
    const nextWeekTxs = [...weekTxs, draft];
    const nextAll = [...others, draft];
    return {
      remaining: remainingBudget(week, nextWeekTxs),
      extra: extraSavingsTotal(nextWeekTxs),
      saldo: actualBalance({
        initialIncome: bundle.settings.initialIncome,
        weeks: bundle.weeks,
        transactions: nextAll,
      }),
    };
  }, [amount, bundle, category, initial?.id, kind, note, week, when]);

  function resetForm() {
    setKind("expense");
    setCategory("makan");
    setAmount(null);
    setNote("");
    setWhen(defaultWhenForWeek(week.weekStart, week.weekEnd, bundle.today));
    setStep("form");
  }

  async function save() {
    if (amount === null || busy) return;
    setBusy(true);
    const payload = {
      weekId: week.id,
      kind,
      category: kind === "income" ? "pemasukan" : category,
      amount,
      note,
      occurredLocal: when,
    };
    try {
      const result = initial
        ? await updateTransaction({ data: { ...payload, id: initial.id } })
        : await addTransaction({ data: payload });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(initial ? "Transaksi diperbarui." : "Transaksi disimpan.");
      if (!initial) resetForm();
      onDone?.();
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Gagal menyimpan.");
    } finally {
      setBusy(false);
    }
  }

  const label = kind === "income" ? "Pemasukan tambahan" : categoryLabel(category);
  const affectsBudget = kind === "expense" && category !== "tabungan_tambahan";

  if (step === "confirm" && amount !== null && preview) {
    return (
      <section className="grid gap-3 rounded-2xl border border-line bg-surface p-4">
        <h2 className="text-lg font-semibold">Konfirmasi transaksi</h2>
        <dl className="grid gap-2 text-base">
          <Row label="Jenis" value={kind === "income" ? "Pemasukan" : "Pengeluaran"} />
          <Row label="Kategori" value={label} />
          <Row label="Nominal" value={rupiah(amount)} />
          <Row label="Waktu" value={when.replace("T", " ")} />
          <Row label="Keterangan" value={note.trim() || "—"} />
          <Row label="Sisa anggaran setelah ini" value={rupiah(preview.remaining)} />
          <Row label="Saldo aktual setelah ini" value={rupiah(preview.saldo)} />
        </dl>
        <p className="text-sm text-muted">
          {affectsBudget
            ? "Pengeluaran ini mengurangi sisa anggaran minggu ini."
            : "Nominal ini tidak mengurangi sisa anggaran belanja."}
        </p>
        <Button type="button" disabled={busy} onClick={() => void save()} data-testid="confirm-save">
          {busy ? "Menyimpan…" : "Simpan"}
        </Button>
        <Button type="button" tone="ghost" disabled={busy} onClick={() => setStep("form")}>
          Batalkan, kembali ke formulir
        </Button>
      </section>
    );
  }

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (amount === null) {
          toast.error("Isi nominal lebih dari nol.");
          return;
        }
        setStep("confirm");
      }}
    >
      <div className="grid grid-cols-2 gap-2">
        <KindButton active={kind === "expense"} onClick={() => setKind("expense")}>
          Pengeluaran
        </KindButton>
        <KindButton active={kind === "income"} onClick={() => setKind("income")}>
          Pemasukan
        </KindButton>
      </div>
      {kind === "expense" ? (
        <div className="grid grid-cols-2 gap-2">
          {EXPENSE_CATEGORIES.map((item) => {
            const Icon = ICONS[item.id];
            const active = category === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategory(item.id)}
                className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm font-semibold ${
                  active ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface text-ink"
                }`}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-muted">Pemasukan tambahan menambah saldo dan tidak mengubah anggaran belanja.</p>
      )}
      {kind === "expense" && category === "tabungan_tambahan" ? (
        <p className="text-sm text-muted">Tabungan tambahan tercatat terpisah dan tidak mengurangi sisa anggaran.</p>
      ) : null}
      <Field label="Nominal">
        <MoneyInput id="amount" value={amount} onChange={setAmount} />
      </Field>
      <Field label="Tanggal dan jam">
        <input
          id="when"
          type="datetime-local"
          required
          className={inputClass}
          min={`${week.weekStart}T00:00`}
          max={`${week.weekEnd}T23:59`}
          value={when}
          onChange={(event) => setWhen(event.target.value)}
        />
      </Field>
      <Field label="Keterangan">
        <input
          id="note"
          className={inputClass}
          maxLength={240}
          placeholder="Opsional"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </Field>
      <Button type="submit" data-testid="review-transaction">
        Lanjut ke konfirmasi
      </Button>
      <Button type="button" tone="ghost" onClick={initial ? onDone : resetForm}>
        {initial ? "Batalkan ubah" : "Batalkan input"}
      </Button>
    </form>
  );
}

function KindButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-11 rounded-xl border px-3 py-2 text-base font-semibold ${
        active ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
