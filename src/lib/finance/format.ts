/** Indonesian rupiah without decimals: Rp200.000 / -Rp50.000. */
export function rupiah(value: number): string {
  const n = Math.round(value);
  const sign = n < 0 ? "-" : "";
  return `${sign}Rp${Math.abs(n).toLocaleString("id-ID")}`;
}

export function rupiahShort(value: number): string {
  const n = Math.round(value);
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(n);
  if (abs >= 1_000_000) {
    const jt = abs / 1_000_000;
    const body = jt.toLocaleString("id-ID", { maximumFractionDigits: 1 });
    return `${sign}${body}jt`;
  }
  if (abs >= 1_000) return `${sign}${Math.round(abs / 1_000)}rb`;
  return `${sign}${abs}`;
}

/** Digits only. `null` when empty. Rejects 0 unless `allowZero`. */
export function parseRupiahInput(raw: string, allowZero = false): number | null {
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return null;
  const n = Number(digits);
  if (!Number.isSafeInteger(n)) return null;
  if (n > 1_000_000_000_000) return null;
  if (n === 0) return allowZero ? 0 : null;
  if (n < 0) return null;
  return n;
}
