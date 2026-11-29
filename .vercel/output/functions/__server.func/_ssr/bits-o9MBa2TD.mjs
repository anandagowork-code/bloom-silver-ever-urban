import { w as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as parseRupiahInput } from "./format-u2AwrQEj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/bits-o9MBa2TD.js
var import_jsx_runtime = require_jsx_runtime();
function Field({ label, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mb-1.5 block text-sm font-medium text-ink",
			children: label
		}), children]
	});
}
var inputClass = "w-full rounded-xl border border-line bg-surface px-3 py-3 text-base text-ink outline-none focus:border-primary";
function Button({ tone = "primary", className = "", ...props }) {
	const tones = {
		primary: "bg-primary text-primary-fg hover:opacity-90",
		ghost: "border border-line bg-surface text-ink hover:bg-primary-soft",
		danger: "bg-danger text-primary-fg hover:opacity-90"
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		...props,
		className: `inline-flex min-h-11 items-center justify-center rounded-xl px-4 py-3 text-base font-semibold transition disabled:cursor-wait disabled:opacity-60 ${tones[tone]} ${className}`
	});
}
function MoneyInput({ id, value, onChange, allowZero = false, placeholder = "0" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		id,
		inputMode: "numeric",
		autoComplete: "off",
		placeholder,
		className: `${inputClass} text-xl font-semibold tabular-nums`,
		value: value === null ? "" : value.toLocaleString("id-ID"),
		onChange: (event) => onChange(parseRupiahInput(event.target.value, allowZero))
	});
}
function Dialog({ open, title, children }) {
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-40 flex items-end justify-center bg-ink/45 p-4 sm:items-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "dialog-title",
			className: "w-full max-w-md rounded-2xl bg-surface p-5 text-ink shadow-xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "dialog-title",
				className: "text-lg font-semibold text-balance",
				children: title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 space-y-3 text-base",
				children
			})]
		})
	});
}
function Metric({ label, value, hint, testId, danger = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				"data-testid": testId,
				className: `mt-1 text-xl font-semibold tabular-nums ${danger ? "text-danger" : "text-ink"}`,
				children: value
			}),
			hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: hint
			}) : null
		]
	});
}
function EmptyNote({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "rounded-2xl border border-dashed border-line bg-surface px-4 py-8 text-center text-base text-muted",
		children
	});
}
//#endregion
export { Metric as a, Field as i, Dialog as n, MoneyInput as o, EmptyNote as r, inputClass as s, Button as t };
