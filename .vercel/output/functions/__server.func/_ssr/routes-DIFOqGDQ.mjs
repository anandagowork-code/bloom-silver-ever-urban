import { o as __toESM } from "../_runtime.mjs";
import { Z as require_react, w as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as rupiah } from "./format-u2AwrQEj.mjs";
import { C as weekAllowance, S as txsForWeek, f as extraSavingsTotal, g as incomeTotal, i as actualBalance, l as categoryTotals, p as formatIdDate, x as remainingBudget } from "./calc-DliDQ1dK.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as useFinance, u as saveSettings } from "./router-DfDM69Ea.mjs";
import { a as Metric, i as Field, o as MoneyInput, t as Button } from "./bits-o9MBa2TD.mjs";
import { n as ScreenState, t as AppShell } from "./shell-CpbVJRkO.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-DIFOqGDQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Dashboard() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScreenState, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardBody, {}) });
}
function DashboardBody() {
	const { bundle, refresh } = useFinance();
	if (!bundle) return null;
	if (!bundle.settings.onboarded) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Onboarding, {});
	const week = bundle.weeks.find((item) => item.status === "open");
	if (!week) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-base text-muted",
		children: "Minggu ini belum siap. Muat ulang halaman."
	});
	const txs = txsForWeek(bundle.transactions, week.id);
	const spent = categoryTotals(txs);
	const consumptive = spent.makan + spent.transport + spent.kuliah + spent.jajan + spent.kos;
	const allowance = weekAllowance(week);
	const remaining = remainingBudget(week, txs);
	const extra = extraSavingsTotal(txs);
	const saldo = actualBalance({
		initialIncome: bundle.settings.initialIncome,
		weeks: bundle.weeks,
		transactions: bundle.transactions
	});
	const used = allowance <= 0 ? 0 : Math.min(100, Math.max(0, consumptive / allowance * 100));
	const pending = week.weekStart < bundle.currentMonday;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					pending ? "Periode yang belum ditutup" : "Periode minggu ini",
					": ",
					formatIdDate(week.weekStart),
					" –",
					" ",
					formatIdDate(week.weekEnd)
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl bg-primary px-5 py-6 text-primary-fg",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium",
						children: "Saldo aktual"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						"data-testid": "saldo-aktual",
						className: "mt-1 font-serif text-4xl leading-tight font-semibold tabular-nums",
						children: rupiah(saldo)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 text-sm text-primary-fg/80",
						children: [
							"Pemasukan awal ",
							rupiah(bundle.settings.initialIncome),
							incomeTotal(bundle.transactions) > 0 ? ` · pemasukan tambahan ${rupiah(incomeTotal(bundle.transactions))}` : ""
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
						label: "Anggaran minggu ini",
						value: rupiah(allowance),
						testId: "anggaran-minggu",
						hint: week.carryIn !== 0 ? `Dasar ${rupiah(week.baseBudget)} + sisa ${rupiah(week.carryIn)}` : "Termasuk sisa yang dibawa, bila ada"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
						label: "Total pengeluaran",
						value: rupiah(consumptive),
						testId: "total-pengeluaran",
						hint: "Makan, transport, kuliah, jajan, kos"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
						label: "Sisa anggaran",
						value: rupiah(remaining),
						testId: "sisa-anggaran",
						danger: remaining < 0,
						hint: "Tidak berkurang oleh tabungan"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
						label: "Tabungan wajib",
						value: rupiah(week.mandatoryAllocated),
						testId: "tabungan-wajib",
						hint: "Dialokasikan untuk minggu ini"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
						label: "Tabungan tambahan",
						value: rupiah(extra),
						testId: "tabungan-tambahan",
						hint: "Minggu ini, terpisah dari wajib"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
						label: "Pemasukan awal",
						value: rupiah(bundle.settings.initialIncome),
						testId: "pemasukan-awal"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-2 flex items-center justify-between text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted",
						children: "Pemakaian anggaran"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-semibold tabular-nums",
						children: [Math.round(used), "%"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-2 overflow-hidden rounded-full bg-primary-soft",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `h-full rounded-full ${remaining < 0 ? "bg-danger" : "bg-primary"}`,
						style: { width: `${used}%` }
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-left text-sm text-muted underline-offset-2 hover:underline",
				onClick: () => void refresh(),
				children: "Muat ulang angka"
			})
		]
	});
}
function Onboarding() {
	const { refresh } = useFinance();
	const [income, setIncome] = (0, import_react.useState)(null);
	const [budget, setBudget] = (0, import_react.useState)(2e5);
	const [savings, setSavings] = (0, import_react.useState)(5e4);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function start() {
		if (income === null || budget === null || savings === null) return;
		setBusy(true);
		try {
			const result = await saveSettings({ data: {
				initialIncome: income,
				weeklyBudget: budget,
				mandatorySavings: savings
			} });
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-3xl bg-primary px-5 py-6 text-primary-fg",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-3xl font-semibold text-balance",
				children: "Mulai dari saldo yang benar"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-primary-fg/80",
				children: "Isi pemasukan awal sekali. Anggaran dan tabungan wajib bisa diubah kapan saja."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "grid gap-4 rounded-2xl border border-line bg-surface p-4",
			onSubmit: (event) => {
				event.preventDefault();
				start();
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Pemasukan awal",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyInput, {
						id: "income",
						value: income,
						onChange: setIncome,
						allowZero: true,
						placeholder: "Contoh 1.050.000"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Anggaran mingguan",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyInput, {
						id: "budget",
						value: budget,
						onChange: setBudget,
						allowZero: true
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Tabungan wajib mingguan",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyInput, {
						id: "savings",
						value: savings,
						onChange: setSavings,
						allowZero: true
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					disabled: busy || income === null || budget === null || savings === null,
					children: busy ? "Menyimpan…" : "Mulai minggu ini"
				})
			]
		})]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dashboard, {}) });
//#endregion
export { SplitComponent as component };
