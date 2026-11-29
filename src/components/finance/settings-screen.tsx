import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { authClient, signOut } from "@/lib/auth/client";
import { deleteAllTransactions, regenerateRecoveryCode, resetFinance, saveSettings } from "@/lib/finance/api";
import { Button, Dialog, Field, MoneyInput } from "./bits";
import { useFinance } from "./provider";
import { ScreenState } from "./shell";

export function SettingsScreen() {
  return (
    <ScreenState>
      <SettingsBody />
    </ScreenState>
  );
}

function SettingsBody() {
  const { bundle, refresh, showRecovery } = useFinance();
  const [income, setIncome] = useState<number | null>(bundle?.settings.initialIncome ?? 0);
  const [budget, setBudget] = useState<number | null>(bundle?.settings.weeklyBudget ?? 200_000);
  const [savings, setSavings] = useState<number | null>(bundle?.settings.mandatorySavings ?? 50_000);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<"transactions" | "reset" | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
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
      const result = await saveSettings({
        data: { initialIncome: income, weeklyBudget: budget, mandatorySavings: savings },
      });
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
        revokeOtherSessions: true,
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

  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-semibold">Pengaturan</h1>
      <form
        className="grid gap-4 rounded-2xl border border-line bg-surface p-4"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <h2 className="text-lg font-semibold">Nominal</h2>
        <Field label="Pemasukan awal">
          <MoneyInput id="income" value={income} onChange={setIncome} allowZero />
        </Field>
        <Field label="Anggaran mingguan">
          <MoneyInput id="budget" value={budget} onChange={setBudget} allowZero />
        </Field>
        <Field label="Tabungan wajib mingguan">
          <MoneyInput id="savings" value={savings} onChange={setSavings} allowZero />
        </Field>
        <p className="text-sm text-muted">
          Perubahan anggaran dan tabungan wajib berlaku untuk minggu yang sedang berjalan, bukan untuk arsip.
        </p>
        <Button type="submit" disabled={busy !== null || income === null || budget === null || savings === null}>
          {busy === "save" ? "Menyimpan…" : "Simpan nominal"}
        </Button>
      </form>

      <section className="grid gap-3 rounded-2xl border border-line bg-surface p-4">
        <h2 className="text-lg font-semibold">Arsip</h2>
        <p className="text-sm text-muted">Laporan minggu yang sudah ditutup tetap tersimpan.</p>
        <Link to="/laporan" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line px-4 py-3 text-base font-semibold">
          Lihat arsip laporan
        </Link>
      </section>

      <section className="grid gap-3 rounded-2xl border border-line bg-surface p-4">
        <h2 className="text-lg font-semibold">Akun</h2>
        <Field label="Kata sandi saat ini">
          <input
            type="password"
            autoComplete="current-password"
            className="w-full rounded-xl border border-line bg-surface px-3 py-3 text-base"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
          />
        </Field>
        <Field label="Kata sandi baru">
          <input
            type="password"
            autoComplete="new-password"
            className="w-full rounded-xl border border-line bg-surface px-3 py-3 text-base"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />
        </Field>
        <Button type="button" tone="ghost" disabled={busy !== null} onClick={() => void changePassword()}>
          {busy === "password" ? "Menyimpan…" : "Ubah kata sandi"}
        </Button>
        <Button type="button" tone="ghost" disabled={busy !== null} onClick={() => void newCode()}>
          {busy === "code" ? "Membuat…" : "Buat ulang kode pemulihan"}
        </Button>
        <Button
          type="button"
          tone="ghost"
          disabled={signingOut}
          onClick={() => {
            setSigningOut(true);
            void signOut("/login").catch(() => setSigningOut(false));
          }}
        >
          {signingOut ? "Keluar…" : "Keluar"}
        </Button>
      </section>

      <section className="grid gap-3 rounded-2xl border border-line bg-surface p-4">
        <h2 className="text-lg font-semibold">Data</h2>
        <p className="text-sm text-muted">
          Hapus satu transaksi dari menu Riwayat. Di sini Anda bisa menghapus semua transaksi atau mereset seluruh data
          keuangan. Akun tidak ikut terhapus.
        </p>
        <Button type="button" tone="danger" disabled={busy !== null} onClick={() => setConfirm("transactions")}>
          Hapus seluruh transaksi
        </Button>
        <Button type="button" tone="danger" disabled={busy !== null} onClick={() => setConfirm("reset")}>
          Reset data keuangan
        </Button>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">
        <p>
          Pasang aplikasi ini di layar utama Android lewat menu browser (Tambahkan ke layar utama). Untuk iPhone, buka
          petunjuk pemasangan.
        </p>
        <a className="mt-2 inline-block font-semibold text-primary" href="/?install=1&platform=ios">
          Cara pasang di iPhone
        </a>
      </section>

      <Dialog open={confirm === "transactions"} title="Hapus seluruh transaksi?">
        <p>
          Semua pemasukan dan pengeluaran akan hilang. Minggu dan tabungan wajib yang sudah dialokasikan tetap ada.
          Saldo dihitung ulang.
        </p>
        <Button type="button" tone="danger" disabled={busy !== null} onClick={() => void wipeTransactions()}>
          {busy === "transactions" ? "Menghapus…" : "Ya, hapus semua transaksi"}
        </Button>
        <Button type="button" tone="ghost" disabled={busy !== null} onClick={() => setConfirm(null)}>
          Batalkan
        </Button>
      </Dialog>
      <Dialog open={confirm === "reset"} title="Reset data keuangan?">
        <p>
          Transaksi, arsip minggu, anggaran, tabungan wajib, dan pemasukan awal kembali ke awal. Akun dan kata sandi
          tidak berubah.
        </p>
        <Button type="button" tone="danger" disabled={busy !== null} onClick={() => void resetAll()}>
          {busy === "reset" ? "Mereset…" : "Ya, reset data"}
        </Button>
        <Button type="button" tone="ghost" disabled={busy !== null} onClick={() => setConfirm(null)}>
          Batalkan
        </Button>
      </Dialog>
    </div>
  );
}
