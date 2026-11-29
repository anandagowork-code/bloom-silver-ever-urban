import { i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { i as getSql, t as authMiddleware } from "./middleware-6Mb6bkia.mjs";
import { S as txsForWeek, a as addDays, b as localInputToTimestamp, h as inWeek, s as carryAmount, u as currentMonday, v as jakartaToday, x as remainingBudget } from "./calc-DliDQ1dK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-CznMNvNo.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var EXPENSE = /* @__PURE__ */ new Set([
	"makan",
	"transport",
	"kuliah",
	"jajan",
	"kos",
	"tabungan_tambahan"
]);
function num(value) {
	const n = typeof value === "number" ? value : Number(value);
	return Number.isFinite(n) ? Math.round(n) : 0;
}
function asBool(value) {
	if (typeof value === "boolean") return value;
	if (typeof value === "number") return value !== 0;
	if (typeof value === "string") return value === "t" || value === "true" || value === "1";
	return false;
}
function money(value, allowZero) {
	if (typeof value !== "number" || !Number.isSafeInteger(value)) return null;
	if (value < 0 || value > 0xe8d4a51000) return null;
	if (value === 0 && !allowZero) return null;
	return value;
}
function mapSettings(row) {
	return {
		initialIncome: num(row.initial_income),
		weeklyBudget: num(row.weekly_budget),
		mandatorySavings: num(row.mandatory_savings),
		onboarded: asBool(row.onboarded)
	};
}
function mapWeek(row) {
	return {
		id: row.id,
		weekStart: String(row.week_start).slice(0, 10),
		weekEnd: String(row.week_end).slice(0, 10),
		baseBudget: num(row.base_budget),
		carryIn: num(row.carry_in),
		mandatoryAllocated: num(row.mandatory_allocated),
		status: row.status === "closed" ? "closed" : "open",
		carryDecision: row.carry_decision === "carry" || row.carry_decision === "discard" ? row.carry_decision : null,
		carriedOut: num(row.carried_out)
	};
}
function mapTx(row) {
	return {
		id: row.id,
		weekId: row.week_id,
		kind: row.kind === "income" ? "income" : "expense",
		category: row.category,
		amount: num(row.amount),
		note: row.note ?? "",
		occurredAt: row.occurred_at
	};
}
async function readSettings(sql, userId) {
	await sql`
    insert into finance_settings (user_id)
    values (${userId})
    on conflict (user_id) do nothing
  `;
	return mapSettings((await sql`
    select initial_income, weekly_budget, mandatory_savings, onboarded
    from finance_settings
    where user_id = ${userId}
  `)[0]);
}
async function readWeeks(sql, userId) {
	return (await sql`
    select id, week_start::text as week_start, week_end::text as week_end,
           base_budget, carry_in, mandatory_allocated, status, carry_decision, carried_out
    from finance_weeks
    where user_id = ${userId}
    order by week_start
  `).map(mapWeek);
}
async function readTxs(sql, userId) {
	return (await sql`
    select id, week_id, kind, category, amount, note,
           to_char(occurred_at at time zone 'Asia/Jakarta', 'YYYY-MM-DD HH24:MI') as occurred_at
    from finance_transactions
    where user_id = ${userId}
    order by occurred_at desc, id desc
  `).map(mapTx);
}
async function createWeek(sql, userId, weekStart, baseBudget, carryIn, mandatory) {
	await sql`
    insert into finance_weeks (
      id, user_id, week_start, week_end, base_budget, carry_in, mandatory_allocated, status, carried_out
    ) values (
      ${crypto.randomUUID()}, ${userId}, ${weekStart}, ${addDays(weekStart, 6)}, ${baseBudget}, ${carryIn}, ${mandatory}, 'open', 0
    )
    on conflict (user_id, week_start) do nothing
  `;
}
/** Opens the next missing week. Never creates two open weeks and never reapplies an old carry. */
async function ensureOpenWeek(sql, userId, settings, monday) {
	if (!settings.onboarded) return;
	const weeks = await readWeeks(sql, userId);
	if (weeks.some((week) => week.status === "open")) return;
	const last = weeks[weeks.length - 1];
	if (last && last.status === "closed") {
		const nextStart = addDays(last.weekStart, 7);
		if (nextStart <= monday) {
			await createWeek(sql, userId, nextStart, settings.weeklyBudget, last.carriedOut, settings.mandatorySavings);
			return;
		}
	}
	await createWeek(sql, userId, monday, settings.weeklyBudget, 0, settings.mandatorySavings);
}
async function loadBundle(userId) {
	const sql = await getSql();
	const settings = await readSettings(sql, userId);
	const monday = currentMonday();
	await ensureOpenWeek(sql, userId, settings, monday);
	const [weeks, transactions] = await Promise.all([readWeeks(sql, userId), readTxs(sql, userId)]);
	return {
		settings,
		today: jakartaToday(),
		currentMonday: monday,
		weeks,
		transactions
	};
}
function fail(message) {
	return {
		ok: false,
		message
	};
}
function parseDraft(input, requireWeek) {
	if (!input || typeof input !== "object") return { error: "Data transaksi tidak lengkap." };
	const raw = input;
	const kind = raw.kind === "income" ? "income" : raw.kind === "expense" ? "expense" : null;
	if (!kind) return { error: "Jenis transaksi tidak dikenal." };
	const category = String(raw.category ?? "");
	if (kind === "income" && category !== "pemasukan") return { error: "Pemasukan memakai kategori pemasukan." };
	if (kind === "expense" && !EXPENSE.has(category)) return { error: "Kategori tidak dikenal." };
	if (kind === "expense" && category === "pemasukan") return { error: "Kategori tidak sesuai." };
	const amount = money(raw.amount, false);
	if (amount === null) return { error: "Nominal harus lebih dari nol." };
	const note = String(raw.note ?? "").trim().slice(0, 240);
	const occurredLocal = String(raw.occurredLocal ?? "");
	if (!localInputToTimestamp(occurredLocal)) return { error: "Tanggal atau jam tidak valid." };
	const weekId = String(raw.weekId ?? "");
	if (requireWeek && !weekId) return { error: "Periode minggu tidak ditemukan." };
	return {
		weekId,
		kind,
		category,
		amount,
		note,
		occurredLocal
	};
}
async function weekForUser(sql, userId, weekId) {
	const rows = await sql`
    select id, week_start::text as week_start, week_end::text as week_end,
           base_budget, carry_in, mandatory_allocated, status, carry_decision, carried_out
    from finance_weeks
    where id = ${weekId} and user_id = ${userId}
  `;
	return rows[0] ? mapWeek(rows[0]) : null;
}
var getFinance_createServerFn_handler = createServerRpc({
	id: "45cea7265f235a6e98c91c57cb2fa7e159d4f33b331536cb087c0a1f89fa98f8",
	name: "getFinance",
	filename: "src/lib/finance/api.ts"
}, (opts) => getFinance.__executeServer(opts));
var getFinance = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getFinance_createServerFn_handler, async ({ context }) => loadBundle(context.userId));
var saveSettings_createServerFn_handler = createServerRpc({
	id: "0d81ff913d226b6e36d57bc15e1dc579c989dc422cf69828931951801824bf63",
	name: "saveSettings",
	filename: "src/lib/finance/api.ts"
}, (opts) => saveSettings.__executeServer(opts));
var saveSettings = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("Pengaturan tidak lengkap.");
	const raw = input;
	const initialIncome = money(raw.initialIncome, true);
	const weeklyBudget = money(raw.weeklyBudget, true);
	const mandatorySavings = money(raw.mandatorySavings, true);
	if (initialIncome === null || weeklyBudget === null || mandatorySavings === null) throw new Error("Nominal tidak valid.");
	return {
		initialIncome,
		weeklyBudget,
		mandatorySavings
	};
}).handler(saveSettings_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const before = await readSettings(sql, context.userId);
	await sql`
      update finance_settings
      set initial_income = ${data.initialIncome},
          weekly_budget = ${data.weeklyBudget},
          mandatory_savings = ${data.mandatorySavings},
          onboarded = true,
          updated_at = now()
      where user_id = ${context.userId}
    `;
	const monday = currentMonday();
	if (!before.onboarded) await createWeek(sql, context.userId, monday, data.weeklyBudget, 0, data.mandatorySavings);
	else await sql`
        update finance_weeks
        set base_budget = ${data.weeklyBudget},
            mandatory_allocated = ${data.mandatorySavings}
        where user_id = ${context.userId}
          and status = 'open'
          and week_start = ${monday}
      `;
	return { ok: true };
});
var addTransaction_createServerFn_handler = createServerRpc({
	id: "b08c9b5de13ea0c7ee926a33095304d36c50969e0ed3f5e7becf62e61215936a",
	name: "addTransaction",
	filename: "src/lib/finance/api.ts"
}, (opts) => addTransaction.__executeServer(opts));
var addTransaction = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(addTransaction_createServerFn_handler, async ({ context, data }) => {
	const draft = parseDraft(data, true);
	if ("error" in draft) return fail(draft.error);
	const sql = await getSql();
	const week = await weekForUser(sql, context.userId, draft.weekId);
	if (!week) return fail("Minggu tidak ditemukan.");
	if (week.status !== "open") return fail("Minggu ini sudah diarsip. Ubah lewat riwayat minggu tersebut.");
	const occurred = `${draft.occurredLocal.slice(0, 10)} ${draft.occurredLocal.slice(11, 16)}`;
	if (!inWeek(occurred, week.weekStart, week.weekEnd)) return fail("Tanggal harus berada di dalam periode minggu yang sedang berjalan.");
	const stamp = localInputToTimestamp(draft.occurredLocal);
	if (!stamp) return fail("Tanggal atau jam tidak valid.");
	await sql`
      insert into finance_transactions (
        id, user_id, week_id, kind, category, amount, note, occurred_at
      ) values (
        ${crypto.randomUUID()}, ${context.userId}, ${week.id}, ${draft.kind}, ${draft.category},
        ${draft.amount}, ${draft.note}, ${stamp}::timestamptz
      )
    `;
	return { ok: true };
});
var updateTransaction_createServerFn_handler = createServerRpc({
	id: "a4d10234eabe42a884b092840db8f20cb94999cdafe71ae1172d8b6c203237a3",
	name: "updateTransaction",
	filename: "src/lib/finance/api.ts"
}, (opts) => updateTransaction.__executeServer(opts));
var updateTransaction = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(updateTransaction_createServerFn_handler, async ({ context, data }) => {
	if (!data || typeof data !== "object") return fail("Data transaksi tidak lengkap.");
	const id = String(data.id ?? "");
	const draft = parseDraft(data, false);
	if ("error" in draft) return fail(draft.error);
	if (!id) return fail("Transaksi tidak ditemukan.");
	const sql = await getSql();
	const existing = await sql`
      select week_id from finance_transactions
      where id = ${id} and user_id = ${context.userId}
    `;
	if (!existing[0]) return fail("Transaksi tidak ditemukan.");
	const week = await weekForUser(sql, context.userId, existing[0].week_id);
	if (!week) return fail("Minggu tidak ditemukan.");
	const occurred = `${draft.occurredLocal.slice(0, 10)} ${draft.occurredLocal.slice(11, 16)}`;
	if (!inWeek(occurred, week.weekStart, week.weekEnd)) return fail("Tanggal harus tetap di dalam minggu transaksi ini.");
	const stamp = localInputToTimestamp(draft.occurredLocal);
	if (!stamp) return fail("Tanggal atau jam tidak valid.");
	if (!(await sql`
      update finance_transactions
      set kind = ${draft.kind},
          category = ${draft.category},
          amount = ${draft.amount},
          note = ${draft.note},
          occurred_at = ${stamp}::timestamptz,
          updated_at = now()
      where id = ${id} and user_id = ${context.userId}
      returning id
    `)[0]) return fail("Transaksi tidak ditemukan.");
	return { ok: true };
});
var deleteTransaction_createServerFn_handler = createServerRpc({
	id: "9ec56d7a9ab9e646f45d4d1e32543d4ebda60183a70c72dd1dc83fb8d4953cc4",
	name: "deleteTransaction",
	filename: "src/lib/finance/api.ts"
}, (opts) => deleteTransaction.__executeServer(opts));
var deleteTransaction = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = String(input?.id ?? "");
	if (!id) throw new Error("Transaksi tidak ditemukan.");
	return { id };
}).handler(deleteTransaction_createServerFn_handler, async ({ context, data }) => {
	if (!(await (await getSql())`
      delete from finance_transactions
      where id = ${data.id} and user_id = ${context.userId}
      returning id
    `)[0]) return fail("Transaksi tidak ditemukan.");
	return { ok: true };
});
var deleteAllTransactions_createServerFn_handler = createServerRpc({
	id: "c60a25fedfb4db79091852b6d184322c75a635f35e45e57d02f12513e9d12231",
	name: "deleteAllTransactions",
	filename: "src/lib/finance/api.ts"
}, (opts) => deleteAllTransactions.__executeServer(opts));
var deleteAllTransactions = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(deleteAllTransactions_createServerFn_handler, async ({ context }) => {
	await (await getSql())`delete from finance_transactions where user_id = ${context.userId}`;
	return { ok: true };
});
var resetFinance_createServerFn_handler = createServerRpc({
	id: "e1a1c540177cf3d9ec77415844480611e3c133e2b3f42a4c32efb2d581ecda98",
	name: "resetFinance",
	filename: "src/lib/finance/api.ts"
}, (opts) => resetFinance.__executeServer(opts));
var resetFinance = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(resetFinance_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	await sql`delete from finance_weeks where user_id = ${context.userId}`;
	await sql`
      update finance_settings
      set initial_income = 0,
          weekly_budget = 200000,
          mandatory_savings = 50000,
          onboarded = false,
          updated_at = now()
      where user_id = ${context.userId}
    `;
	return { ok: true };
});
var resolveCarry_createServerFn_handler = createServerRpc({
	id: "ae07d05936aa5e4000273661720203cec5a4c5a3d7f52bd258e6c59ad0515544",
	name: "resolveCarry",
	filename: "src/lib/finance/api.ts"
}, (opts) => resolveCarry.__executeServer(opts));
var resolveCarry = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("Pilihan tidak lengkap.");
	const raw = input;
	const decision = raw.decision === "carry" || raw.decision === "discard" ? raw.decision : null;
	const weekId = String(raw.weekId ?? "");
	if (!decision || !weekId) throw new Error("Pilihan tidak lengkap.");
	return {
		decision,
		weekId
	};
}).handler(resolveCarry_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const week = await weekForUser(sql, context.userId, data.weekId);
	if (!week || week.status !== "open") return fail("Pilihan ini sudah disimpan.");
	const monday = currentMonday();
	if (week.weekStart >= monday) return fail("Minggu ini masih berjalan.");
	const txs = txsForWeek(await readTxs(sql, context.userId), week.id);
	const remaining = remainingBudget(week, txs);
	const applied = carryAmount(data.decision, remaining);
	if (!(await sql`
      update finance_weeks
      set status = 'closed',
          carry_decision = ${data.decision},
          carried_out = ${applied},
          closed_at = now()
      where id = ${week.id} and user_id = ${context.userId} and status = 'open'
      returning id
    `)[0]) return fail("Pilihan ini sudah disimpan.");
	const settings = await readSettings(sql, context.userId);
	const nextStart = addDays(week.weekStart, 7);
	await createWeek(sql, context.userId, nextStart, settings.weeklyBudget, applied, settings.mandatorySavings);
	return { ok: true };
});
function makeRecoveryCode() {
	const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
	const bytes = crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(10));
	let raw = "";
	for (const byte of bytes) raw += alphabet[byte % 32];
	return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 10)}`;
}
function normalizeRecoveryCode(raw) {
	return raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
}
async function passwordTools() {
	return await import("./crypto-EW7GAEIF.mjs").then((n) => n.t).then((n) => n.t);
}
var ensureRecoveryCode_createServerFn_handler = createServerRpc({
	id: "a3c92d585b553ccc82536bc9692c36f2ddc3a76bff07cf07434702337ccce30b",
	name: "ensureRecoveryCode",
	filename: "src/lib/finance/api.ts"
}, (opts) => ensureRecoveryCode.__executeServer(opts));
var ensureRecoveryCode = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(ensureRecoveryCode_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	if (!(await sql`
      select id from "account"
      where "userId" = ${context.userId} and "providerId" = 'credential'
      limit 1
    `)[0]) return { code: null };
	const code = makeRecoveryCode();
	const { hashPassword } = await passwordTools();
	const hash = await hashPassword(normalizeRecoveryCode(code));
	return { code: (await sql`
      insert into finance_recovery (user_id, code_hash)
      values (${context.userId}, ${hash})
      on conflict (user_id) do nothing
      returning user_id
    `)[0] ? code : null };
});
var regenerateRecoveryCode_createServerFn_handler = createServerRpc({
	id: "9b80afc6b7653bf258d11f9b9bf553ee5384f6443ff6ece6925f7f26e1ef89aa",
	name: "regenerateRecoveryCode",
	filename: "src/lib/finance/api.ts"
}, (opts) => regenerateRecoveryCode.__executeServer(opts));
var regenerateRecoveryCode = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(regenerateRecoveryCode_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	if (!(await sql`
      select id from "account"
      where "userId" = ${context.userId} and "providerId" = 'credential'
      limit 1
    `)[0]) return fail("Akun Google atau X tidak memakai kode pemulihan.");
	const code = makeRecoveryCode();
	const { hashPassword } = await passwordTools();
	const hash = await hashPassword(normalizeRecoveryCode(code));
	await sql`
      insert into finance_recovery (user_id, code_hash)
      values (${context.userId}, ${hash})
      on conflict (user_id) do update
      set code_hash = excluded.code_hash, created_at = now()
    `;
	return {
		ok: true,
		code
	};
});
var resetPasswordWithCode_createServerFn_handler = createServerRpc({
	id: "c4448b2f3ebdab43bd35f362bd7f2ed1162b831bfdab04398a0158a7e8c5cde7",
	name: "resetPasswordWithCode",
	filename: "src/lib/finance/api.ts"
}, (opts) => resetPasswordWithCode.__executeServer(opts));
var resetPasswordWithCode = createServerFn({ method: "POST" }).validator((input) => input).handler(resetPasswordWithCode_createServerFn_handler, async ({ data }) => {
	if (!data || typeof data !== "object") return fail("Lengkapi email, kode pemulihan, dan kata sandi baru.");
	const raw = data;
	const email = String(raw.email ?? "").trim().toLowerCase();
	const code = normalizeRecoveryCode(String(raw.code ?? ""));
	const newPassword = String(raw.newPassword ?? "");
	if (!email.includes("@") || code.length < 8 || newPassword.length < 8) return fail("Lengkapi email, kode pemulihan, dan kata sandi baru (minimal 8 karakter).");
	const generic = "Email atau kode pemulihan tidak cocok.";
	const sql = await getSql();
	const users = await sql`
      select id from "user" where lower(email) = ${email} limit 1
    `;
	if (!users[0]) return fail(generic);
	const userId = users[0].id;
	const rows = await sql`
      select code_hash from finance_recovery where user_id = ${userId}
    `;
	if (!rows[0]) return fail(generic);
	const { hashPassword, verifyPassword } = await passwordTools();
	if (!await verifyPassword({
		hash: rows[0].code_hash,
		password: code
	})) return fail(generic);
	if (!(await sql`
      update "account"
      set "password" = ${await hashPassword(newPassword)}, "updatedAt" = now()
      where "userId" = ${userId} and "providerId" = 'credential'
      returning id
    `)[0]) return fail("Akun ini tidak memakai kata sandi email.");
	await sql`delete from "session" where "userId" = ${userId}`;
	return { ok: true };
});
//#endregion
export { addTransaction_createServerFn_handler, deleteAllTransactions_createServerFn_handler, deleteTransaction_createServerFn_handler, ensureRecoveryCode_createServerFn_handler, getFinance_createServerFn_handler, regenerateRecoveryCode_createServerFn_handler, resetFinance_createServerFn_handler, resetPasswordWithCode_createServerFn_handler, resolveCarry_createServerFn_handler, saveSettings_createServerFn_handler, updateTransaction_createServerFn_handler };
