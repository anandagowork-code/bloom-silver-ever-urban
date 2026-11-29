export const CONSUMPTIVE_CATEGORIES = [
  "makan",
  "transport",
  "kuliah",
  "jajan",
  "kos",
] as const;

export type ConsumptiveCategory = (typeof CONSUMPTIVE_CATEGORIES)[number];
export type ExpenseCategory = ConsumptiveCategory | "tabungan_tambahan";
export type TxCategory = ExpenseCategory | "pemasukan";

export type CategoryMeta = {
  id: TxCategory;
  label: string;
  emoji: string;
  consumptive: boolean;
};

export const CATEGORIES: readonly CategoryMeta[] = [
  { id: "makan", label: "Makan", emoji: "🍚", consumptive: true },
  { id: "transport", label: "Transport", emoji: "🚌", consumptive: true },
  { id: "kuliah", label: "Kuliah", emoji: "📚", consumptive: true },
  { id: "jajan", label: "Jajan", emoji: "🍪", consumptive: true },
  { id: "kos", label: "Kos", emoji: "🏠", consumptive: true },
  { id: "tabungan_tambahan", label: "Tabungan tambahan", emoji: "🐷", consumptive: false },
  { id: "pemasukan", label: "Pemasukan tambahan", emoji: "💰", consumptive: false },
];

const BY_ID = new Map(CATEGORIES.map((c) => [c.id, c]));

export function categoryMeta(id: string): CategoryMeta | undefined {
  return BY_ID.get(id as TxCategory);
}

export function categoryLabel(id: string): string {
  return categoryMeta(id)?.label ?? id;
}

export function isConsumptive(category: string): category is ConsumptiveCategory {
  return (CONSUMPTIVE_CATEGORIES as readonly string[]).includes(category);
}

export const EXPENSE_CATEGORIES = CATEGORIES.filter(
  (c): c is CategoryMeta & { id: ExpenseCategory } => c.id !== "pemasukan",
);
