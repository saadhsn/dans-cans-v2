"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, HandHelping, RotateCw, ShieldCheck, Truck, Zap } from "lucide-react";
import { SERVICEABLE_ZIP_TOWNS } from "@/data/serviceArea";

const DumpsterScene = dynamic(() => import("./DumpsterScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <Image src="/hero-can.png" alt="Dan's Cans dumpster preview" width={470} height={400} className="max-h-72 w-auto object-contain" />
    </div>
  ),
});

const themes = {
  dusk: { label: "Sunset", background: "#091321", shine: "#e86726", model: "#e86418" },
  aqua: { label: "Electric", background: "#091a24", shine: "#31b5d0", model: "#e86418" },
  steel: { label: "Steel", background: "#151c25", shine: "#e4a765", model: "#e86418" },
} as const;

type ThemeKey = keyof typeof themes;
type Status = "idle" | "valid" | "invalid" | "short";

const subscribeMotion = (onChange: () => void) => {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};
const getMotionPreference = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Hero3DPreview() {
  const [palette, setPalette] = useState<ThemeKey>("dusk");
  const [zip, setZip] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [turn, setTurn] = useState(-0.38);
  const dragX = useRef<number | null>(null);
  const [available, setAvailable] = useState(false);
  const reduced = useSyncExternalStore(subscribeMotion, getMotionPreference, () => false);
  const theme = themes[palette];

  useEffect(() => {
    // Delay capability detection until after mount to avoid SSR/hydration mismatches.
    const frame = window.requestAnimationFrame(() => {
      try {
        const tester = document.createElement("canvas");
        const supported = Boolean(tester.getContext("webgl2") || tester.getContext("webgl"));
        setAvailable(supported);
      } catch {
        setAvailable(false);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const checkZip = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (zip.length !== 5) { setStatus("short"); return; }
    setStatus(Object.hasOwn(SERVICEABLE_ZIP_TOWNS, zip) ? "valid" : "invalid");
    // No Ads conversion is fired in this experimental preview.
  };

  return (
    <main className="min-h-screen bg-[#080f1c]">
      <section
        className="relative isolate min-h-svh overflow-hidden text-white"
        style={{
          backgroundColor: theme.background,
          backgroundImage: [
            "radial-gradient(ellipse 65% 70% at 80% 32%, " + theme.shine + "5c, transparent 66%)",
            "radial-gradient(ellipse 60% 55% at 93% 93%, #2440639c, transparent 65%)",
            "linear-gradient(120deg, #07111f 0%, " + theme.background + " 58%, #111a2c 100%)",
          ].join(", "),
        }}
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-35" style={{ backgroundImage: "linear-gradient(90deg, transparent 95%, #9eafbb1a 95%),linear-gradient(0deg,transparent 95%, #9eafbb1a 95%)", backgroundSize: "88px 88px", maskImage: "linear-gradient(to bottom,transparent,black 65%, transparent)" }} />
        <div aria-hidden className="pointer-events-none absolute -bottom-48 left-1/2 h-72 w-[120%] -translate-x-1/2 rotate-[-8deg] rounded-[50%] bg-[#f2632b]/10 blur-[90px]" />
        <div className="relative z-10 mx-auto max-w-7xl px-5 pb-14 pt-32 sm:px-8 lg:pb-20 lg:pt-40">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-black uppercase tracking-[0.2em] text-orange-200">3D CONCEPT · NOT LIVE</span>
            <Link href="/" className="text-xs text-slate-300 underline underline-offset-4 hover:text-white">Back to existing homepage</Link>
          </div>
          <div className="grid items-center gap-3 lg:grid-cols-[1fr_1.12fr] lg:gap-8">
            <div className="max-w-2xl lg:order-1">
              <p className="mb-4 flex items-center gap-2 text-xs font-black uppercase tracking-[0.24em] text-orange-300">
                <span className="h-0.5 w-8 bg-orange-400" /> REAL LOCAL SERVICE. NEXT-LEVEL EXPERIENCE.
              </p>
              <h1 className="text-[clamp(2.75rem,8vw,6rem)] font-black uppercase italic leading-[0.94] tracking-[-0.055em]">
                DUMPSTER <span className="block">RENTAL.</span>
                <span className="block text-[#ff833b]">WITHOUT THE</span>
                <span className="block text-[#ff833b]">HASSLE.</span>
              </h1>
              <p className="mt-5 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-lg">
                From home cleanouts to construction sites — transparent pricing, driveway-safe delivery, and a crew that knows Connecticut.
              </p>
              <p className="mt-4 text-sm font-bold text-orange-200">
                Proudly Serving Shelton, CT &amp; Surrounding Communities
              </p>
              <Link
                href="/junk-removal/"
                className="mt-3 inline-flex items-center gap-2 rounded-full border border-orange-300/40 bg-orange-400/10 px-4 py-2 text-xs font-black uppercase tracking-wide text-orange-200 hover:bg-orange-400/20"
              >
                <HandHelping size={16} /> Now also offering Junk Removal <ArrowRight size={14} />
              </Link>
              <div className="mt-7 hidden flex-wrap gap-5 text-xs font-bold uppercase tracking-wide text-slate-300 lg:flex">
                <span className="inline-flex items-center gap-2"><ShieldCheck size={18} className="text-orange-400" /> Driveway safe</span>
                <span className="inline-flex items-center gap-2"><Truck size={18} className="text-orange-400" /> Fast delivery</span>
                <span className="inline-flex items-center gap-2"><Zap size={18} className="text-orange-400" /> Clear pricing</span>
              </div>
            </div>
            <div className="relative lg:order-2">
              <div
                role="img"
                aria-label="Interactive 3D model of an orange roll-off dumpster; drag horizontally to rotate it."
                className="relative mx-auto h-[215px] w-full max-w-[640px] cursor-grab select-none active:cursor-grabbing sm:h-[340px] lg:h-[560px]"
                style={{ touchAction: "pan-y" }}
                onPointerDown={(event) => {
                  dragX.current = event.clientX;
                  if (event.pointerType === "mouse") event.currentTarget.setPointerCapture(event.pointerId);
                }}
                onPointerMove={(event) => {
                  if (dragX.current === null) return;
                  const delta = event.clientX - dragX.current;
                  if (Math.abs(delta) < 1) return;
                  setTurn((prev) => prev + delta * 0.008);
                  dragX.current = event.clientX;
                }}
                onPointerUp={() => { dragX.current = null; }}
                onPointerCancel={() => { dragX.current = null; }}
                onLostPointerCapture={() => { dragX.current = null; }}
              >
                <div className="pointer-events-none absolute left-1/2 top-1/2 h-[60%] w-[74%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-500/15 blur-[65px]" />
                {available ? (
                  <DumpsterScene rotation={turn} reducedMotion={reduced} accent={theme.model} />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Image src="/hero-can.png" alt="" width={500} height={400} className="max-h-full w-auto object-contain" />
                  </div>
                )}
                <div className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-slate-950/50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-300 backdrop-blur-sm">
                  <RotateCw size={13} /> Drag to rotate · Real-time 3D
                </div>
              </div>
            </div>
          </div>
          <div className="mt-3 flex flex-col gap-3 lg:mt-4 lg:flex-row lg:items-center lg:justify-between">
            <form onSubmit={checkZip} className="flex w-full max-w-xl flex-col gap-2 rounded-2xl border border-white/10 bg-white p-2 shadow-2xl sm:flex-row">
              <input
                aria-label="ZIP code"
                autoComplete="postal-code"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={5}
                value={zip}
                onChange={(event) => { setZip(event.target.value.replace(/\D/g, "").slice(0,5)); setStatus("idle"); }}
                placeholder="Enter ZIP Code"
                className="min-w-0 flex-1 rounded-xl px-4 py-3.5 font-semibold text-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
              />
              <button type="submit" className="rounded-xl bg-[#e85e17] px-7 py-3.5 text-sm font-black uppercase text-white transition-colors hover:bg-[#c94e10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                Check Prices <ArrowRight className="ml-2 inline" size={15} />
              </button>
            </form>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span className="font-bold uppercase tracking-widest">Preview lighting</span>
              {Object.entries(themes).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPalette(key as ThemeKey)}
                  aria-pressed={palette === key}
                  className={"rounded-full border px-3 py-1.5 font-bold transition-colors " +
                    (palette === key ? "border-orange-400 bg-orange-400 text-slate-950" : "border-white/20 bg-white/5 hover:bg-white/10")}
                >{item.label}</button>
              ))}
            </div>
          </div>
          <div aria-live="polite" className="mt-3 min-h-6 text-sm font-semibold">
            {status === "valid" && <p className="text-emerald-300">We serve {SERVICEABLE_ZIP_TOWNS[zip]}, CT ({zip}). This is a preview—no lead was submitted.</p>}
            {status === "invalid" && <p className="text-rose-300">Sorry, {zip} is outside our current service area.</p>}
            {status === "short" && <p className="text-amber-300">Please enter a 5-digit ZIP code.</p>}
          </div>
        </div>
      </section>
      <section className="border-t border-white/10 bg-[#0b1422] px-6 py-16 text-white">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-bold uppercase tracking-widest text-orange-300">Experimental release · Stage one</p>
          <h2 className="mt-3 text-3xl font-black uppercase italic">A hero that feels different.</h2>
          <p className="mt-4 max-w-3xl text-slate-300">
            This proof of concept uses live 3D geometry, directional lighting, and pointer-based rotation.
            The next stage can replace the procedural bin with a detailed 3D model and animate delivery as visitors scroll.
          </p>
          <Link href="/" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-orange-300 underline underline-offset-4">
            Return to the current homepage <ArrowRight size={16}/>
          </Link>
        </div>
      </section>
    </main>
  );
}
