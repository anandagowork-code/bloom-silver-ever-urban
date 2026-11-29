import { o as __toESM } from "../_runtime.mjs";
import { Z as require_react, w as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as rupiah } from "./format-u2AwrQEj.mjs";
import { c as categoryLabel, m as formatIdDateTime, t as CATEGORIES } from "./calc-DliDQ1dK.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as deleteTransaction, n as useFinance } from "./router-DfDM69Ea.mjs";
import { n as Dialog, r as EmptyNote, t as Button } from "./bits-o9MBa2TD.mjs";
import { n as ScreenState, t as AppShell } from "./shell-CpbVJRkO.mjs";
import { t as TransactionEditor } from "./transaction-editor-EyhP7ykd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/riwayat-BFLqWxS6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function HistoryScreen() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScreenState, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HistoryBody, {}) });
}
function HistoryBody() {
	const { bundle, refresh } = useFinance();
	const [filter, setFilter] = (0, import_react.useState)("semua");
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [pendingDelete, setPendingDelete] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	if (!bundle) return null;
	if (!bundle.settings.onboarded) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyNote, { children: "Selesaikan pengaturan awal di Beranda dulu." });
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold",
				children: "Riwayat"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2 overflow-x-auto pb-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterChip, {
					active: filter === "semua",
					onClick: () => setFilter("semua"),
					children: "Semua"
				}), CATEGORIES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterChip, {
					active: filter === item.id,
					onClick: () => setFilter(item.id),
					children: item.label
				}, item.id))]
			}),
			rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyNote, { children: "Belum ada transaksi pada filter ini." }) : null,
			rows.map((tx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-base font-semibold",
								children: categoryLabel(tx.category)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: formatIdDateTime(tx.occurredAt)
							}),
							tx.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-base",
								children: tx.note
							}) : null
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: `text-lg font-semibold tabular-nums ${tx.kind === "income" ? "text-primary" : "text-ink"}`,
							children: [tx.kind === "income" ? "+" : "", rupiah(tx.amount)]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 grid grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							tone: "ghost",
							onClick: () => setEditing(tx.id),
							children: "Ubah"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							tone: "danger",
							onClick: () => setPendingDelete(tx),
							children: "Hapus"
						})]
					}),
					editing === tx.id && editingWeek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 border-t border-line pt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TransactionEditor, {
							bundle,
							week: editingWeek,
							initial: tx,
							onDone: () => {
								setEditing(null);
								refresh();
							}
						})
					}) : null
				]
			}, tx.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
				open: pendingDelete !== null,
				title: "Hapus transaksi?",
				children: [
					pendingDelete ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						categoryLabel(pendingDelete.category),
						" ",
						rupiah(pendingDelete.amount),
						" pada",
						" ",
						formatIdDateTime(pendingDelete.occurredAt),
						" akan dihapus. Saldo dan laporan dihitung ulang."
					] }) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						tone: "danger",
						disabled: busy,
						onClick: () => void confirmDelete(),
						children: busy ? "Menghapus…" : "Ya, hapus"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						tone: "ghost",
						disabled: busy,
						onClick: () => setPendingDelete(null),
						children: "Batalkan"
					})
				]
			})
		]
	});
}
function FilterChip({ active, onClick, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		className: `shrink-0 rounded-full border px-3 py-2 text-sm font-semibold ${active ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface text-ink"}`,
		children
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HistoryScreen, {}) });
//#endregion
export { SplitComponent as component };
