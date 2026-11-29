import { o as __toESM } from "../_runtime.mjs";
import { S as Navigate, Z as require_react, w as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as signIn, t as authClient } from "./client-IWHfIGH2.mjs";
import { t as GROK_PROVIDERS } from "./server-xxWK9Kdl.mjs";
import { c as resetPasswordWithCode, p as useCurrentUserState } from "./router-DfDM69Ea.mjs";
import { i as Field, s as inputClass, t as Button } from "./bits-o9MBa2TD.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/login-BDYwzAfQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function LoginPage() {
	const { user, isPending } = useCurrentUserState();
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => setReady(true), []);
	if (!ready || isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", { className: "min-h-dvh bg-primary" });
	if (user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, { to: "/" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoginForm, {});
}
function LoginForm() {
	const [mode, setMode] = (0, import_react.useState)("masuk");
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [code, setCode] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	async function remember(response) {
		const token = response.headers.get("set-auth-token");
		if (!token) return;
		try {
			sessionStorage.setItem("grok-auth.bearer-token", token);
		} catch {}
	}
	async function onSubmit(event) {
		event.preventDefault();
		setError(null);
		setMessage(null);
		setBusy(true);
		const cleanEmail = email.trim().toLowerCase();
		try {
			if (mode === "lupa") {
				const result = await resetPasswordWithCode({ data: {
					email: cleanEmail,
					code,
					newPassword: password
				} });
				if (!result.ok) {
					setError(result.message);
					return;
				}
				setMessage("Kata sandi diperbarui. Silakan masuk.");
				setMode("masuk");
				setPassword("");
				setCode("");
				return;
			}
			if (password.length < 8) {
				setError("Kata sandi minimal 8 karakter.");
				return;
			}
			if (mode === "daftar") {
				if (name.trim().length < 2) {
					setError("Isi nama.");
					return;
				}
				const { error: signError } = await authClient.signUp.email({
					email: cleanEmail,
					password,
					name: name.trim(),
					fetchOptions: { onSuccess: (ctx) => void remember(ctx.response) }
				});
				if (signError) {
					setError(mapAuthError(signError.message, "Gagal membuat akun."));
					return;
				}
			} else {
				const { error: signError } = await authClient.signIn.email({
					email: cleanEmail,
					password,
					fetchOptions: { onSuccess: (ctx) => void remember(ctx.response) }
				});
				if (signError) {
					setError(mapAuthError(signError.message, "Email atau kata sandi salah."));
					return;
				}
			}
			window.location.assign("/");
		} catch (caught) {
			setError(caught instanceof Error ? caught.message : "Gagal masuk.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "min-h-dvh bg-primary px-4 py-10 text-primary-fg",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto w-full max-w-md",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold tracking-wide",
					children: "KEUANGAN PRIBADI"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-serif text-4xl font-semibold text-balance",
					children: "Uang mingguan, satu akun."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-primary-fg/80",
					children: "Data tiap akun terpisah dan tersimpan online, jadi saldo yang sama muncul di HP lain."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 rounded-3xl bg-surface p-5 text-ink",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModeButton, {
									active: mode === "masuk",
									onClick: () => setMode("masuk"),
									children: "Masuk"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModeButton, {
									active: mode === "daftar",
									onClick: () => setMode("daftar"),
									children: "Daftar"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModeButton, {
									active: mode === "lupa",
									onClick: () => setMode("lupa"),
									children: "Lupa"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "mt-4 grid gap-3",
							onSubmit: (event) => void onSubmit(event),
							children: [
								mode === "daftar" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Nama",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "name",
										className: inputClass,
										value: name,
										onChange: (event) => setName(event.target.value),
										required: true
									})
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Email",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "email",
										type: "email",
										autoComplete: "email",
										className: inputClass,
										value: email,
										onChange: (event) => setEmail(event.target.value),
										required: true
									})
								}),
								mode === "lupa" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Kode pemulihan",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "recovery",
										className: inputClass,
										autoComplete: "off",
										value: code,
										onChange: (event) => setCode(event.target.value),
										required: true
									})
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: mode === "lupa" ? "Kata sandi baru" : "Kata sandi",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "password",
										type: "password",
										autoComplete: mode === "masuk" ? "current-password" : "new-password",
										className: inputClass,
										value: password,
										onChange: (event) => setPassword(event.target.value),
										required: true,
										minLength: 8
									})
								}),
								mode === "lupa" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted",
									children: "Masukkan kode yang ditampilkan saat pertama kali masuk. Kode tidak dikirim lewat email. Jika masih masuk di perangkat lain, buat kode baru dari Pengaturan."
								}) : null,
								error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-danger",
									children: error
								}) : null,
								message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-primary",
									children: message
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "submit",
									disabled: busy || false,
									children: busy ? "Memproses…" : mode === "daftar" ? "Buat akun" : mode === "lupa" ? "Simpan kata sandi" : "Masuk"
								})
							]
						}),
						mode !== "lupa" && true ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 grid gap-2",
							children: GROK_PROVIDERS.map((provider) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								tone: "ghost",
								onClick: () => {
									signIn(provider.providerId, { callbackURL: "/" }).catch((caught) => {
										setError(caught instanceof Error ? caught.message : "Gagal masuk.");
									});
								},
								children: ["Lanjut dengan ", provider.label]
							}, provider.providerId))
						}) : null
					]
				})
			]
		})
	});
}
function ModeButton({ active, onClick, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		className: `min-h-11 rounded-xl text-sm font-semibold ${active ? "bg-primary text-primary-fg" : "bg-primary-soft text-primary"}`,
		children
	});
}
function mapAuthError(message, fallback) {
	const text = (message ?? "").toLowerCase();
	if (text.includes("exist") || text.includes("already")) return "Email ini sudah terdaftar. Silakan masuk.";
	if (text.includes("password") && text.includes("invalid")) return "Email atau kata sandi salah.";
	if (text.includes("invalid email") || text.includes("user")) return "Email atau kata sandi salah.";
	if (text.includes("password")) return "Kata sandi minimal 8 karakter.";
	if (text.includes("origin")) return "Login ditolak. Muat ulang halaman, lalu coba lagi.";
	return message || fallback;
}
//#endregion
export { LoginPage as component };
