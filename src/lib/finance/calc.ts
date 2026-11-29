import { categoryLabel, isConsumptive, type ConsumptiveCategory } from "./categories.ts";
import { eachMonth, endOfMonth, formatIdDate, formatIdDateTime, monthLabel } from "./dates.ts";
import { rupiah } from "./format.ts";

export type TxKind = "expense" | "income";

export type MoneyTx = {
  id: string;
  weekId: string;
  kind: TxKind;
  category: string;
  amount: number;
  note: string;
  occurredAt: string;
};

export type MoneyWeek = {
  id: string;
  weekStart: string;
  weekEnd: string;
  baseBudget: number;
  carryIn: number;
  mandatoryAllocated: number;
  status: "open" | "closed";
  carryDecision: "carry" | "discard" | null;
  carriedOut: number;
};

export type FinanceSettings = {
  initialIncome: number;
  weeklyBudget: number;
  mandatorySavings: number;
  onboarded: boolean;
};

export type FinanceBundle = {
  settings: FinanceSettings;
  today: string;
  currentMonday: string;
  weeks: MoneyWeek[];
  transactions: MoneyTx[];
};

export function weekAllowance(week: Pick<MoneyWeek, "baseBudget" | "carryIn">): number {
  return week.baseBudget + week.carryIn;
}

function sumWhere(txs: readonly MoneyTx[], pred: (tx: MoneyTx) => boolean): number {
  let total = 0;
  for (const tx of txs) {
    if (pred(tx)) total += tx.amount;
  }
  return total;
}

export function consumptiveTotal(txs: readonly MoneyTx[]): number {
  return sumWhere(txs, (tx) => tx.kind === "expense" && isConsumptive(tx.category));
}

export function extraSavingsTotal(txs: readonly MoneyTx[]): number {
  return sumWhere(txs, (tx) => tx.kind === "expense" && tx.category === "tabungan_tambahan");
}

export function incomeTotal(txs: readonly MoneyTx[]): number {
  return sumWhere(txs, (tx) => tx.kind === "income");
}

export function remainingBudget(
  week: Pick<MoneyWeek, "baseBudget" | "carryIn">,
  txs: readonly MoneyTx[],
): number {
  return weekAllowance(week) - consumptiveTotal(txs);
}

export function mandatoryTotal(weeks: readonly Pick<MoneyWeek, "mandatoryAllocated">[]): number {
  return weeks.reduce((sum, week) => sum + week.mandatoryAllocated, 0);
}

/**
 * Saldo aktual = pemasukan awal + pemasukan tambahan
 *   − pengeluaran konsumtif − tabungan tambahan
 *   − tabungan wajib yang sudah dialokasikan (sekali per minggu).
 * Tabungan tambahan tidak masuk ke sisa anggaran. Setiap transaksi dijumlah sekali.
 */
export function actualBalance(input: {
  initialIncome: number;
  weeks: readonly Pick<MoneyWeek, "mandatoryAllocated">[];
  transactions: readonly MoneyTx[];
}): number {
  return (
    input.initialIncome +
    incomeTotal(input.transactions) -
    consumptiveTotal(input.transactions) -
    extraSavingsTotal(input.transactions) -
    mandatoryTotal(input.weeks)
  );
}

/** Carry is applied once, as a stored amount — never recomputed onto the next week later. */
export function carryAmount(decision: "carry" | "discard", remaining: number): number {
  return decision === "carry" ? remaining : 0;
}

export function isPendingCarry(week: Pick<MoneyWeek, "status" | "weekStart">, currentMonday: string): boolean {
  return week.status === "open" && week.weekStart < currentMonday;
}

export function categoryTotals(txs: readonly MoneyTx[]): Record<ConsumptiveCategory, number> {
  const totals: Record<ConsumptiveCategory, number> = {
    makan: 0,
    transport: 0,
    kuliah: 0,
    jajan: 0,
    kos: 0,
  };
  for (const tx of txs) {
    if (tx.kind === "expense" && isConsumptive(tx.category)) totals[tx.category] += tx.amount;
  }
  return totals;
}

export function txsForWeek(transactions: readonly MoneyTx[], weekId: string): MoneyTx[] {
  return transactions.filter((tx) => tx.weekId === weekId);
}

