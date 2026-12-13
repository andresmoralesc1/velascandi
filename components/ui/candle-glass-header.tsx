"use client";

import React, { useEffect, useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export interface GlassHeaderNavItem {
  label: string;
  href: string;
  sectionId: string;
}

const NAV_ITEMS: GlassHeaderNavItem[] = [
  { label: "Inicio", href: "#inicio", sectionId: "inicio" },
  { label: "Colección", href: "#coleccion", sectionId: "coleccion" },
  { label: "Aromas", href: "#aromas", sectionId: "aromas" },
  { label: "El Ritual", href: "#ritual", sectionId: "ritual" },
];

export interface CandleGlassHeaderProps {
  brandName: string;
  cartCount: number;
  onOpenCart: () => void;
}

/**
 * Top-tier Glassmorphism Header following the 3-Zone Top Bar Contract:
 * [Single-line Brand Wordmark] — [4 single-line Nav Links] — [1 Primary Action]
 * Audited for mobile touch ergonomics (>=44px hitboxes, safe-area top, scroll lock).
 */
export function CandleGlassHeader({
  brandName,
  cartCount,
  onOpenCart,
}: CandleGlassHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeSection, setActiveSection] = useState<string>("inicio");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const updateScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      setScrolled(y > 28);

      const docHeight = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setProgress(Math.min(1, Math.max(0, y / docHeight)));

      const probeY = y + window.innerHeight * 0.32;
      let current = "inicio";
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.sectionId);
        if (el && el.offsetTop <= probeY) {
          current = item.sectionId;
        }
      }
      setActiveSection(current);
      rafId = 0;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 transition-all duration-300 pt-[env(safe-area-inset-top)]",
          scrolled ? "glass-nav-scrolled" : "glass-nav-top"
        )}
      >
        <div className="mx-auto flex h-[60px] sm:h-[68px] max-w-6xl items-center justify-between gap-3 md:gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#inicio"
            className="group inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap shrink-0 rounded-md py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5 text-amber-300 transition-transform duration-200 group-hover:scale-105 shrink-0"
              fill="none"
            >
              <path
                d="M12 2.75C12 2.75 7.75 7.45 7.75 11.45C7.75 13.85 9.65 15.75 12 15.75C14.35 15.75 16.25 13.85 16.25 11.45C16.25 7.45 12 2.75 12 2.75Z"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <path
                d="M12 8.2C12 8.2 10.3 10.2 10.3 11.65C10.3 12.6 11.06 13.35 12 13.35C12.94 13.35 13.7 12.6 13.7 11.65C13.7 10.2 12 8.2 12 8.2Z"
                fill="currentColor"
                opacity="0.85"
              />
              <path
                d="M9.5 18.75H14.5M10.5 21.25H13.5"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
                opacity="0.7"
              />
            </svg>
            <span className="font-display text-[20px] sm:text-2xl font-semibold tracking-wide text-[#FAF5EC] transition-colors group-hover:text-amber-200">
              {brandName}
            </span>
          </a>

          {/* Zone 2: 4 Clean Single-Line Navigation Links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.sectionId;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "relative inline-flex min-h-[40px] items-center py-2 text-[13px] font-medium tracking-[0.02em] whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60 rounded-sm",
                    isActive
                      ? "text-[#FAF5EC]"
                      : "text-[#B8AEA3] hover:text-[#FAF5EC]"
                  )}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="velas-nav-underline"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 36,
                      }}
                      className="absolute inset-x-0 bottom-0.5 h-[1.5px] bg-gradient-to-r from-amber-200/40 via-amber-300 to-amber-200/40"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action (+ 44px Mobile Menu Trigger on < md) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenCart();
              }}
              aria-label={
                cartCount > 0
                  ? `Abrir mi selección (${cartCount} piezas)`
                  : "Abrir cotización y selección"
              }
              className="group inline-flex min-h-[44px] md:min-h-[40px] items-center justify-center gap-2 rounded-full border border-amber-200/25 bg-amber-400/12 px-3.5 sm:px-4 py-2 text-xs font-semibold text-[#FAF5EC] backdrop-blur-md transition-all duration-200 hover:border-amber-300/50 hover:bg-amber-400/20 active:scale-[0.97] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-amber-300 transition-transform duration-200 group-hover:-translate-y-0.5 shrink-0" />
              <span className="hidden xs:inline sm:inline">
                {cartCount > 0 ? "Mi Selección" : "Pedir"}
              </span>
              <span className="sm:hidden">
                {cartCount > 0 ? "Bolsa" : "Pedir"}
              </span>
              {cartCount > 0 && (
                <span className="font-mono tabular-nums text-[11px] font-semibold text-amber-200">
                  ({cartCount})
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-full border border-amber-100/15 bg-white/[0.04] text-[#FAF5EC] transition-colors hover:bg-white/[0.1] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Hairline Compositor-Only Scroll Progress Line */}
        <div
          aria-hidden="true"
          className="h-[1.5px] w-full bg-white/[0.03] overflow-hidden"
        >
          <div
            className="h-full w-full origin-left bg-gradient-to-r from-amber-600/80 via-amber-300 to-amber-100/90"
            style={{
              transform: `scaleX(${progress})`,
              willChange: "transform",
            }}
          />
        </div>
      </header>

      {/* Mobile Frosted Glass Navigation Sheet */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-40 md:hidden bg-[#0B0807]/78 backdrop-blur-xl pt-[76px] px-4"
            onClick={() => setMobileOpen(false)}
          >
            <motion.nav
              aria-label="Menú móvil"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel-elevated rounded-2xl p-4 flex flex-col gap-1"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.sectionId;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex min-h-[48px] items-center justify-between rounded-xl px-4 text-base font-medium transition-colors",
                      isActive
                        ? "bg-amber-400/14 text-amber-200"
                        : "text-[#D9D0C5] hover:bg-white/[0.04] hover:text-white"
                    )}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="text-[11px] font-medium text-amber-300/90">
                        Actual
                      </span>
                    )}
                  </a>
                );
              })}
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
