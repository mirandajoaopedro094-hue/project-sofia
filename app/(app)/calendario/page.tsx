import { createClient } from "@/lib/supabase/server";
import TaskBoard from "@/components/TaskBoard";
import { FREE_DAYS, formatPT, plannerDays } from "@/lib/utils";
import type { Assessment, Subject, Task } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function CalendarioPage() {
  const supabase = createClient();
  const [{ data: tasks }, { data: subjects }, { data: assessments }] = await Promise.all([
    supabase.from("tasks").select("*").order("scheduled_for", { ascending: true, nullsFirst: false }),
    supabase.from("subjects").select("*").order("name"),
    supabase.from("assessments").select("id, subject_id, title, starts_at, subject:subjects(name)"),
  ]);

  const allTasks = (tasks ?? []) as Task[];
  const allAssessments = (assessments ?? []) as Assessment[];
  const days = plannerDays();

  return (
    <div className="space-y-16">
      <header className="max-w-2xl">
        <p className="eyebrow">02 — Calendário</p>
        <h1 className="mt-4 font-serif text-5xl md:text-6xl">Calendário</h1>
        <p className="mt-4 text-sm leading-relaxed opacity-70">
          De 23 de dezembro a 13 de janeiro. Nada é obrigatório: agenda apenas o que te faz sentido, quando te faz sentido.
        </p>
      </header>

      <section aria-label="Dias do planeador" className="grid gap-px overflow-hidden rounded-sm bg-current/10 sm:grid-cols-2 lg:grid-cols-3">
        {days.map((day) => {
          const dayTasks = allTasks.filter((t) => t.scheduled_for === day && !t.done);
          const dayAssessments = allAssessments.filter((a) => a.starts_at.slice(0, 10) === day);
          const isFree = FREE_DAYS.includes(day);
          return (
            <article key={day} className="bg-[var(--surface)] p-5">
              <div className="flex items-baseline justify-between">
                <h2 className="font-serif text-2xl">
                  {formatPT(day, { weekday: "long", day: "numeric", month: "long" })}
                </h2>
                {isFree && <span className="eyebrow">Dia livre</span>}
              </div>
              <ul className="mt-4 space-y-2 text-sm">
                {dayAssessments.map((a) => (
                  <li key={a.id} className="font-medium">
                    {formatPT(a.starts_at, { hour: "2-digit", minute: "2-digit" })} · {a.subject?.name} — {a.title}
                  </li>
                ))}
                {dayTasks.slice(0, 4).map((t) => (
                  <li key={t.id} className="opacity-75">{t.title}</li>
                ))}
                {dayTasks.length > 4 && <li className="opacity-55">+ {dayTasks.length - 4} outras</li>}
                {dayTasks.length === 0 && dayAssessments.length === 0 && (
                  <li className="opacity-50">{isFree ? "Totalmente livre." : "Espaço livre."}</li>
                )}
              </ul>
            </article>
          );
        })}
      </section>

      <section aria-labelledby="todas-tarefas">
        <h2 id="todas-tarefas" className="mb-8 font-serif text-4xl">Todas as tarefas</h2>
        <TaskBoard initialTasks={allTasks} subjects={(subjects ?? []) as Subject[]} />
      </section>
    </div>
  );
}
