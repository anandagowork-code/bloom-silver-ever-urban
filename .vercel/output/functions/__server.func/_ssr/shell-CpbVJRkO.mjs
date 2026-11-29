import { o as __toESM } from "../_runtime.mjs";
import { S as Navigate, Z as require_react, m as useRouterState, w as require_jsx_runtime, x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as rupiah } from "./format-u2AwrQEj.mjs";
import { S as txsForWeek, _ as isPendingCarry, p as formatIdDate, x as remainingBudget } from "./calc-DliDQ1dK.mjs";
import { a as Plus, c as House, d as ChartColumn, i as Settings, s as List } from "../_libs/lucide-react.mjs";
import { f as useCurrentUser, l as resolveCarry, n as useFinance, p as useCurrentUserState } from "./router-DfDM69Ea.mjs";
import { n as Dialog, t as Button } from "./bits-o9MBa2TD.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/shell-CpbVJRkO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Auth state components — plain wrappers around `useCurrentUserState()`.
*
* With auth on, visitors are signed out until they authenticate — in the sandbox
* live preview too, which does real sign-in. The shared dev user appears only
* when auth is disabled (`VITE_AUTH_ENABLED=false`, the shipped default).
* While the session is still resolving, gates that care about signed-out state
* render nothing so there's no signed-out flash on hard reload.
*/
/** Where `RedirectToSignIn` sends signed-out visitors. Create this route. */
var SIGN_IN_PATH = "/login";
/**
* Client-side redirect to the sign-in route (TanStack `<Navigate>` — NOT a full
* `window.location` reload). A hard navigation re-bootstraps the SPA and re-runs
* session loading, which feels like a second "Loading…" on /login.
*
* Guard routes by waiting out `isPending` first (see `use-current-user`), then
* render this.
*/
function RedirectToSignIn({ to = SIGN_IN_PATH }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, { to });
}
var TABS = [
	{
		to: "/",
		label: "Beranda",
		icon: House
	},
	{
		to: "/transaksi",
		label: "Transaksi",
		icon: Plus
	},
	{
		to: "/riwayat",
		label: "Riwayat",
		icon: List
	},
	{
		to: "/laporan",
		label: "Laporan",
		icon: ChartColumn
	},
	{
		to: "/pengaturan",
		label: "Pengaturan",
		icon: Settings
	}
];
function Skeleton() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto min-h-dvh max-w-lg px-4 py-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-6 w-40 animate-pulse rounded-lg bg-primary-soft" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-4 h-36 animate-pulse rounded-3xl bg-primary-soft" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-24 animate-pulse rounded-2xl bg-primary-soft" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-24 animate-pulse rounded-2xl bg-primary-soft" })]
			})
		]
	});
}
function AppShell({ children }) {
	const { user, isPending } = useCurrentUserState();
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => setReady(true), []);
	if (!ready || isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-bg text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Header, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "mx-auto w-full max-w-lg px-4 pt-4 pb-28",
				children
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CarryGate, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecoveryGate, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BottomNav, {})
		]
	});
}
function Header() {
	const user = useCurrentUser();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
		className: "sticky top-0 z-20 border-b border-line bg-bg/95 backdrop-blur",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto flex max-w-lg items-center justify-between px-4 py-3",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-base font-semibold text-primary",
					children: "Keuangan Pribadi"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "truncate text-sm text-muted",
					children: user?.primaryEmail ?? user?.displayName
				})]
			})
		})
	});
}
function BottomNav() {
	const pathname = useRouterState({ select: (state) => state.location.pathname });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		className: "nav-pad fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface",
		"aria-label": "Menu utama",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mx-auto grid max-w-lg grid-cols-5",
			children: TABS.map((tab) => {
				const active = pathname === tab.to;
				const Icon = tab.icon;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: tab.to,
					"aria-current": active ? "page" : void 0,
					className: `flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-sm font-medium ${active ? "text-primary" : "text-muted"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
						className: "size-5",
						strokeWidth: 1.75,
						"aria-hidden": "true"
					}), tab.label]
				}) }, tab.to);
			})
		})
	});
}
function CarryGate() {
	const { bundle, refresh } = useFinance();
	const [open, setOpen] = (0, import_react.useState)(true);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [message, setMessage] = (0, import_react.useState)(null);
	if (!bundle) return null;
	const week = bundle.weeks.find((item) => item.status === "open");
	if (!week || !isPendingCarry(week, bundle.currentMonday)) return null;
	const txs = txsForWeek(bundle.transactions, week.id);
	const remaining = remainingBudget(week, txs);
	async function choose(decision) {
		if (!week || busy) return;
		setBusy(decision);
		setMessage(null);
		try {
			const result = await resolveCarry({ data: {
				weekId: week.id,
				decision
			} });
			if (!result.ok) {
				setMessage(result.message);
				return;
			}
			await refresh();
		} catch (caught) {
			setMessage(caught instanceof Error ? caught.message : "Gagal menyimpan pilihan.");
		} finally {
			setBusy(null);
		}
	}
	const period = `${formatIdDate(week.weekStart)} – ${formatIdDate(week.weekEnd)}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [!open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-x-0 bottom-20 z-30 mx-auto w-full max-w-lg px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => setOpen(true),
			className: "w-full rounded-2xl bg-primary px-4 py-3 text-left text-sm font-semibold text-primary-fg",
			children: [
				"Minggu ",
				period,
				" menunggu keputusan sisa anggaran ",
				rupiah(remaining),
				"."
			]
		})
	}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
		open,
		title: "Minggu baru",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Periode ",
				period,
				" sudah berakhir. Sisa anggaran ",
				rupiah(remaining),
				". Pilihan ini hanya diterapkan sekali."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					"Tabungan wajib ",
					rupiah(week.mandatoryAllocated),
					" sudah dialokasikan dan tidak mengurangi sisa anggaran belanja. Tabungan tambahan juga tidak mengurangi sisa itu."
				]
			}),
			message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: message
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						disabled: busy !== null,
						onClick: () => void choose("carry"),
						children: busy === "carry" ? "Menyimpan…" : "Bawa sisa anggaran"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						tone: "ghost",
						disabled: busy !== null,
						onClick: () => void choose("discard"),
						children: busy === "discard" ? "Menyimpan…" : "Jangan bawa sisa anggaran"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						tone: "ghost",
						disabled: busy !== null,
						onClick: () => setOpen(false),
						children: "Nanti, saya periksa transaksi dulu"
					})
				]
			})
		]
	})] });
}
function RecoveryGate() {
	const { recoveryCode, dismissRecovery } = useFinance();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
		open: Boolean(recoveryCode),
		title: "Simpan kode pemulihan",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Kode ini hanya ditampilkan sekali. Dipakai jika lupa kata sandi. Aplikasi tidak mengirim email." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl bg-primary-soft px-3 py-3 text-center font-mono text-xl font-semibold tracking-wide text-primary",
				children: recoveryCode
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				onClick: dismissRecovery,
				children: "Saya sudah menyimpan kode"
			})
		]
	});
}
function ScreenState({ children }) {
	const { bundle, loading, error, refresh } = useFinance();
	if (!bundle && loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-28 animate-pulse rounded-3xl bg-primary-soft" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-24 animate-pulse rounded-2xl bg-primary-soft" })]
	});
	if (error && !bundle) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-line bg-surface p-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-base",
			children: error
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			type: "button",
			className: "mt-4",
			onClick: () => void refresh(),
			children: "Coba lagi"
		})]
	});
	if (!bundle) return null;
	return children;
}
//#endregion
export { ScreenState as n, AppShell as t };
