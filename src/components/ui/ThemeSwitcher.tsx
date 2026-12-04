"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { Palette, Type, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const THEMES = [
  { id: "safety", name: "Safety", colors: ["#0F172A", "#EA580C", "#FDBA74"] },
  { id: "eco", name: "Eco", colors: ["#06140C", "#16A34A", "#BBF7D0"] },
  { id: "midnight", name: "Midnight", colors: ["#080A18", "#2563EB", "#BFDBFE"] },
  { id: "industrial", name: "Industrial", colors: ["#18181B", "#CA8A04", "#FEF08A"] },
  { id: "service", name: "Service", colors: ["#0F172A", "#DC2626", "#FEE2E2"] },
  { id: "electric-aqua", name: "Electric Aqua", colors: ["#0B132B", "#35D4E8", "#A5F3FC"] },
  { id: "electric-lime", name: "Electric Lime", colors: ["#18181B", "#C5EB45", "#E7FAAA"] },
  { id: "copper", name: "Champagne Copper", colors: ["#182D38", "#D6A66E", "#F7DEC0"] },
] as const;

type ThemeId = (typeof THEMES)[number]["id"];
type FontPreset = "modern" | "classic";

const subscribe = () => () => {};
function isPreviewHostname() {
  const hostname = window.location.hostname;
  return hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname.endsWith(".hostingersite.com");
}

export default function ThemeSwitcher() {
  // Never display or apply a preview palette on the public production domain.
  const previewEnabled = useSyncExternalStore(subscribe, isPreviewHostname, () => false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTheme, setActiveTheme] = useState<ThemeId>(() => {
    if (typeof window === "undefined") return "safety";
    try {
      const stored = window.localStorage.getItem("dc-color-theme");
      return THEMES.some((theme) => theme.id === stored) ? stored as ThemeId : "safety";
    } catch {
      return "safety";
    }
  });
  const [activeFont, setActiveFont] = useState<FontPreset>(() => {
    if (typeof window === "undefined") return "modern";
    try {
      return window.localStorage.getItem("dc-font-preset") === "classic" ? "classic" : "modern";
    } catch {
      return "modern";
    }
  });

  useEffect(() => {
    if (!previewEnabled) return;
    if (activeTheme === "safety") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", activeTheme);
    }
    try {
      window.localStorage.setItem("dc-color-theme", activeTheme);
    } catch {
      // Palette preview still works if browser storage is disabled.
    }
  }, [activeTheme, previewEnabled]);

  useEffect(() => {
    if (!previewEnabled) return;
    document.body.classList.remove("font-modern", "font-classic");
    document.body.classList.add(activeFont === "classic" ? "font-classic" : "font-modern");
    try {
      window.localStorage.setItem("dc-font-preset", activeFont);
    } catch {
      // Font preview still works without browser storage.
    }
  }, [activeFont, previewEnabled]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  if (!previewEnabled) return null;

  return (
    <div className="fixed bottom-5 left-5 z-[9999] text-slate-900">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="theme-preview-panel"
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            className="mb-3 max-h-[70vh] w-[min(21rem,calc(100vw-2.5rem))] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl"
          >
            <div className="mb-1 flex items-center justify-between gap-2">
              <p className="text-sm font-black text-slate-900">Color palette preview</p>
              <button
                type="button"
                aria-label="Close color palette preview"
                onClick={() => setIsOpen(false)}
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <p className="mb-4 text-xs text-slate-500">
              Staging only. Changes are saved for this browser, not the live website.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setActiveTheme(theme.id)}
                  aria-pressed={activeTheme === theme.id}
                  className={
                    "rounded-xl border p-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 " +
                    (activeTheme === theme.id
                      ? "border-slate-900 bg-slate-100"
                      : "border-slate-200 bg-white hover:bg-slate-50")
                  }
                >
                  <span className="mb-2 flex overflow-hidden rounded-md">
                    {theme.colors.map((color) => (
                      <span key={color} className="h-6 flex-1" style={{ backgroundColor: color }} />
                    ))}
                  </span>
                  <span className="block text-xs font-bold leading-snug text-slate-800">{theme.name}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setActiveTheme("safety")}
              className="mt-3 text-xs font-bold text-slate-600 underline hover:text-slate-900"
            >
              Reset to original orange
            </button>
            <div className="mt-4 border-t border-slate-200 pt-3">
              <p className="mb-2 flex items-center gap-2 text-xs font-black uppercase text-slate-500">
                <Type size={14} /> Font style
              </p>
              <div className="flex gap-2">
                {(["modern", "classic"] as const).map((font) => (
                  <button
                    key={font}
                    type="button"
                    onClick={() => setActiveFont(font)}
                    aria-pressed={activeFont === font}
                    className={
                      "flex-1 rounded-lg border px-3 py-2 text-xs font-bold capitalize " +
                      (activeFont === font
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50")
                    }
                  >
                    {font}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls="theme-preview-panel"
        className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-slate-900 px-4 py-3 text-xs font-black text-white shadow-2xl hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
      >
        <Palette size={18} />
        Preview colors
      </button>
    </div>
  );
}
