import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { FREE_DAYS, computeProgress, daysUntil, formatPT, todayISO } from "@/lib/utils";
import { PlacaVeterinaria } from "@/components/Ilustracoes";
import { ProgressBar, ProgressRing, Reveal, Stagger, StaggerItem } from "@/components/motion/Motion";
import type { Assessment, Subject, Task } from "@/lib/types";

export const dynamic = "force-dynamic";

// Dia (AAAA-MM-DD) de um timestamp, na hora de Portugal
const dayOf = (iso: string) => new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Europe/Lisbon" });

const PERSONAL_MESSAGE = [
  "Sabemos que tens muita coisa para fazer e que, às vezes, parece que tudo precisa de acontecer ao mesmo tempo.",
  "Por isso, criámos este pequeno espaço para ti.",
  "Aqui tens as tuas tarefas, os teus estudos, os teus trabalhos e tudo aquilo que precisas de organizar.",
  "Mas há uma coisa que queremos que te lembres: não precisas de fazer tudo hoje.",
  "Não precisas de ser produtiva a todas as horas. Também mereces descansar, aproveitar o Natal, rir, sair, estar com quem gostas e simplesmente aproveitar as tuas férias.",
  "Um passo de cada vez. Está tudo bem.",
];

function restCopy(today: string): { titulo: string; texto: string } {
  const [firstFree] = FREE_DAYS;
  if (FREE_DAYS.includes(today)) {
    return { titulo: "Hoje é um dia livre.", texto: "Não há nada marcado. Aproveita sem culpa." };
  }
  if (today < firstFree) {
    const dias = daysUntil(`${firstFree}T00:00:00`);
    return {
      titulo: dias === 1 ? "Falta 1 dia para o Natal." : `Faltam ${dias} dias para o Natal.`,
      texto: "Os dias 24 e 25 de dezembro ficam completamente livres.",
    };
  }
  return { titulo: "Descansar também faz parte do plano.", texto: "Um passo de cada vez." };
}

