"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { AREA_LABELS, CELEBRATIONS, formatPT } from "@/lib/utils";
import type { Area, Priority, Subject, Task } from "@/lib/types";

type Props = {
  initialTasks: Task[];
  subjects: Subject[];
  lockedArea?: Area;
  tone?: "vet" | "praxe";
};

const PRIORITY_LABELS: Record<Priority, string> = {
  baixa: "Baixa",
  normal: "Normal",
  alta: "Alta",
};

const emptyDraft = {
  title: "",
  area: "academico" as Area,
  subject_id: "",
  responsible: "",
  scheduled_for: "",
  duration_min: 60,
  priority: "normal" as Priority,
  notes: "",
};

export default function TaskBoard({ initialTasks, subjects, lockedArea, tone = "vet" }: Props) {
  const supabase = useMemo(() => createClient(), []);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [draft, setDraft] = useState({ ...emptyDraft, area: lockedArea ?? "academico" });
  const [error, setError] = useState<string | null>(null);
  const [celebration, setCelebration] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const refresh = useCallback(async () => {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("scheduled_for", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: true });
    if (error) setError("Não foi possível atualizar as tarefas. Tenta novamente.");
    else setTasks((data ?? []) as Task[]);
  }, [supabase]);

  // Sincronização em tempo real entre dispositivos
  useEffect(() => {
    const channel = supabase
      .channel("tasks-sofia")
      .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, () => {
        refresh();
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, refresh]);

  useEffect(() => {
    if (!celebration) return;
    const timer = setTimeout(() => setCelebration(null), 3500);
    return () => clearTimeout(timer);
  }, [celebration]);

  const visible = lockedArea ? tasks.filter((t) => t.area === lockedArea) : tasks;
  const pending = visible.filter((t) => !t.done);
  const completed = visible.filter((t) => t.done);

  async function run(action: PromiseLike<{ error: { code?: string } | null }>) {
    const { error } = await action;
    if (error) {
      setError(
        error.code === "23514"
          ? "Esta tarefa de praxe só pode ficar agendada depois de 13 de janeiro, para respeitar as férias."
          : "Algo não correu como esperado. Tenta novamente.",
      );
      refresh();
      return false;
    }
    setError(null);
    return true;
  }

  async function toggle(task: Task) {
    const done = !task.done;
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done } : t)));
    const ok = await run(
      supabase
        .from("tasks")
        .update({ done, done_at: done ? new Date().toISOString() : null })
        .eq("id", task.id),
    );
    if (ok && done) {
      setCelebration(CELEBRATIONS[Math.floor(Math.random() * CELEBRATIONS.length)]);
    }
  }

  async function reschedule(task: Task, date: string) {
    await run(
      supabase
        .from("tasks")
        .update({ scheduled_for: date || null })
        .eq("id", task.id),
    );
  }

  async function remove(task: Task) {
    if (!window.confirm(`Apagar "${task.title}"?`)) return;
    await run(supabase.from("tasks").delete().eq("id", task.id));
  }

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.title.trim()) return;
    const area = lockedArea ?? draft.area;
    const ok = await run(
      supabase.from("tasks").insert({
        title: draft.title.trim(),
        area,
        subject_id: area === "academico" && draft.subject_id ? draft.subject_id : null,
        responsible: area === "praxe" && draft.responsible ? draft.responsible.trim() : null,
        scheduled_for: draft.scheduled_for || null,
        duration_min: Number(draft.duration_min) || 60,
        priority: draft.priority,
        notes: draft.notes.trim() || null,
      }),
    );
    if (ok) {
      setDraft({ ...emptyDraft, area: lockedArea ?? "academico" });
      setShowForm(false);
    }
  }

  const subjectName = (id: string | null) => subjects.find((s) => s.id === id)?.name;

  return (
    <section className={tone === "praxe" ? "theme-praxe" : undefined}>
      <div className="mb-6 flex items-center justify-between gap-4">
        <p className="eyebrow">
          {pending.length === 0 ? "Tudo em dia por agora" : `${pending.length} por fazer, sem pressa`}
        </p>
        <button onClick={() => setShowForm((v) => !v)} className="btn-primary !py-2">
          {showForm ? "Fechar" : "Nova tarefa"}
        </button>
      </div>

      {error && (
        <p role="alert" className="mb-5 border-l-2 border-current px-4 py-2 text-sm">
          {error}
        </p>
      )}

      {showForm && (
        <form onSubmit={addTask} className="card mb-8 grid gap-5 md:grid-cols-2">
          <label className="md:col-span-2 text-sm">
            <span className="eyebrow block">Tarefa</span>
            <input
              className="field"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="O que queres fazer?"
              required
            />
          </label>

          {!lockedArea && (
            <label className="text-sm">
              <span className="eyebrow block">Área</span>
              <select
                className="field"
                value={draft.area}
                onChange={(e) => setDraft({ ...draft, area: e.target.value as Area })}
              >
                {Object.entries(AREA_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          )}

          {(lockedArea ?? draft.area) === "academico" && (
            <label className="text-sm">
              <span className="eyebrow block">Disciplina</span>
              <select
                className="field"
                value={draft.subject_id}
                onChange={(e) => setDraft({ ...draft, subject_id: e.target.value })}
              >
                <option value="">Sem disciplina</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          {(lockedArea ?? draft.area) === "praxe" && (
            <label className="text-sm">
              <span className="eyebrow block">Responsável</span>
              <input
                className="field"
                value={draft.responsible}
                onChange={(e) => setDraft({ ...draft, responsible: e.target.value })}
                placeholder="Ex.: Mestre Afonso"
              />
            </label>
          )}

          <label className="text-sm">
            <span className="eyebrow block">Dia (opcional)</span>
            <input
              type="date"
              className="field"
              value={draft.scheduled_for}
              onChange={(e) => setDraft({ ...draft, scheduled_for: e.target.value })}
            />
          </label>

          <label className="text-sm">
            <span className="eyebrow block">Duração (minutos)</span>
            <input
              type="number"
              min={5}
              step={5}
              className="field"
              value={draft.duration_min}
              onChange={(e) => setDraft({ ...draft, duration_min: Number(e.target.value) })}
            />
          </label>

          <label className="text-sm">
            <span className="eyebrow block">Prioridade</span>
            <select
              className="field"
              value={draft.priority}
              onChange={(e) => setDraft({ ...draft, priority: e.target.value as Priority })}
            >
              {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="md:col-span-2 text-sm">
            <span className="eyebrow block">Notas</span>
            <textarea
              className="field min-h-[72px] resize-y"
              value={draft.notes}
              onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
            />
          </label>

          <div className="md:col-span-2 flex justify-end">
            <button type="submit" className="btn-primary">
              Guardar tarefa
            </button>
          </div>
        </form>
      )}

      <ul className="space-y-3">
        {pending.map((task) => (
          <motion.li
            layout
            key={task.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="card !p-5"
          >
            <div className="flex gap-4">
              <button
                onClick={() => toggle(task)}
                aria-label={`Marcar "${task.title}" como concluída`}
                className="mt-1 h-6 w-6 shrink-0 rounded-full border transition duration-300 hover:bg-[var(--surface-2)] active:scale-90"
                style={{ borderColor: "var(--accent-soft)" }}
              />
              <div className="min-w-0 flex-1">
                <p className="font-serif text-xl leading-snug">{task.title}</p>
                <p className="mt-1 text-xs opacity-65">
                  {[
                    !lockedArea && AREA_LABELS[task.area],
                    subjectName(task.subject_id),
                    task.responsible,
                    `${task.duration_min} min`,
                    PRIORITY_LABELS[task.priority] !== "Normal" && `Prioridade ${PRIORITY_LABELS[task.priority].toLowerCase()}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {task.notes && <p className="mt-2 text-sm opacity-80">{task.notes}</p>}
                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
                  <label className="flex items-center gap-2">
                    <span className="opacity-65">Agendar para</span>
                    <input
                      type="date"
                      className="bg-transparent outline-none"
                      value={task.scheduled_for ?? ""}
                      onChange={(e) => reschedule(task, e.target.value)}
                    />
                  </label>
                  {task.scheduled_for && (
                    <span className="opacity-65">{formatPT(task.scheduled_for, { weekday: "long", day: "numeric", month: "long" })}</span>
                  )}
                  <button onClick={() => remove(task)} className="ml-auto opacity-55 hover:opacity-100">
                    Apagar
                  </button>
                </div>
              </div>
            </div>
          </motion.li>
        ))}
      </ul>

      {pending.length === 0 && (
        <p className="py-10 text-center font-serif text-xl italic opacity-70">
          Nada pendente. Aproveita o momento.
        </p>
      )}

      {completed.length > 0 && (
        <details className="mt-10">
          <summary className="eyebrow cursor-pointer">Concluídas ({completed.length})</summary>
          <ul className="mt-4 space-y-2">
            {completed.map((task) => (
              <li key={task.id} className="flex items-center gap-3 py-2 text-sm opacity-60">
                <button
                  onClick={() => toggle(task)}
                  aria-label={`Desfazer "${task.title}"`}
                  className="h-5 w-5 shrink-0 rounded-full bg-current/70"
                />
                <span className="line-through decoration-1">{task.title}</span>
              </li>
            ))}
          </ul>
        </details>
      )}

      <AnimatePresence>
        {celebration && (
          <motion.div
            key={celebration}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-sm px-6 py-3 text-sm shadow-lg md:bottom-10"
            style={{ background: "var(--accent)", color: "var(--on-accent)" }}
          >
            {celebration}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
