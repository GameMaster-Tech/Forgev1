"use client";

/**
 * Hero — the nocturne stage.
 *
 * A deep ink ground, one warm lamp (Aria's voice), warm hairlines instead of
 * cards, and an asymmetric split: the claim on the left, the live voice
 * stage on the right. The demo is the product story, so it is the only
 * thing that keeps moving on its own.
 */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Mic, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const ease = [0.22, 0.61, 0.36, 1] as const;

const COMMANDS = [
  { say: "Open my calendar", done: "Calendar" },
  { say: "Draft a brief on Q3 pricing", done: "Document created" },
  { say: "Schedule a focus block at 9am", done: "Event added" },
  { say: "Summarize this page for me", done: "Summarized" },
  { say: "Set up my workspace", done: "Workspace ready" },
];

const INK = "#07070D";
const PARCHMENT = "#F3EFE6";
const MUTED = "rgba(243,239,230,0.58)";
const LAMP = "#E9B96A";
const RULE = "rgba(233,185,106,0.20)";

export default function Hero() {
  return (
    <section
      className="relative overflow-hidden"
      style={{ background: INK, color: PARCHMENT }}
    >
      {/* one warm lamp, no aurora */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-[12%] -top-[18rem] h-[44rem] w-[44rem] rounded-full blur-[150px]"
        style={{ background: "radial-gradient(circle, rgba(233,185,106,0.20), transparent 66%)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage: `repeating-linear-gradient(90deg, ${RULE} 0 1px, transparent 1px 25%)`,
          maskImage: "linear-gradient(to bottom, transparent, black 18%, black 70%, transparent)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent, black 18%, black 70%, transparent)",
        }}
      />

      <div className="relative mx-auto grid max-w-7xl gap-14 px-6 pb-24 pt-32 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16 lg:px-10 lg:pb-32 lg:pt-40">
        <div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, ease }}
            className="mb-8 flex items-center gap-3"
          >
            <span className="h-px w-9" style={{ background: LAMP }} />
            <span className="text-[13px] font-medium" style={{ color: LAMP }}>
              Voice-native workspace
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease, delay: 0.05 }}
            className="font-display text-[clamp(2.75rem,6.2vw,5rem)] font-black leading-[0.96] tracking-[-0.045em]"
          >
            Your workspace,
            <br />
            <span style={{ color: LAMP }}>runs on speech.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease, delay: 0.14 }}
            className="mt-7 max-w-[46ch] text-[1.05rem] leading-relaxed"
            style={{ color: MUTED }}
          >
            Aria is the voice inside Forge. Say what you want and she navigates,
            writes, schedules and researches it — in your real workspace, while
            you watch.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease, delay: 0.22 }}
            className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Link
              href="/auth/signup"
              className="group inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-[15px] font-semibold transition-transform active:scale-[0.99]"
              style={{ background: LAMP, color: INK }}
            >
              <Mic size={16} strokeWidth={2.5} />
              Start with your voice
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-[15px] transition-colors hover:bg-white/[0.04]"
              style={{ border: `1px solid ${RULE}`, color: "rgba(243,239,230,0.85)" }}
            >
              See it work
            </a>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.34 }}
            className="mt-10 max-w-[44ch] text-[13px] leading-relaxed"
            style={{ color: "rgba(243,239,230,0.42)" }}
          >
            Navigate. Write. Research. Schedule. Summarize. Plan. One agent across
            every surface.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease, delay: 0.28 }}
        >
          <VoiceStage />
        </motion.div>
      </div>

      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
        style={{ background: `linear-gradient(to bottom, transparent, ${INK})` }}
      />
    </section>
  );
}

/* ───────────────────────── voice stage ───────────────────────── */

