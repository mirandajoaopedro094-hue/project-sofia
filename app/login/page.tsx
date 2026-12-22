"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await createClient().auth.signInWithPassword({ email, password });
    if (error) {
      setError("Email ou palavra-passe incorretos.");
      setLoading(false);
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <main className="theme-vet flex min-h-screen items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm">
        <p className="eyebrow">Planeador académico pessoal</p>
        <h1 className="mt-4 font-serif text-5xl leading-tight">Olá, Sofia.</h1>
        <p className="mt-4 text-sm leading-relaxed opacity-75">
          Entra para veres o teu espaço. Não precisas de pensar em tudo ao mesmo tempo.
        </p>

        <form onSubmit={entrar} className="mt-10 space-y-8">
          <label className="block text-sm">
            <span className="eyebrow block">Email</span>
            <input
              type="email"
              autoComplete="email"
              required
              className="field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="eyebrow block">Palavra-passe</span>
            <input
              type="password"
              autoComplete="current-password"
              required
              className="field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && (
            <p role="alert" className="text-sm">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "A entrar…" : "Entrar"}
          </button>
        </form>
      </div>
    </main>
  );
}
