import { n as rupiah } from "./format-u2AwrQEj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/calc-DliDQ1dK.js
var CONSUMPTIVE_CATEGORIES = [
	"makan",
	"transport",
	"kuliah",
	"jajan",
	"kos"
];
var CATEGORIES = [
	{
		id: "makan",
		label: "Makan",
		emoji: "🍚",
		consumptive: true
	},
	{
		id: "transport",
		label: "Transport",
		emoji: "🚌",
		consumptive: true
	},
	{
		id: "kuliah",
		label: "Kuliah",
		emoji: "📚",
		consumptive: true
	},
	{
		id: "jajan",
		label: "Jajan",
		emoji: "🍪",
		consumptive: true
	},
	{
		id: "kos",
		label: "Kos",
		emoji: "🏠",
		consumptive: true
	},
	{
		id: "tabungan_tambahan",
		label: "Tabungan tambahan",
		emoji: "🐷",
		consumptive: false
	},
	{
		id: "pemasukan",
		label: "Pemasukan tambahan",
		emoji: "💰",
		consumptive: false
	}
];
var BY_ID = new Map(CATEGORIES.map((c) => [c.id, c]));
function categoryMeta(id) {
	return BY_ID.get(id);
}
function categoryLabel(id) {
	return categoryMeta(id)?.label ?? id;
}
function isConsumptive(category) {
	return CONSUMPTIVE_CATEGORIES.includes(category);
}
var EXPENSE_CATEGORIES = CATEGORIES.filter((c) => c.id !== "pemasukan");
/** Civil dates for the Monday–Sunday money week, always in Asia/Jakarta. */
var JAKARTA = "Asia/Jakarta";
function addDays(dateStr, days) {
	const [y, m, d] = dateStr.slice(0, 10).split("-").map(Number);
	const utc = new Date(Date.UTC(y, m - 1, d));
	utc.setUTCDate(utc.getUTCDate() + days);
	return utc.toISOString().slice(0, 10);
}
/** Monday of the week that contains `dateStr` (YYYY-MM-DD). */
function mondayOnOrBefore(dateStr) {
	const [y, m, d] = dateStr.slice(0, 10).split("-").map(Number);
	const utc = new Date(Date.UTC(y, m - 1, d));
	const day = utc.getUTCDay();
	const delta = day === 0 ? -6 : 1 - day;
	utc.setUTCDate(utc.getUTCDate() + delta);
	return utc.toISOString().slice(0, 10);
}
function jakartaToday(now = /* @__PURE__ */ new Date()) {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: JAKARTA,
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).format(now);
}
function currentMonday(now = /* @__PURE__ */ new Date()) {
	return mondayOnOrBefore(jakartaToday(now));
}
/** `YYYY-MM-DDTHH:mm` in Jakarta, suitable for datetime-local. */
function jakartaNowLocalInput(now = /* @__PURE__ */ new Date()) {
	const parts = new Intl.DateTimeFormat("en-GB", {
		timeZone: JAKARTA,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23"
	}).formatToParts(now);
	const get = (type) => parts.find((p) => p.type === type)?.value ?? "";
	return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}
