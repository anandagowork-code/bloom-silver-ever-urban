import { w as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as rupiah, r as rupiahShort } from "./format-u2AwrQEj.mjs";
import { a as ResponsiveContainer, i as Bar, n as YAxis, o as Tooltip, r as XAxis, t as BarChart } from "../_libs/recharts+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/month-chart-BMbglU_N.js
var import_jsx_runtime = require_jsx_runtime();
function MonthChart({ months }) {
	const data = months.map((month) => ({
		name: month.label.split(" ")[0]?.slice(0, 3) ?? month.key,
		pengeluaran: month.consumptive
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-base font-semibold",
			children: "Grafik pengeluaran"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-3 h-56",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
				width: "100%",
				height: "100%",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
					data,
					margin: {
						top: 8,
						right: 0,
						left: 0,
						bottom: 0
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
							dataKey: "name",
							tick: {
								fill: "var(--color-muted)",
								fontSize: 12
							},
							axisLine: false,
							tickLine: false
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
							width: 48,
							tickFormatter: (value) => rupiahShort(value),
							tick: {
								fill: "var(--color-muted)",
								fontSize: 12
							},
							axisLine: false,
							tickLine: false
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
							cursor: { fill: "var(--color-primary-soft)" },
							formatter: (value) => [rupiah(Number(value)), "Pengeluaran"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
							dataKey: "pengeluaran",
							fill: "var(--color-primary)",
							radius: [
								8,
								8,
								0,
								0
							]
						})
					]
				})
			})
		})]
	});
}
//#endregion
export { MonthChart };