function VoiceStage() {
  return (
    <div className="relative">
      {/* corner ticks */}
      <span className="absolute -left-px -top-px h-3 w-3 border-l border-t" style={{ borderColor: LAMP }} />
      <span className="absolute -right-px -top-px h-3 w-3 border-r border-t" style={{ borderColor: LAMP }} />
      <span className="absolute -bottom-px -left-px h-3 w-3 border-b border-l" style={{ borderColor: LAMP }} />
      <span className="absolute -bottom-px -right-px h-3 w-3 border-b border-r" style={{ borderColor: LAMP }} />

      <div className="relative px-5 py-5" style={{ border: `1px solid ${RULE}`, background: "rgba(255,255,255,0.018)" }}>
        <div className="mb-4 flex items-center justify-between">
          <span className="text-[11px] font-medium" style={{ color: "rgba(243,239,230,0.45)" }}>
            Aria, in your workspace
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px]" style={{ color: LAMP }}>
            <span className="h-1 w-1 rounded-full" style={{ background: LAMP }} />
            listening
          </span>
        </div>

        <VoiceBar />

        <div className="mt-4 flex items-center justify-between text-[11px]" style={{ color: "rgba(243,239,230,0.35)" }}>
          <span>Press F2 to talk</span>
          <span>Works in the app you are already in</span>
        </div>
      </div>
    </div>
  );
}

function VoiceBar() {
  const [idx, setIdx] = useState(0);
  // The demo remounts per command, so its ticking state starts clean without
  // resetting state inside an effect.
  const next = useCallback(() => setIdx((v) => (v + 1) % COMMANDS.length), []);
  const cmd = COMMANDS[idx];

  return <VoiceDemo key={idx} cmd={cmd} onDone={next} />;
}

function VoiceDemo({
  cmd,
  onDone,
}: {
  cmd: (typeof COMMANDS)[number];
  onDone: () => void;
}) {
  const [phase, setPhase] = useState<"typing" | "done">("typing");
  const [n, setN] = useState(0);

  useEffect(() => {
    const timers: number[] = [];
    const text = cmd.say;
    let i = 0;
    const tick = () => {
      i += 1;
      setN(i);
      if (i < text.length) {
        timers.push(window.setTimeout(tick, 45));
      } else {
        timers.push(window.setTimeout(() => setPhase("done"), 600));
        timers.push(window.setTimeout(onDone, 2400));
      }
    };
    timers.push(window.setTimeout(tick, 400));
    return () => timers.forEach(clearTimeout);
  }, [cmd.say, onDone]);

  return (
    <div className="flex items-center gap-3">
      <span
        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
        style={{ background: "rgba(233,185,106,0.14)", color: LAMP }}
      >
        <Mic size={15} strokeWidth={2.5} />
        <motion.span
          className="absolute inset-0 rounded-full"
          style={{ border: `1.5px solid ${LAMP}` }}
          animate={{ scale: [1, 1.45], opacity: [0.45, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
        />
      </span>

      <div className="flex h-5 items-center gap-[2px]">
        {Array.from({ length: 7 }).map((_, i) => (
          <motion.span
            key={i}
            className="w-[2px]"
            style={{ background: LAMP }}
            animate={phase === "typing" ? { height: [3, 7 + ((i * 13) % 11), 3] } : { height: 3 }}
            transition={
              phase === "typing"
                ? { duration: 0.6 + (i % 4) * 0.1, repeat: Infinity, ease: "easeInOut", delay: i * 0.05 }
                : { duration: 0.3 }
            }
          />
        ))}
      </div>

      <div className="min-w-0 flex-1">
        <span className="text-[13.5px]" style={{ color: "rgba(243,239,230,0.90)" }}>
          {cmd.say.slice(0, n)}
          {phase === "typing" && (
            <motion.span
              className="ml-[1px] inline-block h-[14px] w-[2px] align-middle"
              style={{ background: LAMP }}
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 0.8, repeat: Infinity }}
            />
          )}
        </span>
      </div>

      <AnimatePresence>
        {phase === "done" && (
          <motion.span
            initial={{ opacity: 0, x: 6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="inline-flex shrink-0 items-center gap-1.5 px-2 py-1 text-[10.5px] font-semibold"
            style={{ background: "rgba(139,147,255,0.16)", color: "#AAB0FF" }}
          >
            <Check size={10} strokeWidth={3} />
            {cmd.done}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