export function weeklyReportText(input: {
  week: MoneyWeek;
  transactions: readonly MoneyTx[];
  saldo: number;
}): string {
  const txs = txsForWeek(input.transactions, input.week.id);
  const cats = categoryTotals(txs);
  const lines = [
    "📊 LAPORAN KEUANGAN MINGGUAN",
    "",
    `Periode: ${formatIdDate(input.week.weekStart)} – ${formatIdDate(input.week.weekEnd)}`,
    "",
    `Anggaran pengeluaran: ${rupiah(weekAllowance(input.week))}`,
    "",
    `🍚 Makan: ${rupiah(cats.makan)}`,
    `🚌 Transport: ${rupiah(cats.transport)}`,
    `📚 Kuliah: ${rupiah(cats.kuliah)}`,
    `🍪 Jajan: ${rupiah(cats.jajan)}`,
    `🏠 Kos: ${rupiah(cats.kos)}`,
    "",
    `Tabungan tambahan: ${rupiah(extraSavingsTotal(txs))}`,
    `Pemasukan tambahan: ${rupiah(incomeTotal(txs))}`,
    "",
    `Total pengeluaran: ${rupiah(consumptiveTotal(txs))}`,
    `Sisa anggaran: ${rupiah(remainingBudget(input.week, txs))}`,
    `Tabungan wajib: ${rupiah(input.week.mandatoryAllocated)}`,
    `Saldo aktual: ${rupiah(input.saldo)}`,
    "",
    `Jumlah transaksi: ${txs.length}`,
    "",
    "Rincian transaksi:",
  ];
  const sorted = [...txs].sort((a, b) => a.occurredAt.localeCompare(b.occurredAt) || a.id.localeCompare(b.id));
  if (sorted.length === 0) {
    lines.push("- Belum ada transaksi.");
  } else {
    for (const tx of sorted) {
      const note = tx.note.trim();
      const head = `- ${formatIdDateTime(tx.occurredAt)} · ${categoryLabel(tx.category)} · ${rupiah(tx.amount)}`;
      lines.push(note ? `${head} · ${note}` : head);
    }
  }
  return lines.join("\n");
}

export type MonthSummary = {
  key: string;
  label: string;
  consumptive: number;
  byCategory: Record<ConsumptiveCategory, number>;
  extraSavings: number;
  additionalIncome: number;
  mandatory: number;
  totalSavings: number;
  endingBalance: number;
};

export function buildMonths(input: {
  initialIncome: number;
  weeks: readonly MoneyWeek[];
  transactions: readonly MoneyTx[];
  today: string;
}): MonthSummary[] {
  if (input.weeks.length === 0 && input.transactions.length === 0) return [];
  const keys = new Set<string>();
  for (const week of input.weeks) keys.add(week.weekStart.slice(0, 7));
  for (const tx of input.transactions) keys.add(tx.occurredAt.slice(0, 7));
  keys.add(input.today.slice(0, 7));
  const sorted = [...keys].filter((key) => /^\d{4}-\d{2}$/.test(key)).sort();
  if (sorted.length === 0) return [];
  return eachMonth(sorted[0], sorted[sorted.length - 1]).map((key) => {
    const endDate = endOfMonth(key);
    const txs = input.transactions.filter((tx) => tx.occurredAt.slice(0, 7) === key);
    const extraSavings = extraSavingsTotal(txs);
    const mandatory = input.weeks
      .filter((week) => week.weekStart.slice(0, 7) === key)
      .reduce((sum, week) => sum + week.mandatoryAllocated, 0);
    const weeksToDate = input.weeks.filter((week) => week.weekStart <= endDate);
    const txsToDate = input.transactions.filter((tx) => tx.occurredAt.slice(0, 10) <= endDate);
    return {
      key,
      label: monthLabel(key),
      consumptive: consumptiveTotal(txs),
      byCategory: categoryTotals(txs),
      extraSavings,
      additionalIncome: incomeTotal(txs),
      mandatory,
      totalSavings: extraSavings + mandatory,
      endingBalance: actualBalance({
        initialIncome: input.initialIncome,
        weeks: weeksToDate,
        transactions: txsToDate,
      }),
    };
  });
}