function formatIdDate(isoDate) {
	const [y, m, d] = isoDate.slice(0, 10).split("-");
	return `${d}-${m}-${y}`;
}
/** `2026-11-09 19:41` → `09-11-2026 19:41`. */
function formatIdDateTime(occurredAt) {
	const [date, time] = occurredAt.trim().split(/\s+/);
	return time ? `${formatIdDate(date)} ${time.slice(0, 5)}` : formatIdDate(date);
}
function datePart(occurredAt) {
	return occurredAt.slice(0, 10);
}
function inWeek(occurredAt, weekStart, weekEnd) {
	const d = datePart(occurredAt);
	return d >= weekStart && d <= weekEnd;
}
/** Interpret a datetime-local value as Jakarta wall time. */
function localInputToTimestamp(input) {
	const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/.exec(input);
	if (!match) return null;
	const [, date, hh, mm] = match;
	const hour = Number(hh);
	const minute = Number(mm);
	if (hour > 23 || minute > 59) return null;
	return `${date} ${hh}:${mm}:00+07`;
}
function localInputFromOccurred(occurredAt) {
	const match = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}):(\d{2})/.exec(occurredAt);
	if (!match) return `${occurredAt.slice(0, 10)}T12:00`;
	return `${match[1]}T${match[2]}:${match[3]}`;
}
function defaultWhenForWeek(weekStart, weekEnd, today, now = /* @__PURE__ */ new Date()) {
	if (today >= weekStart && today <= weekEnd) return jakartaNowLocalInput(now);
	return `${weekEnd}T12:00`;
}
var MONTHS = [
	"Januari",
	"Februari",
	"Maret",
	"April",
	"Mei",
	"Juni",
	"Juli",
	"Agustus",
	"September",
	"Oktober",
	"November",
	"Desember"
];
function monthLabel(key) {
	const [y, m] = key.split("-").map(Number);
	return `${MONTHS[(m ?? 1) - 1] ?? key} ${y}`;
}
function endOfMonth(key) {
	const [y, m] = key.split("-").map(Number);
	const day = new Date(Date.UTC(y, m, 0)).getUTCDate();
	return `${key}-${String(day).padStart(2, "0")}`;
}
function eachMonth(startKey, endKey) {
	const out = [];
	let [y, m] = startKey.split("-").map(Number);
	const [ey, em] = endKey.split("-").map(Number);
	while (y < ey || y === ey && m <= em) {
		out.push(`${y}-${String(m).padStart(2, "0")}`);
		m += 1;
		if (m === 13) {
			m = 1;
			y += 1;
		}
		if (out.length > 48) break;
	}
	return out;
}
function weekAllowance(week) {
	return week.baseBudget + week.carryIn;
}
function sumWhere(txs, pred) {
	let total = 0;
	for (const tx of txs) if (pred(tx)) total += tx.amount;
	return total;
}
function consumptiveTotal(txs) {
	return sumWhere(txs, (tx) => tx.kind === "expense" && isConsumptive(tx.category));
}
function extraSavingsTotal(txs) {
	return sumWhere(txs, (tx) => tx.kind === "expense" && tx.category === "tabungan_tambahan");
}
function incomeTotal(txs) {
	return sumWhere(txs, (tx) => tx.kind === "income");
}
function remainingBudget(week, txs) {
	return weekAllowance(week) - consumptiveTotal(txs);
}
function mandatoryTotal(weeks) {
	return weeks.reduce((sum, week) => sum + week.mandatoryAllocated, 0);
}
/**
* Saldo aktual = pemasukan awal + pemasukan tambahan
*   − pengeluaran konsumtif − tabungan tambahan
*   − tabungan wajib yang sudah dialokasikan (sekali per minggu).
* Tabungan tambahan tidak masuk ke sisa anggaran. Setiap transaksi dijumlah sekali.
*/
function actualBalance(input) {
	return input.initialIncome + incomeTotal(input.transactions) - consumptiveTotal(input.transactions) - extraSavingsTotal(input.transactions) - mandatoryTotal(input.weeks);
}
/** Carry is applied once, as a stored amount — never recomputed onto the next week later. */
function carryAmount(decision, remaining) {
	return decision === "carry" ? remaining : 0;
}
function isPendingCarry(week, currentMonday) {
	return week.status === "open" && week.weekStart < currentMonday;
}
function categoryTotals(txs) {
	const totals = {
		makan: 0,
		transport: 0,
		kuliah: 0,
		jajan: 0,
		kos: 0
	};
	for (const tx of txs) if (tx.kind === "expense" && isConsumptive(tx.category)) totals[tx.category] += tx.amount;
	return totals;
}
function txsForWeek(transactions, weekId) {
	return transactions.filter((tx) => tx.weekId === weekId);
}
function weeklyReportText(input) {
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
		"Rincian transaksi:"
	];
	const sorted = [...txs].sort((a, b) => a.occurredAt.localeCompare(b.occurredAt) || a.id.localeCompare(b.id));
	if (sorted.length === 0) lines.push("- Belum ada transaksi.");
	else for (const tx of sorted) {
		const note = tx.note.trim();
		const head = `- ${formatIdDateTime(tx.occurredAt)} · ${categoryLabel(tx.category)} · ${rupiah(tx.amount)}`;
		lines.push(note ? `${head} · ${note}` : head);
	}
	return lines.join("\n");
}
function buildMonths(input) {
	if (input.weeks.length === 0 && input.transactions.length === 0) return [];
	const keys = /* @__PURE__ */ new Set();
	for (const week of input.weeks) keys.add(week.weekStart.slice(0, 7));
	for (const tx of input.transactions) keys.add(tx.occurredAt.slice(0, 7));
	keys.add(input.today.slice(0, 7));
	const sorted = [...keys].filter((key) => /^\d{4}-\d{2}$/.test(key)).sort();
	if (sorted.length === 0) return [];
	return eachMonth(sorted[0], sorted[sorted.length - 1]).map((key) => {
		const endDate = endOfMonth(key);
		const txs = input.transactions.filter((tx) => tx.occurredAt.slice(0, 7) === key);
		const extraSavings = extraSavingsTotal(txs);
		const mandatory = input.weeks.filter((week) => week.weekStart.slice(0, 7) === key).reduce((sum, week) => sum + week.mandatoryAllocated, 0);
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
				transactions: txsToDate
			})
		};
	});
}
//#endregion
export { weekAllowance as C, txsForWeek as S, isPendingCarry as _, addDays as a, localInputToTimestamp as b, categoryLabel as c, defaultWhenForWeek as d, extraSavingsTotal as f, incomeTotal as g, inWeek as h, actualBalance as i, categoryTotals as l, formatIdDateTime as m, CONSUMPTIVE_CATEGORIES as n, buildMonths as o, formatIdDate as p, EXPENSE_CATEGORIES as r, carryAmount as s, CATEGORIES as t, currentMonday as u, jakartaToday as v, weeklyReportText as w, remainingBudget as x, localInputFromOccurred as y };
