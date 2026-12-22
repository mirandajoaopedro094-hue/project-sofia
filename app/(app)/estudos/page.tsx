import { createClient } from "@/lib/supabase/server";
import TaskBoard from "@/components/TaskBoard";
import { computeProgress, formatPT } from "@/lib/utils";
import type { Assessment, Subject, Task } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EstudosPage() {
  const supabase = createClient();
  const [{ data: subjects }, { data: tasks }, { data: assessments }] = await Promise.all([
    supabase.from("subjects").select("*").order("name"),
    supabase.from("tasks").select("*").eq("area", "academico").order("created_at"),
    supabase.from("assessments").select("id, subject_id, title, starts_at, subject:subjects(name)").order("starts_at"),
  ]);

  const allSubjects = (subjects ?? []) as Subject[];
  const allTasks = (tasks ?? []) as Task[];
  const allAssessments = (assessments ?? []) as Assessment[];

  return (
    <div className="space-y-16">
      <header className="max-w-2xl">
        <p className="eyebrow">03 — Estudos</p>
        <h1 className="mt-4 font-serif text-5xl md:text-6xl">Percurso académico</h1>
        <p className="mt-4 text-sm leading-relaxed opacity-70">
          Um espaço para organizar o teu estudo, acompanhar a tua evolução e preparar cada avaliação com tranquilidade.
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {allSubjects.map((subject) => {
          const subjectTasks = allTasks.filter((t) => t.subject_id === subject.id);
          const progress = computeProgress(subjectTasks);
          const exams = allAssessments.filter((a) => a.subject_id === subject.id);
          return (
            <article key={subject.id} className="card flex flex-col">
              <p className="eyebrow">{subject.id === "anatomia" ? "Data a confirmar" : "Avaliação"}</p>
              <h2 className="mt-3 font-serif text-3xl">{subject.name}</h2>
              <ul className="mt-4 flex-1 space-y-1 text-sm opacity-75">
                {exams.map((e) => (
                  <li key={e.id}>
                    {e.title} · {formatPT(e.starts_at, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </li>
                ))}
                {exams.length === 0 && subject.id === "anatomia" && <li>Ainda não confirmada.</li>}
              </ul>
              <div className="mt-6">
                <div className="flex justify-between text-xs opacity-70">
                  <span>{progress.done} de {progress.total} concluídas</span>
                  <span className="tabular-nums">{progress.overall}%</span>
                </div>
                <div className="mt-2 h-px w-full bg-current/15" role="progressbar" aria-valuenow={progress.overall} aria-valuemin={0} aria-valuemax={100} aria-label={`Progresso de ${subject.name}`}>
                  <div className="h-px bg-current transition-all duration-700" style={{ width: `${progress.overall}%` }} />
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <section aria-labelledby="tarefas-academicas">
        <h2 id="tarefas-academicas" className="mb-8 font-serif text-4xl">Tarefas académicas</h2>
        <TaskBoard initialTasks={allTasks} subjects={allSubjects} lockedArea="academico" />
      </section>
    </div>
  );
}
