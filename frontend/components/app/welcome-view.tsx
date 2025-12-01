import React, { useState } from "react";
import { Button } from "@/components/livekit/button";

function AudioBars() {
  return (
    <div className="flex items-end gap-[3px] h-4">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className={`w-[3px] rounded-full bg-cyan-300/90 bar-${i}`}
        />
      ))}

      {/* Scoped animation for the bars */}
      <style jsx>{`
        @keyframes barPulse {
          0%,
          100% {
            transform: scaleY(0.5);
            opacity: 0.7;
          }
          50% {
            transform: scaleY(1.3);
            opacity: 1;
          }
        }
        .bar-0 {
          animation: barPulse 1.4s ease-in-out infinite;
          transform-origin: bottom;
        }
        .bar-1 {
          animation: barPulse 1.6s ease-in-out infinite;
          transform-origin: bottom;
        }
        .bar-2 {
          animation: barPulse 1.8s ease-in-out infinite;
          transform-origin: bottom;
        }
        .bar-3 {
          animation: barPulse 2s ease-in-out infinite;
          transform-origin: bottom;
        }
      `}</style>
    </div>
  );
}

function WelcomeImage() {
  return (
    <div className="relative mb-6">
      {/* soft glow behind */}
      <div className="absolute inset-0 rounded-3xl bg-cyan-500/25 blur-3xl opacity-70" />
      <svg
        width="72"
        height="72"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative h-16 w-16 text-cyan-300 drop-shadow-[0_0_25px_rgba(34,211,238,0.7)] animate-pulse-slow"
      >
        <path
          d="M15 24V40C15 40.7957 14.6839 41.5587 14.1213 42.1213C13.5587 42.6839 12.7956 43 12 43C11.2044 43 10.4413 42.6839 9.87868 42.1213C9.31607 41.5587 9 40.7957 9 40V24C9 23.2044 9.31607 22.4413 9.87868 21.8787C10.4413 21.3161 11.2044 21 12 21C12.7956 21 13.5587 21.3161 14.1213 21.8787C14.6839 22.4413 15 23.2044 15 24ZM22 5C21.2044 5 20.4413 5.31607 19.8787 5.87868C19.3161 6.44129 19 7.20435 19 8V56C19 56.7957 19.3161 57.5587 19.8787 58.1213C20.4413 58.6839 21.2044 59 22 59C22.7956 59 23.5587 58.6839 24.1213 58.1213C24.6839 57.5587 25 56.7957 25 56V8C25 7.20435 24.6839 6.44129 24.1213 5.87868C23.5587 5.31607 22.7956 5 22 5ZM32 13C31.2044 13 30.4413 13.3161 29.8787 13.8787C29.3161 14.4413 29 15.2044 29 16V48C29 48.7957 29.3161 49.5587 29.8787 50.1213C30.4413 50.6839 31.2044 51 32 51C32.7956 51 33.5587 50.6839 34.1213 50.1213C34.6839 49.5587 35 48.7957 35 48V16C35 15.2044 34.6839 14.4413 34.1213 13.8787C33.5587 13.3161 32.7956 13 32 13ZM42 21C41.2043 21 40.4413 21.3161 39.8787 21.8787C39.3161 22.4413 39 23.2044 39 24V40C39 40.7957 39.3161 41.5587 39.8787 42.1213C40.4413 42.6839 41.2043 43 42 43C42.7957 43 43.5587 42.6839 44.1213 42.1213C44.6839 41.5587 45 40.7957 45 40V24C45 23.2044 44.6839 22.4413 44.1213 21.8787C43.5587 21.3161 42.7957 21 42 21ZM52 17C51.2043 17 50.4413 17.3161 49.8787 17.8787C49.3161 18.4413 49 19.2044 49 20V44C49 44.7957 49.3161 45.5587 49.8787 46.1213C50.4413 46.6839 51.2043 47 52 47C52.7957 47 53.5587 46.6839 54.1213 46.1213C54.6839 45.5587 55 44.7957 55 44V20C55 19.2044 54.6839 18.4413 54.1213 17.8787C53.5587 17.3161 52.7957 17 52 17Z"
          fill="currentColor"
        />
      </svg>

      <style jsx>{`
        @keyframes slowPulse {
          0% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.04);
            opacity: 0.9;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-pulse-slow {
          animation: slowPulse 2.2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

function SolarSystem3D() {
  return (
    <div className="relative h-64 w-64 md:h-80 md:w-80 lg:h-96 lg:w-96 perspective">
      <div className="relative h-full w-full solar-system-3d">
        {/* base glow */}
        <div className="absolute inset-6 rounded-full bg-cyan-500/10 blur-3xl" />

        {/* Sun – 3D style */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="sun h-10 w-10 md:h-12 md:w-12">
            <div className="sun-core" />
            <div className="sun-highlight" />
            <div className="sun-halo" />
          </div>
        </div>

        {/* 9 Orbits & Planets */}
        {Array.from({ length: 9 }).map((_, index) => {
          const orbitIndex = index + 1;
          return (
            <div key={orbitIndex} className={`orbit orbit-${orbitIndex}`}>
              <span className={`planet planet-${orbitIndex}`} />
            </div>
          );
        })}
      </div>

      <style jsx>{`
        .perspective {
          perspective: 900px;
        }

        .solar-system-3d {
          position: relative;
          height: 100%;
          width: 100%;
          transform-style: preserve-3d;
          transform: rotateX(62deg) rotateZ(-25deg);
        }

        /* --- SUN --- */
        .sun {
          position: relative;
          border-radius: 9999px;
          display: flex;
          align-items: center;
          justify-content: center;
          transform: rotateX(12deg) rotateY(-8deg);
        }

        .sun-core {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 9999px;
          background: radial-gradient(
            circle at 30% 25%,
            #fff7c2 0%,
            #fedf6b 30%,
            #f59e0b 60%,
            #7c2d12 100%
          );
          box-shadow:
            0 0 30px rgba(252, 211, 77, 0.85),
            0 0 60px rgba(251, 191, 36, 0.65),
            0 0 90px rgba(251, 146, 60, 0.45);
          overflow: hidden;
        }

        .sun-core::before {
          content: "";
          position: absolute;
          inset: -40%;
          background:
            radial-gradient(
              circle at 20% 0%,
              rgba(255, 255, 255, 0.4) 0%,
              transparent 45%
            ),
            radial-gradient(
              circle at 80% 100%,
              rgba(248, 250, 252, 0.18) 0%,
              transparent 55%
            );
          mix-blend-mode: screen;
          opacity: 0.9;
          animation: sunShimmer 8s linear infinite;
        }

        .sun-highlight {
          position: absolute;
          top: 18%;
          left: 20%;
          width: 45%;
          height: 45%;
          border-radius: 9999px;
          background: radial-gradient(
            circle,
            rgba(255, 255, 255, 0.9) 0%,
            rgba(254, 240, 138, 0.3) 45%,
            transparent 70%
          );
          opacity: 0.95;
          filter: blur(1px);
        }

        .sun-halo {
          position: absolute;
          inset: -30%;
          border-radius: 9999px;
          background: radial-gradient(
            circle,
            rgba(252, 211, 77, 0.4) 0%,
            rgba(251, 146, 60, 0.25) 35%,
            transparent 70%
          );
          filter: blur(10px);
          opacity: 0.9;
          animation: sunPulse 4.5s ease-in-out infinite;
        }

        @keyframes sunShimmer {
          0% {
            transform: translate3d(-5%, -3%, 0) rotate(0deg);
          }
          50% {
            transform: translate3d(5%, 3%, 0) rotate(5deg);
          }
          100% {
            transform: translate3d(-5%, -3%, 0) rotate(0deg);
          }
        }

        @keyframes sunPulse {
          0%,
          100% {
            transform: scale(1);
            opacity: 0.9;
          }
          50% {
            transform: scale(1.08);
            opacity: 0.7;
          }
        }

        /* Orbits */
        .orbit {
          position: absolute;
          inset: 16%;
          border-radius: 9999px;
          border: 1px solid rgba(148, 163, 184, 0.35);
          transform-origin: center;
          animation: orbitSpin 20s linear infinite;
        }

        .orbit-2 {
          inset: 12%;
          animation-duration: 24s;
        }
        .orbit-3 {
          inset: 8%;
          animation-duration: 28s;
        }
        .orbit-4 {
          inset: 4%;
          animation-duration: 32s;
        }
        .orbit-5 {
          inset: 0%;
          animation-duration: 36s;
        }
        .orbit-6 {
          inset: -4%;
          animation-duration: 40s;
        }
        .orbit-7 {
          inset: -8%;
          animation-duration: 44s;
        }
        .orbit-8 {
          inset: -12%;
          animation-duration: 48s;
        }
        .orbit-9 {
          inset: -16%;
          animation-duration: 52s;
        }

        /* Planets */
        .planet {
          position: absolute;
          top: -4px;
          left: 50%;
          transform: translateX(-50%);
          border-radius: 9999px;
          box-shadow: 0 0 20px rgba(34, 211, 238, 0.6);
        }

        .planet-1 {
          width: 7px;
          height: 7px;
          background: radial-gradient(
            circle,
            #a5f3fc 0%,
            #06b6d4 60%,
            #0f172a 100%
          );
        }

        .planet-2 {
          width: 9px;
          height: 9px;
          background: radial-gradient(
            circle,
            #fef9c3 0%,
            #facc15 60%,
            #7c2d12 100%
          );
        }

        .planet-3 {
          width: 10px;
          height: 10px;
          background: radial-gradient(
            circle,
            #bbf7d0 0%,
            #22c55e 65%,
            #052e16 100%
          );
        }

        .planet-4 {
          width: 8px;
          height: 8px;
          background: radial-gradient(
            circle,
            #fecaca 0%,
            #f87171 55%,
            #7f1d1d 100%
          );
        }

        .planet-5 {
          width: 14px;
          height: 14px;
          background: radial-gradient(
            circle,
            #fde68a 0%,
            #f59e0b 55%,
            #92400e 100%
          );
        }

        .planet-6 {
          width: 13px;
          height: 13px;
          background: radial-gradient(
            circle,
            #fce7f3 0%,
            #f472b6 55%,
            #831843 100%
          );
        }

        .planet-7 {
          width: 11px;
          height: 11px;
          background: radial-gradient(
            circle,
            #ccfbf1 0%,
            #14b8a6 60%,
            #115e59 100%
          );
        }

        .planet-8 {
          width: 12px;
          height: 12px;
          background: radial-gradient(
            circle,
            #bfdbfe 0%,
            #3b82f6 60%,
            #1e3a8a 100%
          );
        }

        .planet-9 {
          width: 6px;
          height: 6px;
          background: radial-gradient(
            circle,
            #e0f2fe 0%,
            #7dd3fc 60%,
            #082f49 100%
          );
        }

        @keyframes orbitSpin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}

export const WelcomeView = React.forwardRef<HTMLDivElement, any>(
  ({ startButtonText, onStartCall }, ref) => {
    const [name, setName] = useState("");
    const [started, setStarted] = useState(false);

    async function handleStart() {
      const trimmed = name.trim();
      if (!trimmed) return;
      setStarted(true);
      onStartCall?.(trimmed);
    }

    return (
      <div
        ref={ref}
        className="
          relative min-h-screen w-full
          flex flex-col items-center justify-center
          text-white overflow-hidden
        "
      >
        {/* Background: gradient + glow blobs + soft grid */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950" />
          <div className="absolute -top-32 -left-24 h-72 w-72 rounded-full bg-cyan-500/18 blur-3xl" />
          <div className="absolute bottom-[-6rem] right-[-3rem] h-80 w-80 rounded-full bg-purple-500/18 blur-3xl" />
          <div className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(circle_at_top,_#1e293b_0,_transparent_55%),radial-gradient(circle_at_bottom,_#0f172a_0,_transparent_55%)]" />
          <div className="absolute inset-0 opacity-[0.05] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:80px_80px]" />
        </div>

        {!started ? (
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-center w-full gap-10 md:gap-16 px-4 md:px-10 lg:px-20">
            {/* Solar system on the left (hidden on very small screens) */}
            <div className="hidden md:flex flex-1 items-center justify-center">
              <SolarSystem3D />
            </div>

            {/* Welcome card on the right / centered on mobile */}
            <section
              className="
                relative flex flex-col items-center text-center p-8
                w-full max-w-sm mx-auto
                rounded-3xl border border-white/15
                bg-white/8 backdrop-blur-2xl
                shadow-[0_24px_72px_rgba(0,0,0,0.8)]
                transition-transform duration-200
                hover:translate-y-[-2px] hover:shadow-[0_28px_80px_rgba(0,0,0,0.9)]
              "
            >
              {/* top accent line */}
              <div className="absolute inset-x-10 -top-px h-[2px] bg-gradient-to-r from-cyan-300/0 via-cyan-300/80 to-emerald-300/0" />

              {/* corner badge */}
              <div className="absolute top-4 left-5 text-[10px] font-mono uppercase tracking-[0.22em] text-white/50">
                Day 10 · Final Build
              </div>

              <WelcomeImage />

              {/* title row */}
              <div className="flex flex-col items-center gap-2 mb-3 z-10 relative">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center rounded-full bg-black/50 px-3 py-1 text-[11px] font-mono uppercase tracking-[0.18em] text-cyan-200/90 border border-white/10">
                    Improv Battle · Jarvis
                  </span>
                  <AudioBars />
                </div>
                <p className="text-[11px] text-white/45 font-mono tracking-[0.18em]">
                  Voice-first · Sci-fi · Ethics
                </p>
              </div>

              <h2 className="text-2xl font-semibold tracking-tight mb-2 z-10 relative">
                Step into the Scene
              </h2>

              <p className="text-sm text-white/75 max-w-xs z-10 relative">
                Choose a stage name and Jarvis will launch you into live sci-fi improv rounds,
                with quick feedback on your performance and decisions.
              </p>

              <div className="mt-8 w-full z-10 relative">
                <label className="block text-[11px] font-semibold uppercase tracking-[0.22em] mb-2 text-left text-white/60 ml-1">
                  Stage Name
                </label>

                <div className="flex w-full items-stretch gap-2">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleStart();
                      }
                    }}
                    placeholder="Type your name..."
                    className="
                      flex-1 rounded-xl px-4 py-3
                      bg-black/45 text-white text-sm font-medium
                      placeholder:text-white/35
                      border border-white/15
                      focus:outline-none focus:ring-2 focus:ring-cyan-400/70
                      transition-all duration-150
                    "
                  />

                  <Button
                    variant="primary"
                    size="default"
                    onClick={handleStart}
                    className="
                      px-5 rounded-xl font-semibold text-sm
                      bg-gradient-to-r from-cyan-400 to-emerald-400
                      text-slate-900 border-none
                      hover:from-cyan-300 hover:to-emerald-300
                      shadow-md hover:shadow-xl
                      transition-transform duration-150
                      hover:scale-[1.03]
                      flex items-center justify-center
                      disabled:opacity-50
                    "
                    disabled={!name.trim()}
                  >
                    {startButtonText || "Start"}
                  </Button>
                </div>
              </div>

              {/* small feature row */}
              <div className="mt-5 flex flex-wrap items-center justify-between w-full text-[11px] text-white/45 font-mono tracking-[0.16em] gap-2 z-10 relative">
                <span>Press Enter or Tap Start</span>
                <span>3–5 Rounds · Live Host</span>
              </div>
            </section>
          </div>
        ) : (
          <div className="relative z-10 flex flex-col items-center text-center px-4 md:px-0 md:pr-12">
            <div className="mb-4 flex gap-1">
              <AudioBars />
            </div>
            <p className="text-sm text-white/70 mb-1">Connecting you to</p>
            <p className="text-2xl font-semibold drop-shadow-md">
              Jarvis, the Improv Host…
            </p>
            <p className="mt-3 text-xs text-white/45 max-w-xs">
              Keep your mic ready. Jarvis will explain the rules and drop you straight into Round 1.
            </p>
          </div>
        )}
      </div>
    );
  }
);

WelcomeView.displayName = "WelcomeView";