export default async function HomePage() {
  const supabase = createClient();
  const now = new Date();
  const today = todayISO();

  const [{ data: tasksData }, { data: subjectsData }, { data: upcomingData }] = await Promise.all([
    supabase.from("tasks").select("*"),
    supabase.from("subjects").select("*").order("name"),
    supabase
      .from("assessments")
      .select("id, subject_id, title, starts_at, subject:subjects(name)")
      .gt("starts_at", now.toISOString())
      .order("starts_at", { ascending: true })
      .limit(3),
  ]);

  const tasks = (tasksData ?? []) as Task[];
  const subjects = (subjectsData ?? []) as Subject[];
  const upcoming = (upcomingData ?? []) as Assessment[];

  const todays = tasks.filter((t) => t.scheduled_for === today && !t.done);
  const doneToday = tasks.filter((t) => t.done && t.done_at && dayOf(t.done_at) === today).length;
  const progress = computeProgress(tasks);
  const academicTasks = tasks.filter((t) => t.area === "academico");
  const rest = restCopy(today);

  return (
    <div className="space-y-24">
      {/* 1. Boas-vindas e composição principal */}
      <section className="grid items-center gap-12 md:grid-cols-12">
        <Reveal className="md:col-span-7">
          <p className="eyebrow">
            {formatPT(now, { weekday: "long", day: "numeric", month: "long" })}
          </p>
          <h1 className="mt-6 font-serif text-6xl leading-[0.95] md:text-8xl">Olá, Sofia.</h1>
          <p className="mt-8 max-w-xl font-serif text-2xl leading-snug md:text-3xl">
            Há muita coisa a acontecer, mas não precisas de pensar em tudo ao mesmo tempo.
          </p>
          <p className="mt-5 max-w-lg text-sm leading-relaxed opacity-70">
            Organizámos este espaço para te ajudar a respirar, estudar com tranquilidade e aproveitar também as tuas férias.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/calendario" className="btn-primary">
              Ver o calendário
            </Link>
            <Link href="/estudos" className="btn-secondary">
              Percurso académico
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.15} className="md:col-span-5">
          <div className="mx-auto max-w-sm p-5" style={{ background: "var(--surface-2)", border: "1px solid var(--line)" }}>
            <PlacaVeterinaria className="h-auto w-full" />
          </div>
        </Reveal>
      </section>

      {/* 2. Visão geral do dia */}
      <Stagger className="grid gap-6 md:grid-cols-4">
        <StaggerItem className="card flex flex-col justify-between md:col-span-1">
          <p className="eyebrow">Hoje</p>
          <p className="mt-6 font-serif text-6xl tabular-nums">{todays.length}</p>
          <p className="mt-2 text-sm opacity-70">
            {todays.length === 1 ? "tarefa marcada" : "tarefas marcadas"}
          </p>
        </StaggerItem>
        <StaggerItem className="card flex flex-col justify-between md:col-span-1">
          <p className="eyebrow">Concluídas hoje</p>
          <p className="mt-6 font-serif text-6xl tabular-nums">{doneToday}</p>
          <p className="mt-2 text-sm opacity-70">
            {doneToday === 0 ? "Cada pequena conquista conta." : "Boa, Sofia. Mais uma coisa resolvida."}
          </p>
        </StaggerItem>
        <StaggerItem className="card flex flex-col justify-between md:col-span-1">
          <p className="eyebrow">Próxima avaliação</p>
          {upcoming[0] ? (
            <>
              <p className="mt-6 font-serif text-6xl tabular-nums">{daysUntil(upcoming[0].starts_at)}</p>
              <p className="mt-2 text-sm opacity-70">
                {upcoming[0].subject?.name} · {upcoming[0].title}
              </p>
            </>
          ) : (
            <p className="mt-6 font-serif text-2xl opacity-70">Sem avaliações previstas.</p>
          )}
        </StaggerItem>
        <StaggerItem className="card flex items-center justify-center md:col-span-1">
          <ProgressRing value={progress.overall} size={132} label="Progresso geral" />
        </StaggerItem>
      </Stagger>

      {/* 3. Avaliações e tarefas de hoje */}
      <section className="grid gap-12 md:grid-cols-2">
        <Reveal>
          <div className="mb-6 flex items-end justify-between">
            <h2 className="font-serif text-4xl">Próximas avaliações</h2>
            <Link href="/progresso" className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100">
              Ver todas
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="font-serif text-xl italic opacity-70">Sem avaliações previstas de momento.</p>
          ) : (
            <ul className="divide-y" style={{ borderColor: "var(--line)" }}>
              {upcoming.map((a) => (
                <li key={a.id} className="flex items-baseline justify-between gap-4 py-5">
                  <div>
                    <p className="font-serif text-2xl">{a.subject?.name}</p>
                    <p className="mt-1 text-sm opacity-70">
                      {a.title} · {formatPT(a.starts_at, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  <span className="font-serif text-3xl tabular-nums opacity-80">{daysUntil(a.starts_at)}d</span>
                </li>
              ))}
            </ul>
          )}
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mb-6 flex items-end justify-between">
            <h2 className="font-serif text-4xl">Para hoje</h2>
            <Link href="/calendario" className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100">
              Abrir o dia
            </Link>
          </div>
          {todays.length === 0 ? (
            <p className="font-serif text-xl italic opacity-70">Não faz mal se hoje precisares de abrandar.</p>
          ) : (
            <ul className="divide-y" style={{ borderColor: "var(--line)" }}>
              {todays.slice(0, 5).map((t) => (
                <li key={t.id} className="py-4 font-serif text-xl leading-snug">
                  {t.title}
                </li>
              ))}
            </ul>
          )}
        </Reveal>
      </section>

      {/* 4. Progresso académico, por disciplina */}
      <section>
        <Reveal>
          <p className="eyebrow">Percurso académico</p>
          <h2 className="mt-3 font-serif text-4xl">Como vai o estudo</h2>
        </Reveal>
        <Stagger className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
          {subjects.map((subject) => {
            const subjectProgress = computeProgress(academicTasks.filter((t) => t.subject_id === subject.id));
            return (
              <StaggerItem key={subject.id}>
                <div className="mb-3 flex items-baseline justify-between">
                  <span className="font-serif text-2xl">{subject.name}</span>
                  <span className="text-sm tabular-nums opacity-70">
                    {subjectProgress.done}/{subjectProgress.total} · {subjectProgress.overall}%
                  </span>
                </div>
                <ProgressBar value={subjectProgress.overall} label={`Progresso de ${subject.name}`} />
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      {/* 5. Tempo para ti */}
      <Reveal>
        <section className="card grid items-center gap-8 md:grid-cols-12 md:p-12">
          <div className="md:col-span-7">
            <p className="eyebrow">Tempo para ti</p>
            <h2 className="mt-4 font-serif text-4xl md:text-5xl">{rest.titulo}</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed opacity-75">{rest.texto}</p>
            <Link href="/tempo" className="btn-secondary mt-8">
              Ver o ritmo das férias
            </Link>
          </div>
          <p className="font-serif text-3xl italic leading-snug opacity-80 md:col-span-5 md:text-right">
            “Não tens de fazer tudo de uma vez.”
          </p>
        </section>
      </Reveal>

      {/* 6. Mensagem pessoal, sempre disponível */}
      <Reveal className="mx-auto max-w-2xl">
        <details className="card group">
          <summary className="cursor-pointer list-none">
            <p className="eyebrow">Uma mensagem para ti</p>
            <p className="mt-3 font-serif text-2xl">Sofia,</p>
            <p className="mt-2 text-sm opacity-70 group-open:hidden">Toca para ler com calma.</p>
          </summary>
          <div className="mt-6 space-y-4 font-serif text-lg leading-relaxed">
            {PERSONAL_MESSAGE.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <p className="pt-2 text-right">Está tudo bem. ❤️</p>
          </div>
        </details>
      </Reveal>
    </div>
  );
}
