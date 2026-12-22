export default function TempoPage() {
  return (
    <div className="space-y-20">
      <header className="max-w-2xl">
        <p className="eyebrow">05 — Tempo para ti</p>
        <h1 className="mt-4 font-serif text-5xl md:text-7xl">Descansar também faz parte do plano.</h1>
        <p className="mt-6 text-sm leading-relaxed opacity-70">
          Não é um espaço vazio a preencher. É parte do caminho.
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="card">
          <p className="eyebrow">24 e 25 de dezembro</p>
          <p className="mt-4 font-serif text-4xl">Dias completamente livres.</p>
          <p className="mt-4 text-sm opacity-70">Sem tarefas, sem contas. Natal com quem gostas.</p>
        </div>
        <div className="card">
          <p className="eyebrow">Ritmo sugerido</p>
          <ul className="mt-4 space-y-4 font-serif text-2xl">
            <li>Dias úteis: cerca de 4 a 5 horas de trabalho.</li>
            <li>Fins de semana: cerca de 2 a 3 horas de trabalho.</li>
          </ul>
          <p className="mt-4 text-sm opacity-70">São planos, não limites. Ajusta como precisares.</p>
        </div>
      </section>

      <section className="mx-auto max-w-2xl text-center">
        <p className="font-serif text-3xl italic leading-snug">
          Rir, sair, dormir bem, comer com calma. Isto também é produtivo à sua maneira.
        </p>
      </section>
    </div>
  );
}
