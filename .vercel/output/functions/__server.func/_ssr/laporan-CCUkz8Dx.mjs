import { o as __toESM } from "../_runtime.mjs";
import { Z as require_react, w as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as rupiah } from "./format-u2AwrQEj.mjs";
import { S as txsForWeek, c as categoryLabel, i as actualBalance, n as CONSUMPTIVE_CATEGORIES, o as buildMonths, w as weeklyReportText } from "./calc-DliDQ1dK.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as useFinance } from "./router-DfDM69Ea.mjs";
import { r as EmptyNote, t as Button } from "./bits-o9MBa2TD.mjs";
import { n as ScreenState, t as AppShell } from "./shell-CpbVJRkO.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/laporan-CCUkz8Dx.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ReportsScreen() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScreenState, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportsBody, {}) });
}
function ReportsBody() {
	const { bundle } = useFinance();
	const [mode, setMode] = (0, import_react.useState)("minggu");
	if (!bundle || !bundle.settings.onboarded) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyNote, { children: "Selesaikan pengaturan awal di Beranda dulu." });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold",
				children: "Laporan"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabButton, {
					active: mode === "minggu",
					onClick: () => setMode("minggu"),
					children: "Mingguan"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabButton, {
					active: mode === "bulan",
					onClick: () => setMode("bulan"),
					children: "Bulanan"
				})]
			}),
			mode === "minggu" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Weekly, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Monthly, {})
		]
	});
}
function Weekly() {
	const { bundle } = useFinance();
	const weeks = [...bundle?.weeks ?? []].reverse();
	const [weekId, setWeekId] = (0, import_react.useState)(weeks[0]?.id ?? "");
	if (!bundle) return null;
	const week = bundle.weeks.find((item) => item.id === weekId) ?? weeks[0];
	if (!week) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyNote, { children: "Belum ada periode." });
	const saldo = actualBalance({
		initialIncome: bundle.settings.initialIncome,
		weeks: bundle.weeks,
		transactions: bundle.transactions
	});
	const text = weeklyReportText({
		week,
		transactions: bundle.transactions,
		saldo
	});
	const count = txsForWeek(bundle.transactions, week.id).length;
	async function copy() {
		try {
			await navigator.clipboard.writeText(text);
			toast.success("Laporan disalin.");
		} catch {
			toast.error("Tidak bisa menyalin. Pilih teks laporan secara manual.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block text-sm font-medium",
				children: ["Periode", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					className: "mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-3 text-base",
					value: week.id,
					onChange: (event) => setWeekId(event.target.value),
					children: weeks.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
						value: item.id,
						children: [
							item.weekStart,
							" – ",
							item.weekEnd,
							item.status === "closed" ? " · arsip" : " · berjalan"
						]
					}, item.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
				className: "overflow-x-auto rounded-2xl border border-line bg-surface p-4 text-base leading-relaxed whitespace-pre-wrap text-ink",
				children: text
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				tone: "ghost",
				onClick: () => void copy(),
				children: "Salin laporan"
			}),
			week.status === "closed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					"Sisa yang dibawa saat penutupan: ",
					rupiah(week.carriedOut),
					". Angka itu tidak diterapkan ulang jika transaksi lama diubah. Jumlah transaksi periode ini: ",
					count,
					". Saldo aktual di laporan adalah saldo akun saat ini."
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Saldo aktual di laporan sama dengan saldo di beranda."
			})
		]
	});
}
function Monthly() {
	const { bundle } = useFinance();
	if (!bundle) return null;
	const months = buildMonths({
		initialIncome: bundle.settings.initialIncome,
		weeks: bundle.weeks,
		transactions: bundle.transactions,
		today: bundle.today
	});
	const [key, setKey] = (0, import_react.useState)(months[months.length - 1]?.key ?? "");
	const month = months.find((item) => item.key === key) ?? months[months.length - 1];
	if (!month) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyNote, { children: "Belum ada data bulanan." });
	const saldo = actualBalance({
		initialIncome: bundle.settings.initialIncome,
		weeks: bundle.weeks,
		transactions: bundle.transactions
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonthChart, { months }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block text-sm font-medium",
				children: ["Bulan", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					className: "mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-3 text-base",
					value: month.key,
					onChange: (event) => setKey(event.target.value),
					children: [...months].reverse().map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: item.key,
						children: item.label
					}, item.key))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-2 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Total pengeluaran",
						value: rupiah(month.consumptive)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Total tabungan",
						value: rupiah(month.totalSavings)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Tabungan wajib",
						value: rupiah(month.mandatory)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Tabungan tambahan",
						value: rupiah(month.extraSavings)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Pemasukan tambahan",
						value: rupiah(month.additionalIncome)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Saldo akhir bulan",
						value: rupiah(month.endingBalance)
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-base font-semibold",
					children: "Pengeluaran per kategori"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 grid gap-2",
					children: CONSUMPTIVE_CATEGORIES.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between gap-3 text-base",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: categoryLabel(id) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold tabular-nums",
							children: rupiah(month.byCategory[id])
						})]
					}, id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-base font-semibold",
					children: "Perbandingan bulanan"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full min-w-full text-left text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "text-muted",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 pr-3 font-medium",
									children: "Bulan"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 pr-3 font-medium",
									children: "Pengeluaran"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 pr-3 font-medium",
									children: "Tabungan"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 font-medium",
									children: "Saldo akhir"
								})
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: months.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-line",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 pr-3",
									children: item.label
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 pr-3 tabular-nums",
									children: rupiah(item.consumptive)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 pr-3 tabular-nums",
									children: rupiah(item.totalSavings)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 tabular-nums",
									children: rupiah(item.endingBalance)
								})
							]
						}, item.key)) })]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					"Saldo aktual saat ini ",
					rupiah(saldo),
					"."
				]
			})
		]
	});
}
function Stat({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-lg font-semibold tabular-nums",
			children: value
		})]
	});
}
function TabButton({ active, onClick, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		className: `min-h-11 rounded-xl border text-base font-semibold ${active ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface text-ink"}`,
		children
	});
}
function MonthChart({ months }) {
	const [Chart, setChart] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		import("./month-chart-BMbglU_N.mjs").then((mod) => setChart(() => mod.MonthChart));
	}, []);
	if (!Chart) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-56 animate-pulse rounded-2xl bg-primary-soft" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chart, { months });
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportsScreen, {}) });
//#endregion
export { SplitComponent as component };
