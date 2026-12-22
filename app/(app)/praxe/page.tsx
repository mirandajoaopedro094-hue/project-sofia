import { createClient } from "@/lib/supabase/server";
import TaskBoard from "@/components/TaskBoard";
import type { Subject, Task } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PraxePage() {
  const supabase = createClient();
  const [{ data: tasks }, { data: subjects }] = await Promise.all([
    supabase.from("tasks").select("*").eq("area", "praxe").order("created_at"),
    supabase.from("subjects").select("*"),
  ]);

  const praxeTasks = (tasks ?? []) as Task[];

  // Agrupa por responsável, mantendo a ordem de criação
  const responsibles = [...new Set(praxeTasks.map((t) => t.responsible ?? "Sem responsável"))];

  return (
    <div className="theme-praxe -mx-5 min-h-[calc(100vh-80px)] px-5 py-10 md:-mx-10 md:px-10 md:py-14">
      <div className="mx-auto max-w-4xl space-y-16">
        <header className="max-w-2xl">
          <p className="eyebrow">04 — Praxe</p>
          <h1 className="mt-4 font-serif text-5xl md:text-7xl">Entre tradições e memórias.</h1>
          <p className="mt-6 text-sm leading-relaxed opacity-70">
            Cada tarefa tem o seu mestre. As tarefas para depois das aulas só aparecem no calendário quando as
            aulas recomeçarem.
          </p>
        </header>

        <section className="space-y-12">
          {responsibles.map((name) => (
            <div key={name} className="border-t border-current/15 pt-8">
              <h2 className="font-serif text-3xl">{name}</h2>
              <p className="eyebrow mt-2">
                {praxeTasks.filter((t) => (t.responsible ?? "Sem responsável") === name).length} tarefa(s)
              </p>
            </div>
          ))}
        </section>

        <section aria-labelledby="tarefas-praxe">
          <h2 id="tarefas-praxe" className="mb-8 font-serif text-4xl">Tarefas de praxe</h2>
          <TaskBoard
            initialTasks={praxeTasks}
            subjects={(subjects ?? []) as Subject[]}
            lockedArea="praxe"
            tone="praxe"
          />
        </section>
      </div>
    </div>
  );
}
