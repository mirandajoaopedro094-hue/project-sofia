import type { Task } from "./types";

export const AREA_LABELS = {
  academico: "Académico",
  praxe: "Praxe",
  pessoal: "Pessoal",
} as const;

export const NAV_ITEMS = [
  { href: "/", label: "Início", short: "Início", n: "01" },
  { href: "/calendario", label: "Calendário", short: "Calendário", n: "02" },
  { href: "/estudos", label: "Estudos", short: "Estudos", n: "03" },
  { href: "/praxe", label: "Praxe", short: "Praxe", n: "04" },
  { href: "/tempo", label: "Tempo para ti", short: "Tempo", n: "05" },
  { href: "/progresso", label: "Progresso", short: "Progresso", n: "06" },
];

export const PLANNER_START = "2026-12-23";
export const PLANNER_END = "2027-01-13";
// Férias de Natal: 24 e 25 de dezembro ficam completamente livres
export const FREE_DAYS = ["2026-12-24", "2026-12-25"];

export const CELEBRATIONS = [
  "Boa, Sofia. Mais uma coisa resolvida.",
  "Pequenos passos também são progresso.",
  "Estás a avançar, mesmo que às vezes não pareça.",
  "Está tudo bem. Podes respirar.",
];

/** Data de hoje em Portugal, no formato AAAA-MM-DD */
export function todayISO(): string {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Lisbon" });
}

/** Lista de todos os dias do planeador (23 dez a 13 jan) */
export function plannerDays(): string[] {
  const days: string[] = [];
  const cursor = new Date(`${PLANNER_START}T00:00:00Z`);
  const end = new Date(`${PLANNER_END}T00:00:00Z`);
  while (cursor <= end) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

/** Formata datas em português de Portugal */
export function formatPT(
  value: string | Date,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" },
): string {
  const date =
    typeof value === "string" && value.length === 10
      ? new Date(`${value}T12:00:00`)
      : new Date(value);
  return new Intl.DateTimeFormat("pt-PT", { timeZone: "Europe/Lisbon", ...options }).format(date);
}

/** Dias até uma data (nunca negativo) */
export function daysUntil(value: string): number {
  const diff = new Date(value).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / 86_400_000));
}

/** Percentagens de progresso. Nunca penaliza: zero tarefas = 0%. */
export function computeProgress(tasks: Task[]) {
  const pct = (list: Task[]) =>
    list.length === 0 ? 0 : Math.round((list.filter((t) => t.done).length / list.length) * 100);

  return {
    overall: pct(tasks),
    academic: pct(tasks.filter((t) => t.area === "academico")),
    praxe: pct(tasks.filter((t) => t.area === "praxe")),
    done: tasks.filter((t) => t.done).length,
    total: tasks.length,
  };
}
