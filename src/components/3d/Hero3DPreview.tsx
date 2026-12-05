"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown, ArrowRight, ChevronLeft, ChevronRight,
  HandHelping, RotateCw, RotateCcw, Play, Pause, ShieldCheck, Truck, Zap,
} from "lucide-react";
import { SERVICEABLE_ZIP_TOWNS } from "@/data/serviceArea";

const DumpsterScene = dynamic(() => import("./DumpsterScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <Image
        src="/hero-can.png"
        alt="Dan's Cans dumpster visual"
        width={500}
        height={400}
        className="max-h-full w-auto object-contain"
      />
    </div>
  ),
});

const DeliverySequence = dynamic(() => import("./DeliverySequence"), { ssr: false });

const themes = {
  dusk: { label: "Sunset", background: "#091321", shine: "#e86726", model: "#ec681d" },
  aqua: { label: "Electric", background: "#091a24", shine: "#31b5d0", model: "#e96a20" },
  steel: { label: "Steel", background: "#151c25", shine: "#d49c63", model: "#d85c21" },
} as const;

type ThemeKey = keyof typeof themes;
type HeroMode = "truck" | "inspect";
type Status = "idle" | "valid" | "invalid" | "short";

const subscribeMotion = (onChange: () => void) => {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};
const getMotionPreference = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const rentalSteps = [
  { title: "WE PULL INTO YOUR DRIVEWAY.", eyebrow: "01 / ARRIVAL", body: "Our truck pulls up to your home with a clean roll-off dumpster.", short: "Arrive" },
  { title: "WE SET IT DOWN CAREFULLY.", eyebrow: "02 / DROP-OFF", body: "Your dumpster is placed on your driveway, ready for your project.", short: "Drop off" },
  { title: "YOU LOAD AT YOUR PACE.", eyebrow: "03 / LOAD UP", body: "Fill the dumpster during your rental with household junk, debris, or project waste.", short: "Load" },
  { title: "WE RETURN FOR PICKUP.", eyebrow: "04 / PICKUP", body: "When your rental ends, our truck returns for your loaded dumpster.", short: "Pick up" },
  { title: "JUNK GONE. DRIVEWAY CLEAR.", eyebrow: "05 / ALL DONE", body: "We haul the filled container away. The cleanup is complete.", short: "Done" },
] as const;

const junkSteps = [
  { title: "WE ARRIVE AT YOUR HOME.", eyebrow: "01 / ARRIVAL", body: "Talk with us about what needs to go, and we'll coordinate the pickup.", short: "Arrive" },
  { title: "WE GET READY TO HAUL.", eyebrow: "02 / SETUP", body: "Our crew prepares to safely remove unwanted items from your property.", short: "Set up" },
  { title: "OUR CREW HANDLES THE LOADING.", eyebrow: "03 / LOAD UP", body: "Let our team handle the heavy lifting while you get your space back.", short: "Load" },
  { title: "EVERYTHING GETS COLLECTED.", eyebrow: "04 / PICKUP", body: "The loaded material is collected for hauling away.", short: "Collect" },
  { title: "YOUR SPACE IS CLEARED.", eyebrow: "05 / ALL DONE", body: "We take the unwanted items away. One less thing on your list.", short: "Done" },
] as const;

