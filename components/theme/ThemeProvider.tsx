"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Tema = "light" | "dark";

const STORAGE_KEY = "sofia-tema";

type ThemeContextValue = { tema: Tema; alternar: () => void };
const ThemeContext = createContext<ThemeContextValue | null>(null);

function aplicar(tema: Tema, guardar: boolean) {
  const root = document.documentElement;
  root.classList.add("tema-a-mudar");
  root.dataset.theme = tema;
  if (guardar) {
    try {
      localStorage.setItem(STORAGE_KEY, tema);
    } catch {
      // Armazenamento indisponível (modo privado): o tema funciona na mesma nesta sessão.
    }
  }
  window.setTimeout(() => root.classList.remove("tema-a-mudar"), 600);
}

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [tema, setTema] = useState<Tema>("light");

  useEffect(() => {
    // O script no <head> já aplicou o tema; aqui apenas sincronizamos o estado.
    setTema(document.documentElement.dataset.theme === "dark" ? "dark" : "light");

    // Enquanto não houver escolha guardada, acompanha o modo do sistema.
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = (event: MediaQueryListEvent) => {
      let guardado: string | null = null;
      try {
        guardado = localStorage.getItem(STORAGE_KEY);
      } catch {
        guardado = null;
      }
      if (!guardado) {
        const next: Tema = event.matches ? "dark" : "light";
        aplicar(next, false);
        setTema(next);
      }
    };
    mq.addEventListener("change", onSystemChange);
    return () => mq.removeEventListener("change", onSystemChange);
  }, []);

  const alternar = useCallback(() => {
    const next: Tema = tema === "dark" ? "light" : "dark";
    aplicar(next, true);
    setTema(next);
  }, [tema]);

  const value = useMemo(() => ({ tema, alternar }), [tema, alternar]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTema() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTema tem de ser usado dentro de ThemeProvider");
  return ctx;
}
