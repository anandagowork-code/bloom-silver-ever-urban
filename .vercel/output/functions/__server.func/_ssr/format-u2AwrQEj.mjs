//#region node_modules/.nitro/vite/services/ssr/assets/format-u2AwrQEj.js
/** Indonesian rupiah without decimals: Rp200.000 / -Rp50.000. */
function rupiah(value) {
	const n = Math.round(value);
	return `${n < 0 ? "-" : ""}Rp${Math.abs(n).toLocaleString("id-ID")}`;
}
function rupiahShort(value) {
	const n = Math.round(value);
	const sign = n < 0 ? "-" : "";
	const abs = Math.abs(n);
	if (abs >= 1e6) return `${sign}${(abs / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 1 })}jt`;
	if (abs >= 1e3) return `${sign}${Math.round(abs / 1e3)}rb`;
	return `${sign}${abs}`;
}
/** Digits only. `null` when empty. Rejects 0 unless `allowZero`. */
function parseRupiahInput(raw, allowZero = false) {
	const digits = raw.replace(/[^\d]/g, "");
	if (!digits) return null;
	const n = Number(digits);
	if (!Number.isSafeInteger(n)) return null;
	if (n > 0xe8d4a51000) return null;
	if (n === 0) return allowZero ? 0 : null;
	if (n < 0) return null;
	return n;
}
//#endregion
export { rupiah as n, rupiahShort as r, parseRupiahInput as t };
