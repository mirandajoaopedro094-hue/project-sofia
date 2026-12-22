"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { NAV_ITEMS } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import ThemeToggle from "@/components/theme/ThemeToggle";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const reduce = useReducedMotion();

  async function sair() {
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      {/* Topo no telemóvel: marca, tema e saída */}
      <div
        className="sticky top-0 z-40 flex items-center justify-between px-5 py-4 md:hidden"
        style={{ background: "var(--surface)", borderBottom: "1px solid var(--line)" }}
      >
        <Link href="/" className="font-serif text-xl tracking-[0.35em]">
          SOFIA
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button onClick={sair} className="min-h-[40px] px-2 text-xs uppercase tracking-widest opacity-70">
            Sair
          </button>
        </div>
      </div>

      {/* Desktop e tablet: barra superior */}
      <header
        className="sticky top-0 z-40 hidden md:block"
        style={{ background: "var(--surface)", borderBottom: "1px solid var(--line)" }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-10 py-5">
          <Link href="/" className="font-serif text-2xl tracking-[0.35em]">
            SOFIA
          </Link>
          <nav aria-label="Principal" className="flex gap-7 text-sm">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative pb-1.5 transition-opacity duration-300 ${
                    active ? "opacity-100" : "opacity-60 hover:opacity-100"
                  }`}
                >
                  <span className="mr-1.5 text-[10px] opacity-60">{item.n}</span>
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-sublinhado"
                      className="absolute inset-x-0 -bottom-px h-px"
                      style={{ background: "var(--accent)" }}
                      transition={{ duration: reduce ? 0 : 0.5, ease: EASE }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <button onClick={sair} className="text-xs uppercase tracking-widest opacity-70 transition hover:opacity-100">
              Sair
            </button>
          </div>
        </div>
      </header>

      {/* Telemóvel: barra inferior com alvos de toque de 56px */}
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)] md:hidden"
        style={{ background: "var(--surface)", borderTop: "1px solid var(--line)" }}
      >
        <ul className="grid grid-cols-6">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 text-[10px] tracking-wide transition-opacity ${
                    active ? "opacity-100" : "opacity-55"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-mobile"
                      className="absolute inset-x-2 inset-y-1.5 -z-0 rounded-sm"
                      style={{ background: "var(--surface-2)" }}
                      transition={{ duration: reduce ? 0 : 0.5, ease: EASE }}
                    />
                  )}
                  <span className="relative font-serif text-base leading-none">{item.n}</span>
                  <span className="relative truncate">{item.short}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
