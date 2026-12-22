"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useTema } from "./ThemeProvider";

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { tema, alternar } = useTema();
  const reduce = useReducedMotion();
  const escuro = tema === "dark";

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={escuro ? "Mudar para modo claro" : "Mudar para modo escuro"}
      aria-pressed={escuro}
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition duration-300 hover:bg-[var(--surface-2)] active:scale-90 ${className}`}
      style={{ borderColor: "var(--line)" }}
    >
      <motion.span
        key={tema}
        initial={reduce ? false : { rotate: -70, opacity: 0, scale: 0.6 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="grid place-items-center"
        aria-hidden
      >
        {escuro ? <Moon size={16} strokeWidth={1.5} /> : <Sun size={16} strokeWidth={1.5} />}
      </motion.span>
    </button>
  );
}
