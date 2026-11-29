import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { GROK_PROVIDERS, authClient, authEnabled, signIn } from "@/lib/auth/client";
import { resetPasswordWithCode } from "@/lib/finance/api";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { Button, Field, inputClass } from "@/components/finance/bits";

export const Route = createFileRoute("/login")({ component: LoginPage });

type Mode = "masuk" | "daftar" | "lupa";

function LoginPage() {
  const { user, isPending } = useCurrentUserState();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready || isPending) {
    return <main className="min-h-dvh bg-primary" />;
  }
  if (user) return <Navigate to="/" />;
  return <LoginForm />;
}

function LoginForm() {
  const [mode, setMode] = useState<Mode>("masuk");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function remember(response: Response) {
    const token = response.headers.get("set-auth-token");
    if (!token) return;
    try {
      sessionStorage.setItem("grok-auth.bearer-token", token);
    } catch {
      /* ignore */
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setBusy(true);
    const cleanEmail = email.trim().toLowerCase();
    try {
      if (mode === "lupa") {
        const result = await resetPasswordWithCode({
          data: { email: cleanEmail, code, newPassword: password },
        });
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
          fetchOptions: { onSuccess: (ctx) => void remember(ctx.response) },
        });
        if (signError) {
          setError(mapAuthError(signError.message, "Gagal membuat akun."));
          return;
        }
      } else {
        const { error: signError } = await authClient.signIn.email({
          email: cleanEmail,
          password,
          fetchOptions: { onSuccess: (ctx) => void remember(ctx.response) },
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

  return (
    <main className="min-h-dvh bg-primary px-4 py-10 text-primary-fg">
      <div className="mx-auto w-full max-w-md">
        <p className="text-sm font-semibold tracking-wide">KEUANGAN PRIBADI</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-balance">Uang mingguan, satu akun.</h1>
        <p className="mt-2 text-sm text-primary-fg/80">
          Data tiap akun terpisah dan tersimpan online, jadi saldo yang sama muncul di HP lain.
        </p>
        <div className="mt-6 rounded-3xl bg-surface p-5 text-ink">
          <div className="grid grid-cols-3 gap-2">
            <ModeButton active={mode === "masuk"} onClick={() => setMode("masuk")}>
              Masuk
            </ModeButton>
            <ModeButton active={mode === "daftar"} onClick={() => setMode("daftar")}>
              Daftar
            </ModeButton>
            <ModeButton active={mode === "lupa"} onClick={() => setMode("lupa")}>
              Lupa
            </ModeButton>
          </div>
          <form className="mt-4 grid gap-3" onSubmit={(event) => void onSubmit(event)}>
            {mode === "daftar" ? (
              <Field label="Nama">
                <input id="name" className={inputClass} value={name} onChange={(event) => setName(event.target.value)} required />
              </Field>
            ) : null}
            <Field label="Email">
              <input
                id="email"
                type="email"
                autoComplete="email"
                className={inputClass}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </Field>
            {mode === "lupa" ? (
              <Field label="Kode pemulihan">
                <input
                  id="recovery"
                  className={inputClass}
                  autoComplete="off"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  required
                />
              </Field>
            ) : null}
            <Field label={mode === "lupa" ? "Kata sandi baru" : "Kata sandi"}>
              <input
                id="password"
                type="password"
                autoComplete={mode === "masuk" ? "current-password" : "new-password"}
                className={inputClass}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={8}
              />
            </Field>
            {mode === "lupa" ? (
              <p className="text-sm text-muted">
                Masukkan kode yang ditampilkan saat pertama kali masuk. Kode tidak dikirim lewat email. Jika masih
                masuk di perangkat lain, buat kode baru dari Pengaturan.
              </p>
            ) : null}
            {error ? <p className="text-sm text-danger">{error}</p> : null}
            {message ? <p className="text-sm text-primary">{message}</p> : null}
            <Button type="submit" disabled={busy || !authEnabled}>
              {busy ? "Memproses…" : mode === "daftar" ? "Buat akun" : mode === "lupa" ? "Simpan kata sandi" : "Masuk"}
            </Button>
          </form>
          {mode !== "lupa" && authEnabled ? (
            <div className="mt-4 grid gap-2">
              {GROK_PROVIDERS.map((provider) => (
                <Button
                  key={provider.providerId}
                  type="button"
                  tone="ghost"
                  onClick={() => {
                    void signIn(provider.providerId, { callbackURL: "/" }).catch((caught: unknown) => {
                      setError(caught instanceof Error ? caught.message : "Gagal masuk.");
                    });
                  }}
                >
                  Lanjut dengan {provider.label}
                </Button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </main>
  );
}

function ModeButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-11 rounded-xl text-sm font-semibold ${active ? "bg-primary text-primary-fg" : "bg-primary-soft text-primary"}`}
    >
      {children}
    </button>
  );
}

function mapAuthError(message: string | undefined, fallback: string): string {
  const text = (message ?? "").toLowerCase();
  if (text.includes("exist") || text.includes("already")) return "Email ini sudah terdaftar. Silakan masuk.";
  if (text.includes("password") && text.includes("invalid")) return "Email atau kata sandi salah.";
  if (text.includes("invalid email") || text.includes("user")) return "Email atau kata sandi salah.";
  if (text.includes("password")) return "Kata sandi minimal 8 karakter.";
  if (text.includes("origin")) return "Login ditolak. Muat ulang halaman, lalu coba lagi.";
  return message || fallback;
}
