-- =====================================================================
-- PROJECT SOFIA — esquema da base de dados
-- Executar no Supabase: SQL Editor > New query > colar tudo > Run
-- =====================================================================

-- Membros do planeador partilhado (apenas estas contas veem e alteram dados)
create table if not exists public.planner_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null
);

create table if not exists public.subjects (
  id text primary key,
  name text not null
);

create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  subject_id text not null references public.subjects(id) on delete cascade,
  title text not null,
  starts_at timestamptz not null
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  area text not null default 'academico' check (area in ('academico', 'praxe', 'pessoal')),
  subject_id text references public.subjects(id) on delete set null,
  responsible text,
  -- Tarefas de praxe que só podem acontecer depois das aulas
  after_classes boolean not null default false,
  scheduled_for date,
  duration_min integer not null default 60 check (duration_min > 0),
  priority text not null default 'normal' check (priority in ('baixa', 'normal', 'alta')),
  notes text,
  done boolean not null default false,
  done_at timestamptz,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Nunca agendar tarefas de praxe pós-aulas durante as férias
  constraint praxe_fora_das_ferias check (
    not (after_classes and scheduled_for between date '2026-12-23' and date '2027-01-13')
  )
);

-- Atualiza updated_at automaticamente
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tasks_set_updated_at on public.tasks;
create trigger tasks_set_updated_at before update on public.tasks
  for each row execute function public.set_updated_at();

-- =====================================================================
-- Row Level Security
-- =====================================================================

-- Função que verifica se o utilizador autenticado é membro do planeador
create or replace function public.is_planner_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.planner_members where user_id = auth.uid());
$$;

alter table public.planner_members enable row level security;
alter table public.subjects enable row level security;
alter table public.assessments enable row level security;
alter table public.tasks enable row level security;

-- Membros: cada um só vê a sua própria linha
create policy "membro vê-se a si próprio"
  on public.planner_members for select
  using (user_id = auth.uid());

-- Disciplinas e avaliações: leitura e escrita apenas para membros
create policy "membros leem disciplinas"
  on public.subjects for select using (public.is_planner_member());
create policy "membros alteram disciplinas"
  on public.subjects for all using (public.is_planner_member()) with check (public.is_planner_member());

create policy "membros leem avaliações"
  on public.assessments for select using (public.is_planner_member());
create policy "membros alteram avaliações"
  on public.assessments for all using (public.is_planner_member()) with check (public.is_planner_member());

-- Tarefas: ambos os membros veem, criam, editam e apagam
create policy "membros leem tarefas"
  on public.tasks for select using (public.is_planner_member());
create policy "membros criam tarefas"
  on public.tasks for insert with check (public.is_planner_member());
create policy "membros atualizam tarefas"
  on public.tasks for update using (public.is_planner_member()) with check (public.is_planner_member());
create policy "membros apagam tarefas"
  on public.tasks for delete using (public.is_planner_member());

-- =====================================================================
-- Sincronização em tempo real
-- =====================================================================
alter publication supabase_realtime add table public.tasks;
