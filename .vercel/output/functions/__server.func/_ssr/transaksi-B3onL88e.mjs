import { w as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { p as formatIdDate } from "./calc-DliDQ1dK.mjs";
import { n as useFinance } from "./router-DfDM69Ea.mjs";
import { r as EmptyNote } from "./bits-o9MBa2TD.mjs";
import { n as ScreenState, t as AppShell } from "./shell-CpbVJRkO.mjs";
import { t as TransactionEditor } from "./transaction-editor-EyhP7ykd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/transaksi-B3onL88e.js
var import_jsx_runtime = require_jsx_runtime();
function TransaksiPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScreenState, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TransaksiBody, {}) });
}
function TransaksiBody() {
	const { bundle, refresh } = useFinance();
	if (!bundle || !bundle.settings.onboarded) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyNote, { children: "Selesaikan pengaturan awal di Beranda dulu." });
	const week = bundle.weeks.find((item) => item.status === "open");
	if (!week) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyNote, { children: "Minggu berjalan belum tersedia." });
	const pending = week.weekStart < bundle.currentMonday;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "text-2xl font-semibold",
			children: "Transaksi"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-sm text-muted",
			children: [
				pending ? "Masih masuk periode yang belum ditutup" : "Periode",
				" ",
				formatIdDate(week.weekStart),
				" –",
				" ",
				formatIdDate(week.weekEnd),
				". Simpan hanya setelah konfirmasi."
			]
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TransactionEditor, {
			bundle,
			week,
			onDone: () => void refresh()
		})]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TransaksiPage, {}) });
//#endregion
export { SplitComponent as component };
