# Project Sofia

Planeador académico pessoal, em português europeu. Um espaço para organizar tudo, sem esquecer de viver.

## 1. Instalar

Requer Node.js 18.18 ou superior.

```bash
npm install
```

## 2. Criar o projeto Supabase

1. Cria um projeto em https://supabase.com.
2. Em **Project Settings > API**, copia o *Project URL* e a chave **anon public**.
3. Copia `.env.example` para `.env.local` e preenche:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

Nunca coloques a `service_role` key neste projeto.

## 3. Configurar a base de dados

No **SQL Editor** do Supabase, executa por esta ordem:

1. `supabase/schema.sql` (tabelas, Row Level Security e realtime)
2. Cria as duas contas em **Authentication > Users > Add user** (com email e palavra-passe).
   Desativa o registo público em **Authentication > Sign In / Providers** (desmarca "Allow new users to sign up")
   para que só estas duas pessoas consigam aceder.
3. Edita os emails no início de `supabase/seed.sql` e executa-o (uma única vez).

A tabela `planner_members` define quem pode aceder aos dados. As políticas de RLS só deixam
ler e escrever a membros registados, por isso mesmo que a chave anon seja pública, os dados ficam protegidos.

## 4. Executar

```bash
npm run dev
```

Abre http://localhost:3000. Ao entrar pela primeira vez, serás redirecionada para o início de sessão.

## 5. Publicar (Vercel)

1. Envia o projeto para um repositório Git.
2. Importa-o na Vercel.
3. Em **Settings > Environment Variables**, adiciona as duas variáveis `NEXT_PUBLIC_SUPABASE_*`.
4. Em Supabase, **Authentication > URL Configuration**, adiciona o domínio da Vercel como Site URL.

## Estrutura

```
app/
  login/              início de sessão
  (app)/              área protegida com navegação
    page.tsx          Início
    calendario/       dias de 23 dez a 13 jan + todas as tarefas
    estudos/          percurso académico por disciplina
    praxe/            ambiente dark academia
    tempo/            Tempo para ti
    progresso/        progresso e próximas avaliações
components/
  Nav.tsx             navegação (topo no desktop, barra inferior no telemóvel)
  TaskBoard.tsx       tarefas: criar, concluir, reagendar, apagar, sincronização em tempo real
lib/
  supabase/           clientes browser e servidor
  utils.ts            datas em PT-PT, progresso, textos de apoio
supabase/
  schema.sql          tabelas, RLS e realtime
  seed.sql            dados iniciais confirmados
middleware.ts         renovação da sessão e proteção das rotas
```

## Tema claro e escuro

O botão sol/lua no topo alterna entre modo claro e escuro. A escolha fica guardada no navegador
(chave `sofia-tema`). Sem escolha guardada, segue a preferência do sistema. Cada ambiente
(veterinário e praxe) tem tokens próprios em `app/globals.css`.

## Imagens reais

As ilustrações em `components/Ilustracoes.tsx` ocupam o lugar das fotografias. Para usar fotografia
editorial, coloca os ficheiros em `public/imagens/` e substitui o componente por `<Image />` do `next/image`.

## Por fazer

- Fotografia editorial veterinária e dark academia (ver secção acima).
- Animações GSAP / ScrollTrigger: o `gsap` não está instalado. Só Framer Motion está em uso.
- Service worker para funcionamento offline. Esta versão é instalável (manifest), mas não guarda dados offline.
- Edição completa de notas e duração de tarefas existentes.
- Página de detalhe por disciplina com histórico de revisões.
- Data da Anatomia, quando for confirmada.