export default function Hero3DPreview() {
  const [palette, setPalette] = useState<ThemeKey>("dusk");
  const [serviceMode, setServiceMode] = useState<"rental" | "junk">("rental");
  const [heroBackground, setHeroBackground] = useState<"svg" | "photo">("svg");
  const [zip, setZip] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [turn, setTurn] = useState(-0.38);
  const [heroMode, setHeroMode] = useState<HeroMode>("truck");
  const [playing, setPlaying] = useState(false);
  const playFrame = useRef<number | null>(null);
  const dragX = useRef<number | null>(null);
  const [available, setAvailable] = useState(false);
  const [storyReady, setStoryReady] = useState(false);
  const [storyActive, setStoryActive] = useState(false);
  const [heroActive, setHeroActive] = useState(true);
  const heroRef = useRef<HTMLElement>(null);
  const [storyProgress, setStoryProgress] = useState(0);
  const storyRef = useRef<HTMLElement>(null);
  const reduced = useSyncExternalStore(subscribeMotion, getMotionPreference, () => false);
  const theme = themes[palette];

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const tester = document.createElement("canvas");
        setAvailable(Boolean(tester.getContext("webgl2") || tester.getContext("webgl")));
      } catch {
        setAvailable(false);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const section = heroRef.current;
    if (!section) return;
    const observer = new IntersectionObserver((entries) => {
      setHeroActive(Boolean(entries[0]?.isIntersecting));
    }, { rootMargin: "100px 0px" });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = storyRef.current;
    if (!section) return;
    const observer = new IntersectionObserver((entries) => {
      setStoryActive(Boolean(entries[0]?.isIntersecting));
      if (entries[0]?.isIntersecting) setStoryReady(true);
    }, { rootMargin: "350px 0px" });
    observer.observe(section);

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const rect = section.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - window.innerHeight);
        const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
        setStoryProgress((old) => Math.abs(old - progress) < 0.002 ? old : progress);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const checkZip = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (zip.length !== 5) { setStatus("short"); return; }
    setStatus(Object.hasOwn(SERVICEABLE_ZIP_TOWNS, zip) ? "valid" : "invalid");
    // Lab only: no Google Ads conversion is fired from this ZIP checker.
  };

  const stopPlayback = () => {
    if (playFrame.current !== null) window.cancelAnimationFrame(playFrame.current);
    playFrame.current = null;
    setPlaying(false);
  };
  const seekStory = (progress: number, behavior: ScrollBehavior = "auto") => {
    const section = storyRef.current;
    if (!section) return;
    const start = window.scrollY + section.getBoundingClientRect().top;
    const distance = Math.max(1, section.offsetHeight - window.innerHeight);
    window.scrollTo({ top: start + distance * progress, behavior });
    setStoryProgress(progress);
  };
  const playDelivery = () => {
    stopPlayback();
    if (reduced) { seekStory(1); return; }
    const from = storyProgress >= 0.99 ? 0 : storyProgress;
    const startedAt = performance.now();
    const duration = Math.max(1, 13600 * (1 - from));
    setPlaying(true);
    const tick = (now: number) => {
      const fraction = Math.min(1, Math.max(0, (now - startedAt) / duration));
      seekStory(from + (1 - from) * fraction);
      if (fraction < 1) playFrame.current = window.requestAnimationFrame(tick);
      else {
        playFrame.current = null;
        setPlaying(false);
      }
    };
    playFrame.current = window.requestAnimationFrame(tick);
  };

  useEffect(() => {
    const stopOnInput = () => {
      if (playFrame.current !== null) {
        window.cancelAnimationFrame(playFrame.current);
        playFrame.current = null;
        setPlaying(false);
      }
    };
    window.addEventListener("wheel", stopOnInput, { passive: true });
    window.addEventListener("touchstart", stopOnInput, { passive: true });
    return () => {
      window.removeEventListener("wheel", stopOnInput);
      window.removeEventListener("touchstart", stopOnInput);
      if (playFrame.current !== null) window.cancelAnimationFrame(playFrame.current);
    };
  }, []);

  const steps = serviceMode === "rental" ? rentalSteps : junkSteps;
  const stageIndex = storyProgress < .18 ? 0 : storyProgress < .4 ? 1 : storyProgress < .71 ? 2 : storyProgress < .93 ? 3 : 4;
  const stage = steps[stageIndex];

  return (
    <main className="min-h-screen bg-[#080f1c]">
      <section
        ref={heroRef}
        className="relative isolate overflow-hidden text-white lg:min-h-svh"
        style={{
          backgroundColor: theme.background,
          backgroundImage: [
            heroBackground === "photo"
              ? "linear-gradient(90deg, rgba(5, 12, 22, .89) 0%, rgba(5, 12, 22, .70) 38%, rgba(5, 12, 22, .08) 80%, rgba(5, 12, 22, .24) 100%)"
              : "linear-gradient(90deg, " + theme.background + "f5 0%, " + theme.background + "de 35%, " + theme.background + "77 76%, " + theme.background + "95 100%)",
            "radial-gradient(ellipse 55% 55% at 83% 44%, " + theme.shine + (heroBackground === "photo" ? "10" : "51") + ", transparent 75%)",
            heroBackground === "photo" ? "url('/3d-hero-cinematic.webp')" : "url('/3d-cinematic-backdrop.svg')",
            "url('/3d-cinematic-backdrop.svg')",
          ].join(", "),
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-25" style={{
          backgroundImage: "linear-gradient(90deg, transparent 96%, #9eafbb18 96%)",
          backgroundSize: "104px 104px",
          maskImage: "linear-gradient(to bottom,transparent,black 68%, transparent)",
        }} />
        <div className="relative z-10 mx-auto max-w-7xl px-5 pb-12 pt-28 sm:px-8 lg:pb-20 lg:pt-36">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-orange-300/40 bg-orange-400/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-orange-200">
              3D CONCEPT · EXPERIMENTAL ONLY
            </span>
            <Link href="/" className="text-xs text-slate-300 underline underline-offset-4 hover:text-white">
              Back to regular homepage
            </Link>
            <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/65 p-1 shadow-lg backdrop-blur-sm" aria-label="Hero background preview">
              <button
                type="button"
                onClick={() => setHeroBackground("svg")}
                aria-pressed={heroBackground === "svg"}
                className={"rounded-full px-3 py-1.5 text-[11px] font-black uppercase tracking-wide transition-colors " +
                  (heroBackground === "svg" ? "bg-orange-500 text-white" : "text-slate-200 hover:bg-white/10")}
              >Dark SVG</button>
              <button
                type="button"
                onClick={() => setHeroBackground("photo")}
                aria-pressed={heroBackground === "photo"}
                className={"rounded-full px-3 py-1.5 text-[11px] font-black uppercase tracking-wide transition-colors " +
                  (heroBackground === "photo" ? "bg-orange-500 text-white" : "text-slate-200 hover:bg-white/10")}
              >Cinematic Photo</button>
            </div>
          </div>

          <div className="grid items-center gap-x-8 gap-y-2 lg:grid-cols-[0.95fr_1.05fr] lg:grid-rows-[auto_1fr]">
            {/* Text heading is always the first item on mobile. */}
            <div className="lg:col-start-1 lg:row-start-1">
              <p className="mb-3 flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-orange-300 sm:text-xs">
                <span className="h-0.5 w-7 bg-orange-400" /> LOCAL. RELIABLE. BUILT TO DELIVER.
              </p>
              <h1 className="max-w-xl text-[clamp(2.75rem,9.1vw,6.1rem)] font-black uppercase italic leading-[0.94] tracking-[-0.052em]">
                DUMPSTER <span className="block">RENTAL.</span>
                <span className="block text-[#ff873c]">WITHOUT</span>
                <span className="block text-[#ff873c]">THE HASSLE.</span>
              </h1>
            </div>

            {/* Dramatic truck arrival or close-up inspection of our branded dumpster. */}
            <div className="relative lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <div className="relative z-20 mx-auto flex w-fit flex-wrap items-center justify-center gap-1 rounded-full border border-white/20 bg-slate-950/65 p-1.5 shadow-xl backdrop-blur-md">
                <button type="button" onClick={() => setHeroMode("truck")} aria-pressed={heroMode === "truck"}
                  className={"rounded-full px-3 py-2 text-[10px] font-black uppercase tracking-wide sm:px-5 sm:text-xs " +
                    (heroMode === "truck" ? "bg-orange-500 text-white" : "text-slate-200 hover:bg-white/15")}>
                  <Truck size={15} className="mr-1 inline" /> Watch Arrival
                </button>
                <button type="button" onClick={() => setHeroMode("inspect")} aria-pressed={heroMode === "inspect"}
                  className={"rounded-full px-3 py-2 text-[10px] font-black uppercase tracking-wide sm:px-5 sm:text-xs " +
                    (heroMode === "inspect" ? "bg-orange-500 text-white" : "text-slate-200 hover:bg-white/15")}>
                  <RotateCw size={15} className="mr-1 inline" /> Inspect Dumpster
                </button>
              </div>
              <div
                role="img"
                aria-label="3D Dan's Cans truck and branded dumpster. Choose Inspect Dumpster to rotate the container."
                className={"relative mx-auto h-[280px] w-full max-w-[650px] select-none sm:h-[370px] lg:h-[565px] " + (heroMode === "inspect" ? "cursor-grab active:cursor-grabbing" : "cursor-default")}
                style={{ touchAction: "pan-y" }}
                onPointerDown={(event) => {
                  if (heroMode !== "inspect") return;
                  dragX.current = event.clientX;
                  if (event.pointerType === "mouse") event.currentTarget.setPointerCapture(event.pointerId);
                }}
                onPointerMove={(event) => {
                  if (heroMode !== "inspect" || dragX.current === null) return;
                  const delta = event.clientX - dragX.current;
                  if (Math.abs(delta) < 1) return;
                  setTurn((old) => old + delta * 0.008);
                  dragX.current = event.clientX;
                }}
                onPointerUp={() => { dragX.current = null; }}
                onPointerCancel={() => { dragX.current = null; }}
                onLostPointerCapture={() => { dragX.current = null; }}
              >
                <div className="pointer-events-none absolute left-1/2 top-1/2 h-[58%] w-[68%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-500/20 blur-[62px]" />
                {available ? (
                  <DumpsterScene rotation={turn} reducedMotion={reduced} accent={theme.model} active={heroActive} mode={heroMode} />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Image src="/hero-can.png" alt="" width={500} height={400} className="max-h-full w-auto object-contain" />
                  </div>
                )}
              </div>
              <div className="mx-auto -mt-1 flex max-w-sm items-center justify-center gap-3 text-[10px] font-bold uppercase tracking-wide text-slate-300 lg:-mt-9">
                <button disabled={heroMode !== "inspect"} onClick={() => setTurn((old) => old - Math.PI / 6)} aria-label="Rotate dumpster left" className="rounded-full border border-white/20 bg-white/10 p-2 hover:bg-white/20">
                  <ChevronLeft size={16} />
                </button>
                <RotateCw size={14} /> {heroMode === "inspect" ? "DRAG TO ROTATE · REAL 3D" : "TRUCK ARRIVAL · CINEMATIC 3D"}
                <button disabled={heroMode !== "inspect"} onClick={() => setTurn((old) => old + Math.PI / 6)} aria-label="Rotate dumpster right" className="rounded-full border border-white/20 bg-white/10 p-2 hover:bg-white/20">
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div className="max-w-xl lg:col-start-1 lg:row-start-2 lg:self-start">
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-lg lg:mt-3">
                From home cleanouts to construction jobs — straightforward prices and driveway-safe delivery.
              </p>
              <p className="mt-3 text-sm font-bold text-orange-200">
                Proudly Serving Shelton, CT &amp; Surrounding Communities
              </p>
              <form onSubmit={checkZip} className="mt-6 flex w-full max-w-lg flex-col gap-2 rounded-2xl border border-white/10 bg-white p-2 shadow-2xl sm:flex-row">
                <input
                  aria-label="ZIP code"
                  autoComplete="postal-code"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={5}
                  value={zip}
                  onChange={(event) => {
                    setZip(event.target.value.replace(/\D/g, "").slice(0, 5));
                    setStatus("idle");
                  }}
                  placeholder="Enter ZIP Code"
                  className="min-w-0 flex-1 rounded-xl px-4 py-3.5 font-semibold text-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                />
                <button type="submit" className="rounded-xl bg-[#e85e17] px-7 py-3.5 text-sm font-black uppercase text-white transition-colors hover:bg-[#c94e10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  Check Prices <ArrowRight className="ml-1 inline" size={15} />
                </button>
              </form>
              <div aria-live="polite" className="mt-2 min-h-5 text-sm font-semibold">
                {status === "valid" && <p className="text-emerald-300">We serve {SERVICEABLE_ZIP_TOWNS[zip]}, CT ({zip}). Preview only—no lead submitted.</p>}
                {status === "invalid" && <p className="text-rose-300">Sorry, {zip} is outside our current service area.</p>}
                {status === "short" && <p className="text-amber-300">Please enter a 5-digit ZIP code.</p>}
              </div>
              <Link
                href="/junk-removal/"
                className="mt-2 inline-flex items-center gap-2 rounded-full border border-orange-300/40 bg-orange-400/10 px-4 py-2 text-xs font-black uppercase tracking-wide text-orange-200 hover:bg-orange-400/20"
              >
                <HandHelping size={16} /> Now also offering Junk Removal <ArrowRight size={14} />
              </Link>
              <div className="mt-6 flex flex-wrap gap-4 text-[11px] font-bold uppercase tracking-wide text-slate-300">
                <span className="inline-flex items-center gap-2"><ShieldCheck size={17} className="text-orange-400" /> Driveway safe</span>
                <span className="inline-flex items-center gap-2"><Truck size={17} className="text-orange-400" /> Fast delivery</span>
                <span className="inline-flex items-center gap-2"><Zap size={17} className="text-orange-400" /> Clear pricing</span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-5 border-t border-white/10 pt-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <span className="mr-2 font-bold uppercase tracking-widest">Scene lighting</span>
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
            <a href="#delivery-story" className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-orange-200 hover:text-white">
              See the delivery animation <ArrowDown size={17} />
            </a>
          </div>
        </div>
      </section>

      {/* Single additional 3D canvas mounts only when the visitor approaches this section. */}
      <section
        id="delivery-story"
        ref={storyRef}
        className="relative h-[375svh] bg-[#0b1726] text-white sm:h-[395svh]"
      >
        <div
          className="sticky top-0 flex h-svh flex-col overflow-hidden"
          style={{
            backgroundImage: "linear-gradient(180deg, #091522bb 0%, #07121bcc 100%), url('/3d-cinematic-backdrop.svg')",
            backgroundPosition: "center",
            backgroundSize: "cover",
          }}
        >
          <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pt-[4.75rem] sm:px-8 sm:pt-24 lg:pt-28">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-black uppercase tracking-[0.22em] text-orange-300">FROM OUR DRIVEWAY TO YOURS · INTERACTIVE STORY</span>
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold text-slate-200">
                {reduced ? "Reduced-motion preview" : "Scroll, play, or select a stage"}
              </span>
            </div>
            <h2 className="mt-2 max-w-5xl text-[clamp(1.45rem,5.6vw,2.5rem)] font-black uppercase italic tracking-tight sm:mt-4 sm:text-5xl lg:text-6xl">
              A REAL HOME. <span className="text-orange-400">A REAL CLEANUP.</span>
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-5 sm:flex sm:flex-wrap" role="group" aria-label="Select a service experience">
              <button
                type="button"
                onClick={() => { stopPlayback(); setServiceMode("rental"); }}
                aria-pressed={serviceMode === "rental"}
                className={"rounded-xl border px-2 py-2 text-[10px] font-black uppercase tracking-wide transition-colors sm:px-4 sm:py-2.5 sm:text-xs " +
                  (serviceMode === "rental" ? "border-orange-400 bg-orange-500 text-white" : "border-white/20 bg-slate-950/55 text-slate-200 hover:bg-white/10")}
              ><span className="sm:hidden">Dumpster rental</span><span className="hidden sm:inline">Dumpster rental · You load</span></button>
              <button
                type="button"
                onClick={() => { stopPlayback(); setServiceMode("junk"); }}
                aria-pressed={serviceMode === "junk"}
                className={"rounded-xl border px-2 py-2 text-[10px] font-black uppercase tracking-wide transition-colors sm:px-4 sm:py-2.5 sm:text-xs " +
                  (serviceMode === "junk" ? "border-orange-400 bg-orange-500 text-white" : "border-white/20 bg-slate-950/55 text-slate-200 hover:bg-white/10")}
              ><span className="sm:hidden">Junk removal</span><span className="hidden sm:inline">Junk removal · We load</span></button>
            </div>
            <p className="mt-1 max-w-2xl text-[10px] leading-relaxed text-slate-300 sm:mt-2 sm:text-[11px]">
              Concept illustration: the same container is used to demonstrate both service journeys; actual equipment and scheduling may differ.
            </p>
          </div>

          <div className="relative mx-auto min-h-0 w-full max-w-[1400px] flex-1">
            {available && storyReady ? (
              <DeliverySequence progress={storyProgress} accent={theme.model} reducedMotion={reduced} active={storyActive} service={serviceMode} />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Image src="/hero-can.png" width={520} height={440} alt="Dan's Cans dumpster" className="max-h-[80%] w-auto object-contain" />
              </div>
            )}
          </div>

          <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-3 sm:px-8 sm:pb-9 lg:pb-14">
            <p className="text-[11px] font-black uppercase tracking-[0.22em] text-orange-300" aria-live="polite">{stage.eyebrow}</p>
            <h3 className="mt-0.5 text-xl font-black uppercase italic sm:mt-1 sm:text-4xl">{stage.title}</h3>
            <p className="mt-1 max-w-lg text-xs leading-snug text-slate-300 sm:mt-2 sm:text-base">{stage.body}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2 sm:mt-5">
              <button type="button" onClick={playing ? stopPlayback : playDelivery}
                className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-xs font-black uppercase text-white hover:bg-orange-600">
                {playing ? <Pause size={16} /> : <Play size={16} />}
                {reduced ? "Skip Animation" : playing ? "Pause" : storyProgress >= 0.99 ? "Play Again" : "Play Demo"}
              </button>
              <button type="button" onClick={() => { stopPlayback(); seekStory(0); }}
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-2.5 text-xs font-bold text-white hover:bg-white/20">
                <RotateCcw size={16} /> Restart
              </button>
              <span className="ml-auto text-xs font-bold tabular-nums text-slate-300">{Math.round(storyProgress * 100)}%</span>
            </div>
            <label htmlFor="delivery-scrubber" className="mt-2 block text-[11px] font-bold text-slate-300 sm:mt-3 sm:text-xs">Scrub the delivery timeline</label>
            <input
              id="delivery-scrubber" type="range" min={0} max={100} step={1}
              value={Math.round(storyProgress * 100)}
              onChange={(event) => { stopPlayback(); seekStory(Number(event.target.value) / 100); }}
              className="mt-1.5 w-full cursor-pointer accent-orange-500 sm:mt-2"
            />
            <div className="mt-1.5 grid grid-cols-5 gap-1 sm:mt-2 sm:gap-2">
              {steps.map((item, index) => (
                <button key={item.eyebrow} type="button" aria-pressed={stageIndex === index}
                  onClick={() => { stopPlayback(); seekStory([.09, .29, .56, .83, .97][index], "smooth"); }}
                  className={"rounded-lg border px-1 py-1.5 text-[9px] font-black uppercase tracking-wide sm:px-1.5 sm:py-2 sm:text-xs " +
                    (stageIndex === index ? "border-orange-400 bg-orange-400/15 text-orange-200" : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10")}>
                  <span className="hidden sm:inline">{item.eyebrow.replace(" / ", " · ")}</span><span className="sm:hidden">{item.short}</span>
                </button>
              ))}
            </div>
            <div
              role="progressbar"
              aria-label="Delivery animation progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(storyProgress * 100)}
              className="mt-5 hidden h-1.5 w-full overflow-hidden rounded-full bg-white/20 sm:block"
            >
              <div className="h-full rounded-full bg-orange-400" style={{ width: (storyProgress * 100) + "%" }} />
            </div>
            <div className="mt-3 hidden justify-between text-[9px] font-black uppercase tracking-wide text-slate-300 sm:flex sm:text-[10px]">
              <span>Driveway</span><span>Drop-off</span><span>Loading</span><span>Pickup</span><span>All clear</span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 bg-[#08111e] px-5 py-14 text-white sm:px-8">
        <div className="mx-auto max-w-5xl">
          <span className="text-xs font-black uppercase tracking-[0.2em] text-orange-300">3D LAB · VERSION 4</span>
          <h2 className="mt-3 text-3xl font-black uppercase italic sm:text-4xl">More than a moving background.</h2>
          <p className="mt-4 max-w-3xl text-slate-300">
            This version takes the story to a residential driveway: a truck arrives at a house, lowers the container, two people load junk, and the truck returns to collect the filled dumpster. Switch between rental and junk-removal storytelling, or scrub through five stages.
            These are custom procedural models—not photographs or a final photorealistic truck asset.
            We will review them before deciding what belongs on the real homepage.
          </p>
          <Link href="/" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-orange-300 underline underline-offset-4">
            Return to current website <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}
