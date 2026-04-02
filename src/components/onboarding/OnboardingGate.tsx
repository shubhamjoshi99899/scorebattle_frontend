"use client";

import { useMemo, useState } from "react";

import { useMounted } from "@/hooks/useMounted";

const ONBOARDING_STORAGE_KEY = "ipl-live:onboarding-complete";

type Slide = {
  id: string;
  eyebrow: string;
  title: string;
  accentWord?: string;
  description: string;
  cta: string;
  mode: "pulse" | "prediction" | "engine";
};

const slides: Slide[] = [
  {
    id: "pulse",
    eyebrow: "Live Match Pulse",
    title: "Stay ahead with live data that feels instant.",
    description:
      "Track live scores, win probability, and momentum swings with a cleaner match-day view.",
    cta: "Next",
    mode: "pulse",
  },
  {
    id: "play",
    eyebrow: "Predict & Play",
    title: "Create private rooms and challenge friends in real time.",
    accentWord: "Play",
    description:
      "Lock predictions, follow room leaderboards, and keep every over competitive.",
    cta: "Next",
    mode: "prediction",
  },
  {
    id: "engine",
    eyebrow: "The Pulse",
    title: "The Ultimate Cricket Experience",
    accentWord: "Experience",
    description:
      "Experience the IPL with live match data, prediction rooms, and editorial news in one fast app.",
    cta: "Get Started",
    mode: "engine",
  },
];

