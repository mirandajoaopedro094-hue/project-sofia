import { createClient } from "@/lib/supabase/server";
import { computeProgress, formatPT } from "@/lib/utils";
import type { Assessment, Task } from "@/lib/types";

export const dynamic = "force-dynamic";

function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="eyebrow">{label}</span>
        <span className="font-serif text-3xl tabular-nums">{value}%</span>
      </div>
      <div className="mt-3 h-px w-full bg-current/15" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="h-px bg-current transition-all duration-700" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export default async function ProgressoPage() {
  const supabase = createClient();
  const now = new Date().toISOString();
  const [{ data: tasks }, { data: upcoming }] = await Promise.all([
    supabase.from("tasks").select("*"),
    supabase
      .from("assessments")
      .select("id, subject_id, title, starts_at, subject:subjects(name)")
      .gt("starts_at", now)
      .order("starts_at")
      .limit(6),
  ]);

  const all = (tasks ?? []) as Task[];
  const progress = computeProgress(all);
  const next = (upcoming ?? []) as Assessment[];

  return (
    <div className="space-y-16">
      <header className="max-w-2xl">
        <p className="eyebrow">06 — Progresso</p>
        <h1 className="mt-4 font-serif text-5xl md:text-6xl">Estás a avançar.</h1>
        <p className="mt-4 text-sm leading-relaxed opacity-70">
          Mesmo que às vezes não pareça. Pequenos passos também são progresso.
        </p>
      </header>

      <section className="grid gap-10 md:grid-cols-3">
        <Bar label="Geral" value={progress.overall} />
        <Bar label="Académico" value={progress.academic} />
        <Bar label="Praxe" value={progress.praxe} />
      </section>

      <section className="card">
        <p className="eyebrow">Tarefas concluídas</p>
        <p className="mt-4 font-serif text-5xl tabular-nums">
          {progress.done} <span className="font-sans text-base opacity-60">de {progress.total}</span>
        </p>
      </section>

      <section>
        <h2 className="mb-6 font-serif text-4xl">Próximas avaliações</h2>
        {next.length === 0 ? (
          <p className="font-serif text-xl italic opacity-70">Sem avaliações previstas de momento.</p>
        ) : (
          <ul className="divide-y divide-current/10">
            {next.map((a) => (
              <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                <span className="font-serif text-2xl">{a.subject?.name} — {a.title}</span>
                <span className="text-sm opacity-70">
                  {formatPT(a.starts_at, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-6 text-sm opacity-60">A Anatomia continua por confirmar. Quando houver data, acrescenta-a no Supabase.</p>
      </section>
    </div>
  );
}
