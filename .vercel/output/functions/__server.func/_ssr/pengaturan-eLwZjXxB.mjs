import { o as __toESM } from "../_runtime.mjs";
import { Z as require_react, w as require_jsx_runtime, x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as signOut, t as authClient } from "./client-IWHfIGH2.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as deleteAllTransactions, n as useFinance, o as regenerateRecoveryCode, s as resetFinance, u as saveSettings } from "./router-DfDM69Ea.mjs";
import { i as Field, n as Dialog, o as MoneyInput, t as Button } from "./bits-o9MBa2TD.mjs";
import { n as ScreenState, t as AppShell } from "./shell-CpbVJRkO.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/pengaturan-eLwZjXxB.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SettingsScreen() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScreenState, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsBody, {}) });
}
function SettingsBody() {
	const { bundle, refresh, showRecovery } = useFinance();
	const [income, setIncome] = (0, import_react.useState)(bundle?.settings.initialIncome ?? 0);
	const [budget, setBudget] = (0, import_react.useState)(bundle?.settings.weeklyBudget ?? 2e5);
	const [savings, setSavings] = (0, import_react.useState)(bundle?.settings.mandatorySavings ?? 5e4);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [confirm, setConfirm] = (0, import_react.useState)(null);
	const [currentPassword, setCurrentPassword] = (0, import_react.useState)("");
	const [newPassword, setNewPassword] = (0, import_react.useState)("");
	const [signingOut, setSigningOut] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!bundle) return;
		setIncome(bundle.settings.initialIncome);
		setBudget(bundle.settings.weeklyBudget);
		setSavings(bundle.settings.mandatorySavings);
	}, [bundle]);
	if (!bundle) return null;
	async function save() {
		if (income === null || budget === null || savings === null) return;
		setBusy("save");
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
			toast.success(bundle?.settings.onboarded ? "Nominal diperbarui." : "Pengaturan awal disimpan.");
			await refresh();
		} catch (caught) {
			toast.error(caught instanceof Error ? caught.message : "Gagal menyimpan.");
		} finally {
			setBusy(null);
		}
	}
	async function wipeTransactions() {
		setBusy("transactions");
		try {
			const result = await deleteAllTransactions();
			if (!result.ok) {
				toast.error(result.message);
				return;
			}
			toast.success("Seluruh transaksi dihapus.");
			setConfirm(null);
			await refresh();
		} catch (caught) {
			toast.error(caught instanceof Error ? caught.message : "Gagal menghapus.");
		} finally {
			setBusy(null);
		}
	}
	async function resetAll() {
		setBusy("reset");
		try {
			const result = await resetFinance();
			if (!result.ok) {
				toast.error(result.message);
				return;
			}
			toast.success("Data keuangan direset.");
			setConfirm(null);
			await refresh();
		} catch (caught) {
			toast.error(caught instanceof Error ? caught.message : "Gagal mereset.");
		} finally {
			setBusy(null);
		}
	}
	async function changePassword() {
		if (newPassword.length < 8) {
			toast.error("Kata sandi baru minimal 8 karakter.");
			return;
		}
		setBusy("password");
		try {
			const { error } = await authClient.changePassword({
				currentPassword,
				newPassword,
				revokeOtherSessions: true
			});
			if (error) {
				toast.error(error.message ?? "Kata sandi lama tidak cocok.");
				return;
			}
			setCurrentPassword("");
			setNewPassword("");
			toast.success("Kata sandi diubah.");
		} catch (caught) {
			toast.error(caught instanceof Error ? caught.message : "Gagal mengubah kata sandi.");
		} finally {
			setBusy(null);
		}
	}
	async function newCode() {
		setBusy("code");
		try {
			const result = await regenerateRecoveryCode();
			if (!result.ok) {
				toast.error(result.message);
				return;
			}
			showRecovery(result.code);
		} catch (caught) {
			toast.error(caught instanceof Error ? caught.message : "Gagal membuat kode.");
		} finally {
			setBusy(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold",
				children: "Pengaturan"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "grid gap-4 rounded-2xl border border-line bg-surface p-4",
				onSubmit: (event) => {
					event.preventDefault();
					save();
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Nominal"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Pemasukan awal",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyInput, {
							id: "income",
							value: income,
							onChange: setIncome,
							allowZero: true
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Perubahan anggaran dan tabungan wajib berlaku untuk minggu yang sedang berjalan, bukan untuk arsip."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						disabled: busy !== null || income === null || budget === null || savings === null,
						children: busy === "save" ? "Menyimpan…" : "Simpan nominal"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-3 rounded-2xl border border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Arsip"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Laporan minggu yang sudah ditutup tetap tersimpan."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/laporan",
						className: "inline-flex min-h-11 items-center justify-center rounded-xl border border-line px-4 py-3 text-base font-semibold",
						children: "Lihat arsip laporan"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-3 rounded-2xl border border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Akun"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Kata sandi saat ini",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							autoComplete: "current-password",
							className: "w-full rounded-xl border border-line bg-surface px-3 py-3 text-base",
							value: currentPassword,
							onChange: (event) => setCurrentPassword(event.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Kata sandi baru",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							autoComplete: "new-password",
							className: "w-full rounded-xl border border-line bg-surface px-3 py-3 text-base",
							value: newPassword,
							onChange: (event) => setNewPassword(event.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						tone: "ghost",
						disabled: busy !== null,
						onClick: () => void changePassword(),
						children: busy === "password" ? "Menyimpan…" : "Ubah kata sandi"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						tone: "ghost",
						disabled: busy !== null,
						onClick: () => void newCode(),
						children: busy === "code" ? "Membuat…" : "Buat ulang kode pemulihan"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						tone: "ghost",
						disabled: signingOut,
						onClick: () => {
							setSigningOut(true);
							signOut("/login").catch(() => setSigningOut(false));
						},
						children: signingOut ? "Keluar…" : "Keluar"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-3 rounded-2xl border border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Data"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Hapus satu transaksi dari menu Riwayat. Di sini Anda bisa menghapus semua transaksi atau mereset seluruh data keuangan. Akun tidak ikut terhapus."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						tone: "danger",
						disabled: busy !== null,
						onClick: () => setConfirm("transactions"),
						children: "Hapus seluruh transaksi"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						tone: "danger",
						disabled: busy !== null,
						onClick: () => setConfirm("reset"),
						children: "Reset data keuangan"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-4 text-sm text-muted",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Pasang aplikasi ini di layar utama Android lewat menu browser (Tambahkan ke layar utama). Untuk iPhone, buka petunjuk pemasangan." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					className: "mt-2 inline-block font-semibold text-primary",
					href: "/?install=1&platform=ios",
					children: "Cara pasang di iPhone"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
				open: confirm === "transactions",
				title: "Hapus seluruh transaksi?",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Semua pemasukan dan pengeluaran akan hilang. Minggu dan tabungan wajib yang sudah dialokasikan tetap ada. Saldo dihitung ulang." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						tone: "danger",
						disabled: busy !== null,
						onClick: () => void wipeTransactions(),
						children: busy === "transactions" ? "Menghapus…" : "Ya, hapus semua transaksi"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						tone: "ghost",
						disabled: busy !== null,
						onClick: () => setConfirm(null),
						children: "Batalkan"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
				open: confirm === "reset",
				title: "Reset data keuangan?",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Transaksi, arsip minggu, anggaran, tabungan wajib, dan pemasukan awal kembali ke awal. Akun dan kata sandi tidak berubah." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						tone: "danger",
						disabled: busy !== null,
						onClick: () => void resetAll(),
						children: busy === "reset" ? "Mereset…" : "Ya, reset data"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						tone: "ghost",
						disabled: busy !== null,
						onClick: () => setConfirm(null),
						children: "Batalkan"
					})
				]
			})
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsScreen, {}) });
//#endregion
export { SplitComponent as component };
