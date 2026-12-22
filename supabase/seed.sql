-- =====================================================================
-- PROJECT SOFIA — dados iniciais
-- Executar DEPOIS do schema.sql, uma única vez.
-- =====================================================================

-- 1) Membros: cria primeiro as contas em Authentication > Users (sem sign-up público),
--    depois substitui os emails abaixo e executa este bloco.
insert into public.planner_members (user_id, display_name)
select id, 'Sofia' from auth.users where email = 'sofia@exemplo.pt'
on conflict (user_id) do nothing;

insert into public.planner_members (user_id, display_name)
select id, 'Criador' from auth.users where email = 'o.teu.email@exemplo.pt'
on conflict (user_id) do nothing;

-- 2) Disciplinas
insert into public.subjects (id, name) values
  ('bioquimica', 'Bioquímica'),
  ('etologia', 'Etologia'),
  ('fundamentos', 'Fundamentos'),
  ('biologia', 'Biologia'),
  ('anatomia', 'Anatomia'),
  ('aem', 'AEM')
on conflict (id) do nothing;

-- 3) Avaliações confirmadas (Anatomia fica sem data, por confirmar)
insert into public.assessments (subject_id, title, starts_at) values
  ('bioquimica', 'Frequência', '2027-01-04 14:00:00+00'),
  ('etologia',   'Frequência', '2027-01-05 12:00:00+00'),
  ('fundamentos','Frequência', '2027-01-06 17:00:00+00'),
  ('aem',        'Teste',      '2027-01-11 10:00:00+00'),
  ('biologia',   'Frequência', '2027-01-12 14:00:00+00'),
  ('aem',        'Gincana',    '2027-01-13 09:00:00+00');

-- 4) Tarefas académicas (sem data: Sofia decide quando as agenda)
insert into public.tasks (title, area, subject_id) values
  ('Fazer o caderno de Bioquímica', 'academico', 'bioquimica'),
  ('Estudar teoria de Bioquímica', 'academico', 'bioquimica'),
  ('Estudar prática de Bioquímica', 'academico', 'bioquimica'),
  ('Fazer exercícios de Bioquímica', 'academico', 'bioquimica'),
  ('Rever matéria de Bioquímica', 'academico', 'bioquimica'),
  ('Terminar o trabalho de Etologia', 'academico', 'etologia'),
  ('Estudar teoria de Etologia', 'academico', 'etologia'),
  ('Estudar prática de Etologia', 'academico', 'etologia'),
  ('Rever matéria de Etologia', 'academico', 'etologia'),
  ('Estudar matéria de Fundamentos', 'academico', 'fundamentos'),
  ('Fazer revisões de Fundamentos', 'academico', 'fundamentos'),
  ('Preparar componente prática de Fundamentos', 'academico', 'fundamentos'),
  ('Estudar teoria de Biologia', 'academico', 'biologia'),
  ('Estudar prática de Biologia', 'academico', 'biologia'),
  ('Fazer exercícios de Biologia', 'academico', 'biologia'),
  ('Rever matéria de Biologia', 'academico', 'biologia'),
  ('Estudar teoria de Anatomia', 'academico', 'anatomia'),
  ('Estudar prática de Anatomia', 'academico', 'anatomia'),
  ('Rever matéria de Anatomia', 'academico', 'anatomia'),
  ('Preparar o teste de AEM', 'academico', 'aem'),
  ('Preparar a gincana de AEM', 'academico', 'aem');

-- 5) Tarefas de praxe
insert into public.tasks (title, area, responsible, after_classes) values
  ('Terminar a página ilustrada do OLX (venda de um cavalo)', 'praxe', 'Mestre Afonso', false),
  ('Criar um leão ou tigre de peluche feito à mão', 'praxe', 'Mestre Loureiro', false),
  ('Escrever 100 razões para escolher o Mestre Dias como madrinha', 'praxe', 'Mestre Loureiro', false),
  ('Criar algo relacionado com "Aqueles 3"', 'praxe', 'Mestre Bárbara', false),
  ('Completar duas folhas manuscritas com o Almirante Manel', 'praxe', 'Almirante Manel', true),
  ('Saltar para o tanque', 'praxe', 'Almirante Carlos', true);
