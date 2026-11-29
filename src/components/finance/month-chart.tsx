import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MonthSummary } from "@/lib/finance/calc";
import { rupiah, rupiahShort } from "@/lib/finance/format";

export function MonthChart({ months }: { months: MonthSummary[] }) {
  const data = months.map((month) => ({
    name: month.label.split(" ")[0]?.slice(0, 3) ?? month.key,
    pengeluaran: month.consumptive,
  }));
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="text-base font-semibold">Grafik pengeluaran</h2>
      <div className="mt-3 h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
            <XAxis dataKey="name" tick={{ fill: "var(--color-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis
              width={48}
              tickFormatter={(value: number) => rupiahShort(value)}
              tick={{ fill: "var(--color-muted)", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "var(--color-primary-soft)" }}
              formatter={(value) => [rupiah(Number(value)), "Pengeluaran"]}
            />
            <Bar dataKey="pengeluaran" fill="var(--color-primary)" radius={[8, 8, 0, 0]} maxBarSize={48} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
