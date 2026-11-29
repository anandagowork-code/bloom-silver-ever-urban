import { o as __toESM } from "../_runtime.mjs";
import { Z as require_react, w as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as rupiah } from "./format-u2AwrQEj.mjs";
import { S as txsForWeek, c as categoryLabel, d as defaultWhenForWeek, f as extraSavingsTotal, i as actualBalance, r as EXPENSE_CATEGORIES, x as remainingBudget, y as localInputFromOccurred } from "./calc-DliDQ1dK.mjs";
import { c as House, f as Bus, l as GraduationCap, n as Utensils, o as PiggyBank, t as Wallet, u as Cookie } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { d as updateTransaction, r as addTransaction } from "./router-DfDM69Ea.mjs";
import { i as Field, o as MoneyInput, s as inputClass, t as Button } from "./bits-o9MBa2TD.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/transaction-editor-EyhP7ykd.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ICONS = {
	makan: Utensils,
	transport: Bus,
	kuliah: GraduationCap,
	jajan: Cookie,
	kos: House,
	tabungan_tambahan: PiggyBank,
	pemasukan: Wallet
};
function TransactionEditor({ bundle, week, initial, onDone }) {
	const [kind, setKind] = (0, import_react.useState)(initial?.kind ?? "expense");
	const [category, setCategory] = (0, import_react.useState)(initial && initial.category !== "pemasukan" ? initial.category : "makan");
	const [amount, setAmount] = (0, import_react.useState)(initial?.amount ?? null);
	const [note, setNote] = (0, import_react.useState)(initial?.note ?? "");
	const [when, setWhen] = (0, import_react.useState)(initial ? localInputFromOccurred(initial.occurredAt) : defaultWhenForWeek(week.weekStart, week.weekEnd, bundle.today));
	const [step, setStep] = (0, import_react.useState)("form");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const preview = (0, import_react.useMemo)(() => {
		if (amount === null) return null;
		const others = bundle.transactions.filter((tx) => tx.id !== initial?.id);
		const weekTxs = txsForWeek(others, week.id);
		const draft = {
			id: initial?.id ?? "draft",
			weekId: week.id,
			kind,
			category: kind === "income" ? "pemasukan" : category,
			amount,
			note,
			occurredAt: when.replace("T", " ")
		};
		const nextWeekTxs = [...weekTxs, draft];
		const nextAll = [...others, draft];
		return {
			remaining: remainingBudget(week, nextWeekTxs),
			extra: extraSavingsTotal(nextWeekTxs),
			saldo: actualBalance({
				initialIncome: bundle.settings.initialIncome,
				weeks: bundle.weeks,
				transactions: nextAll
			})
		};
	}, [
		amount,
		bundle,
		category,
		initial?.id,
		kind,
		note,
		week,
		when
	]);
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
			occurredLocal: when
		};
		try {
			const result = initial ? await updateTransaction({ data: {
				...payload,
				id: initial.id
			} }) : await addTransaction({ data: payload });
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
	if (step === "confirm" && amount !== null && preview) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "grid gap-3 rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold",
				children: "Konfirmasi transaksi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "grid gap-2 text-base",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Jenis",
						value: kind === "income" ? "Pemasukan" : "Pengeluaran"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Kategori",
						value: label
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Nominal",
						value: rupiah(amount)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Waktu",
						value: when.replace("T", " ")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Keterangan",
						value: note.trim() || "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Sisa anggaran setelah ini",
						value: rupiah(preview.remaining)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Saldo aktual setelah ini",
						value: rupiah(preview.saldo)
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: affectsBudget ? "Pengeluaran ini mengurangi sisa anggaran minggu ini." : "Nominal ini tidak mengurangi sisa anggaran belanja."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				disabled: busy,
				onClick: () => void save(),
				"data-testid": "confirm-save",
				children: busy ? "Menyimpan…" : "Simpan"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				tone: "ghost",
				disabled: busy,
				onClick: () => setStep("form"),
				children: "Batalkan, kembali ke formulir"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "grid gap-4",
		onSubmit: (event) => {
			event.preventDefault();
			if (amount === null) {
				toast.error("Isi nominal lebih dari nol.");
				return;
			}
			setStep("confirm");
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KindButton, {
					active: kind === "expense",
					onClick: () => setKind("expense"),
					children: "Pengeluaran"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KindButton, {
					active: kind === "income",
					onClick: () => setKind("income"),
					children: "Pemasukan"
				})]
			}),
			kind === "expense" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-2",
				children: EXPENSE_CATEGORIES.map((item) => {
					const Icon = ICONS[item.id];
					const active = category === item.id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setCategory(item.id),
						className: `flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm font-semibold ${active ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface text-ink"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
							className: "size-4 shrink-0",
							"aria-hidden": "true"
						}), item.label]
					}, item.id);
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Pemasukan tambahan menambah saldo dan tidak mengubah anggaran belanja."
			}),
			kind === "expense" && category === "tabungan_tambahan" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Tabungan tambahan tercatat terpisah dan tidak mengurangi sisa anggaran."
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Nominal",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyInput, {
					id: "amount",
					value: amount,
					onChange: setAmount
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Tanggal dan jam",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: "when",
					type: "datetime-local",
					required: true,
					className: inputClass,
					min: `${week.weekStart}T00:00`,
					max: `${week.weekEnd}T23:59`,
					value: when,
					onChange: (event) => setWhen(event.target.value)
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Keterangan",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: "note",
					className: inputClass,
					maxLength: 240,
					placeholder: "Opsional",
					value: note,
					onChange: (event) => setNote(event.target.value)
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				"data-testid": "review-transaction",
				children: "Lanjut ke konfirmasi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				tone: "ghost",
				onClick: initial ? onDone : resetForm,
				children: initial ? "Batalkan ubah" : "Batalkan input"
			})
		]
	});
}
function KindButton({ active, onClick, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		className: `min-h-11 rounded-xl border px-3 py-2 text-base font-semibold ${active ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface text-ink"}`,
		children
	});
}
function Row({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-start justify-between gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "text-right font-semibold tabular-nums",
			children: value
		})]
	});
}
//#endregion
export { TransactionEditor as t };