function PulsePreview() {
  return (
    <div className="relative overflow-hidden rounded-[34px] border border-white/8 bg-[linear-gradient(180deg,rgba(37,40,46,0.98),rgba(23,23,23,0.96))] p-5 shadow-[0_28px_72px_rgba(0,0,0,0.45)]">
      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.2em]">
        <span className="rounded-full bg-[#4a2226] px-3 py-2 text-[#ff9186]">Live</span>
        <span className="text-white/45">Wankhede Stadium, Mumbai</span>
      </div>
      <div className="mt-7 grid grid-cols-[56px_1fr_56px] items-center gap-3">
        <div className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-[#10192b] text-lg font-black text-white">
          MI
        </div>
        <div className="text-center">
          <p className="text-[3.2rem] font-black tracking-[-0.08em] text-white">184/4</p>
          <p className="-mt-1 text-[12px] font-medium uppercase tracking-[0.18em] text-white/55">
            18.2 overs
          </p>
        </div>
        <div className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-[#241d0d] text-lg font-black text-[#d0b455]">
          RCB
        </div>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-4">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#72a5ff]">MI Win</p>
          <p className="mt-1 text-[2rem] font-black tracking-[-0.05em] text-white">62%</p>
        </div>
        <div className="text-right">
          <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#ff9186]">RCB Win</p>
          <p className="mt-1 text-[2rem] font-black tracking-[-0.05em] text-white">38%</p>
        </div>
      </div>
      <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/8">
        <div className="grid h-full grid-cols-[62fr_38fr]">
          <div className="bg-[#6e9dff]" />
          <div className="bg-[#ff8f86]" />
        </div>
      </div>
      <div className="absolute right-[-10px] top-[7.8rem] rounded-[24px] border border-white/8 bg-[#2f2b2b]/95 px-4 py-5 shadow-[0_18px_36px_rgba(0,0,0,0.28)]">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-white">Momentum</p>
        <div className="mt-4 flex h-12 items-end gap-1">
          {[14, 24, 38, 52, 33, 18].map((height, index) => (
            <span
              key={index}
              className="w-2 rounded-full bg-[#6e9dff]"
              style={{ height }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function PredictionPreview() {
  return (
    <div className="relative overflow-hidden rounded-[34px] border border-white/8 bg-[linear-gradient(180deg,rgba(22,22,22,0.98),rgba(17,17,17,0.96))] p-5 shadow-[0_28px_72px_rgba(0,0,0,0.45)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/55">
            Live Prediction
          </p>
          <p className="mt-2 text-[2.1rem] font-black italic leading-none tracking-[-0.06em] text-white">
            IND vs AUS
          </p>
        </div>
        <span className="rounded-full bg-[#402c2a] px-4 py-2.5 text-[12px] font-bold uppercase tracking-[0.08em] text-[#ff958a]">
          Final Over
        </span>
      </div>

      <div className="mt-10 text-center">
        <p className="text-[12px] uppercase tracking-[0.22em] text-white/45">Predicted Target</p>
        <p className="mt-2 text-[4rem] font-black tracking-[-0.08em] text-white">
          184<span className="text-[2.35rem] text-white/75">/4</span>
        </p>
      </div>

      <div className="mt-9 px-8">
        <div className="relative h-3 rounded-full bg-white/8">
          <div className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-[6px] border-white bg-[#ff7d6d] shadow-[0_0_30px_rgba(255,125,109,0.6)]" />
        </div>
        <div className="mt-4 flex justify-between text-[12px] font-semibold text-white/55">
          <span>MIN 150</span>
          <span>MAX 220</span>
        </div>
      </div>

      <button
        type="button"
        className="mt-10 w-full rounded-[22px] bg-[#ff7568] px-5 py-5 text-lg font-black uppercase tracking-[0.08em] text-[#140808]"
      >
        Confirm Prediction
      </button>
    </div>
  );
}

function EnginePreview() {
  return (
    <div className="relative overflow-hidden rounded-[34px] border border-white/8 bg-[radial-gradient(circle_at_top,rgba(130,160,255,0.22),transparent_34%),linear-gradient(180deg,rgba(75,99,140,0.28),rgba(19,24,30,0.96)_54%,rgba(11,15,20,0.98)_100%)] p-6 text-center shadow-[0_28px_72px_rgba(0,0,0,0.45)]">
      <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#252525] shadow-[0_18px_40px_rgba(0,0,0,0.35)] ring-1 ring-white/10">
        <div className="flex items-center gap-1">
          <span className="h-6 w-2 rounded-full bg-[#ff8f86]" />
          <span className="h-9 w-2 rounded-full bg-[#ff8f86]" />
          <span className="h-12 w-2 rounded-full bg-[#ff8f86]" />
        </div>
      </div>
      <p className="mt-5 text-[12px] font-bold uppercase tracking-[0.26em] text-[#ff988d]">
        Live Data Engine
      </p>
      <p className="mt-3 text-[2.4rem] font-black italic tracking-[-0.06em] text-white">
        THE PULSE
      </p>
      <div className="mt-10 grid grid-cols-3 items-start gap-4 text-center">
        <div>
          <p className="text-lg">⚡</p>
          <p className="mt-3 text-[12px] font-bold uppercase tracking-[0.18em] text-white/65">
            Real-Time
          </p>
        </div>
        <div>
          <p className="text-lg">👥</p>
          <p className="mt-3 text-[12px] font-bold uppercase tracking-[0.18em] text-white/65">
            Prediction
          </p>
        </div>
        <div>
          <p className="text-lg">⌁</p>
          <p className="mt-3 text-[12px] font-bold uppercase tracking-[0.18em] text-white/65">
            Insights
          </p>
        </div>
      </div>
    </div>
  );
}

function SlidePreview({ mode }: Pick<Slide, "mode">) {
  if (mode === "prediction") return <PredictionPreview />;
  if (mode === "engine") return <EnginePreview />;
  return <PulsePreview />;
}

export function OnboardingGate() {
  const mounted = useMounted();
  const [activeIndex, setActiveIndex] = useState(() => {
    if (typeof window === "undefined") {
      return 0;
    }

    const storedStep = Number(window.localStorage.getItem("ipl-live:onboarding-step"));
    return Number.isFinite(storedStep) ? Math.min(Math.max(storedStep, 0), slides.length - 1) : 0;
  });
  const [dismissed, setDismissed] = useState(false);
  const isComplete =
    mounted && window.localStorage.getItem(ONBOARDING_STORAGE_KEY) === "true";

  const activeSlide = useMemo(() => slides[activeIndex] ?? slides[0], [activeIndex]);

  if (!mounted || dismissed || isComplete) {
    return null;
  }

  const completeOnboarding = () => {
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, "true");
    window.localStorage.setItem("ipl-live:onboarding-step", String(activeIndex));
    setDismissed(true);
  };

  const goNext = () => {
    if (activeIndex === slides.length - 1) {
      completeOnboarding();
      return;
    }

    const nextIndex = activeIndex + 1;
    window.localStorage.setItem("ipl-live:onboarding-step", String(nextIndex));
    setActiveIndex(nextIndex);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[radial-gradient(circle_at_top,rgba(255,125,109,0.08),transparent_20%),linear-gradient(180deg,#0f0f10_0%,#090909_100%)]">
      <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-6 pb-8 pt-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.04] text-[#ff8f86]">
              <span className="text-xl">⌁</span>
            </div>
            <p className="text-[1.3rem] font-black uppercase tracking-[-0.05em] text-white sm:text-[1.5rem]">
              Editorial Pulse
            </p>
          </div>
          <button
            type="button"
            onClick={completeOnboarding}
            className="text-base font-semibold text-white/75 transition duration-200 hover:text-white"
          >
            Skip
          </button>
        </div>

        <div className="mt-10 flex-1 space-y-8">
          <SlidePreview mode={activeSlide.mode} />

          <section className="px-2 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/45">
              {activeSlide.eyebrow}
            </p>
            <h1 className="mt-4 text-[2.65rem] font-black uppercase leading-[0.92] tracking-[-0.08em] text-white sm:text-[3rem]">
              {activeSlide.accentWord ? (
                <>
                  {activeSlide.title.replace(activeSlide.accentWord, "").trim()}{" "}
                  <span className="text-[#ff7d6d]">{activeSlide.accentWord}</span>
                </>
              ) : (
                activeSlide.title
              )}
            </h1>
            <p className="mx-auto mt-4 max-w-[20rem] text-[1.05rem] leading-8 text-white/55">
              {activeSlide.description}
            </p>
          </section>
        </div>

        <div className="mt-8 rounded-[32px] bg-white/[0.03] p-5 shadow-[0_20px_40px_rgba(0,0,0,0.22)] ring-1 ring-white/6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {slides.map((slide, index) => (
                <span
                  key={slide.id}
                  className={`h-3 rounded-full transition-all duration-300 ${
                    index === activeIndex ? "w-10 bg-[#ff7d6d] shadow-[0_0_18px_rgba(255,125,109,0.55)]" : "w-3 bg-white/14"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={goNext}
              className={`rounded-full px-7 py-3.5 text-lg font-black tracking-[0.02em] transition duration-200 ${
                activeIndex === slides.length - 1
                  ? "bg-[#ff7568] text-[#140808] shadow-[0_14px_34px_rgba(255,117,104,0.28)]"
                  : "bg-white text-black"
              }`}
            >
              {activeSlide.cta} →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
