import assert from "node:assert/strict";
import test from "node:test";
import {
  actualBalance,
  buildMonths,
  carryAmount,
  consumptiveTotal,
  extraSavingsTotal,
  remainingBudget,
  weekAllowance,
  weeklyReportText,
  type MoneyTx,
  type MoneyWeek,
} from "./calc.ts";
import { currentMonday, jakartaToday, mondayOnOrBefore } from "./dates.ts";

const week: MoneyWeek = {
  id: "w1",
  weekStart: "2026-11-09",
  weekEnd: "2026-11-15",
  baseBudget: 200_000,
  carryIn: 0,
  mandatoryAllocated: 50_000,
  status: "open",
  carryDecision: null,
  carriedOut: 0,
};

function tx(partial: Partial<MoneyTx> & Pick<MoneyTx, "id" | "amount" | "category">): MoneyTx {
  return {
    weekId: "w1",
    kind: partial.category === "pemasukan" ? "income" : "expense",
    note: "",
    occurredAt: "2026-11-09 12:00",
    ...partial,
  };
}

test("monday boundaries match the sample week", () => {
  assert.equal(mondayOnOrBefore("2026-11-09"), "2026-11-09");
  assert.equal(mondayOnOrBefore("2026-11-11"), "2026-11-09");
  assert.equal(mondayOnOrBefore("2026-11-15"), "2026-11-09");
  assert.equal(mondayOnOrBefore("2026-11-16"), "2026-11-16");
});

test("jakarta date rolls at 17:00 UTC", () => {
  assert.equal(jakartaToday(new Date("2026-11-11T16:30:00Z")), "2026-11-11");
  assert.equal(jakartaToday(new Date("2026-11-11T17:30:00Z")), "2026-11-12");
  assert.equal(currentMonday(new Date("2026-11-11T17:30:00Z")), "2026-11-09");
});

test("sample week: makan 53000 leaves 147000 and saldo 947000", () => {
  const txs = [tx({ id: "a", amount: 53_000, category: "makan", note: "nasi" })];
  assert.equal(consumptiveTotal(txs), 53_000);
  assert.equal(remainingBudget(week, txs), 147_000);
  assert.equal(
    actualBalance({ initialIncome: 1_050_000, weeks: [week], transactions: txs }),
    947_000,
  );
  const report = weeklyReportText({
    week,
    transactions: txs,
    saldo: 947_000,
  });
  assert.match(report, /Periode: 09-11-2026 – 15-11-2026/);
  assert.match(report, /Anggaran pengeluaran: Rp200\.000/);
  assert.match(report, /🍚 Makan: Rp53\.000/);
  assert.match(report, /Total pengeluaran: Rp53\.000/);
  assert.match(report, /Sisa anggaran: Rp147\.000/);
  assert.match(report, /Tabungan wajib: Rp50\.000/);
  assert.match(report, /Saldo aktual: Rp947\.000/);
  assert.match(report, /Jumlah transaksi: 1/);
  assert.match(report, /nasi/);
});

test("extra savings do not reduce the weekly allowance, but do reduce saldo", () => {
  const txs = [
    tx({ id: "a", amount: 53_000, category: "makan" }),
    tx({ id: "b", amount: 10_000, category: "tabungan_tambahan" }),
  ];
  assert.equal(extraSavingsTotal(txs), 10_000);
  assert.equal(remainingBudget(week, txs), 147_000);
  assert.equal(
    actualBalance({ initialIncome: 1_050_000, weeks: [week], transactions: txs }),
    937_000,
  );
});

test("additional income increases saldo only", () => {
  const txs = [
    tx({ id: "a", amount: 53_000, category: "makan" }),
    tx({ id: "c", amount: 20_000, category: "pemasukan", kind: "income" }),
  ];
  assert.equal(remainingBudget(week, txs), 147_000);
  assert.equal(
    actualBalance({ initialIncome: 1_050_000, weeks: [week], transactions: txs }),
    967_000,
  );
});

test("deleting a transaction removes it once from saldo and the report", () => {
  const makan = tx({ id: "a", amount: 53_000, category: "makan" });
  const extra = tx({ id: "b", amount: 10_000, category: "tabungan_tambahan" });
  const kept = [extra];
  assert.equal(remainingBudget(week, kept), 200_000);
  assert.equal(
    actualBalance({ initialIncome: 1_050_000, weeks: [week], transactions: kept }),
    990_000,
  );
  assert.equal(consumptiveTotal([makan, makan]), 106_000);
  assert.equal(consumptiveTotal([makan]), 53_000);
});

test("carry is applied once and discard restores the base budget", () => {
  const remaining = 147_000;
  assert.equal(carryAmount("carry", remaining), 147_000);
  assert.equal(carryAmount("discard", remaining), 0);
  assert.equal(weekAllowance({ baseBudget: 200_000, carryIn: carryAmount("carry", remaining) }), 347_000);
  assert.equal(weekAllowance({ baseBudget: 200_000, carryIn: carryAmount("discard", remaining) }), 200_000);
  assert.equal(weekAllowance({ baseBudget: 200_000, carryIn: carryAmount("carry", -20_000) }), 180_000);
});

test("monthly comparison uses real totals and a running balance", () => {
  const months = buildMonths({
    initialIncome: 1_050_000,
    weeks: [week],
    transactions: [tx({ id: "a", amount: 53_000, category: "makan" })],
    today: "2026-11-12",
  });
  assert.equal(months.length, 1);
  assert.equal(months[0]?.label, "November 2026");
  assert.equal(months[0]?.consumptive, 53_000);
  assert.equal(months[0]?.byCategory.makan, 53_000);
  assert.equal(months[0]?.mandatory, 50_000);
  assert.equal(months[0]?.totalSavings, 50_000);
  assert.equal(months[0]?.endingBalance, 947_000);
});
