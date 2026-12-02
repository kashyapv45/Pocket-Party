"use client";
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import type { Secret } from "@/lib/game";
import { hapticEnd, hapticReveal, hapticTap, hapticUrgent } from "@/lib/haptics";

export function Screen({ title, kicker, children, actions, corner }: { title: string; kicker?: string; children: ReactNode; actions?: ReactNode; corner?: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/60">{kicker ?? "45 RPM · Side A"}</p>
          <h1 className="font-serif text-3xl font-black leading-none">{title}</h1>
        </div>
        {corner}
      </header>
      <div className="flex-1 space-y-4 py-4">{children}</div>
      {actions && (
        <div className="sticky bottom-0 -mx-4 space-y-2 border-t border-edge/50 bg-chassis/70 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl">
          {actions}
        </div>
      )}
    </main>
  );
}

const BUTTON = {
  primary: "bg-amber text-on-accent shadow-[0_0_24px_rgb(var(--glow)/.25)]",
  secondary: "bg-well text-well-ink",
  ghost: "brushed bg-panel text-ink",
  teal: "bg-emerald text-on-accent",
};

export function Button({ variant = "primary", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof BUTTON }) {
  return (
    <button
      {...p}
      className={`min-h-14 w-full rounded-[var(--radius-sm)] border-[length:var(--bw)] border-edge px-4 font-serif text-lg font-bold shadow-[var(--btn-shadow)] transition active:translate-y-1 active:shadow-none disabled:opacity-40 disabled:active:translate-y-0 disabled:active:shadow-[var(--btn-shadow)] ${BUTTON[variant]} ${className}`}
    />
  );
}

export function Sleeve({ title, dark, children, className = "" }: { title?: string; dark?: boolean; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[var(--radius)] border-[length:var(--bw)] border-edge p-4 shadow-[var(--card-shadow)] ${dark ? "bg-well text-well-ink backdrop-blur-md" : "brushed bg-panel"} ${className}`}>
      {title && <h2 className="mb-3 font-mono text-xs font-bold uppercase tracking-[0.2em] opacity-70">{title}</h2>}
      {children}
    </section>
  );
}

export function Rocker<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1 rounded-[var(--radius-sm)] border-[length:var(--bw)] border-edge bg-well p-1">
      {options.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`min-h-11 flex-1 rounded-[var(--radius-sm)] px-1 font-mono text-[11px] font-bold uppercase tracking-wider transition ${value === o.value ? "bg-amber text-on-accent shadow-[inset_0_-3px_0_rgba(0,0,0,.3),0_0_14px_rgb(var(--glow)/.45)]" : "text-well-ink/70"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ label, on, onChange, hint }: { label: string; on: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="flex min-h-12 w-full items-center justify-between gap-3 text-left"
    >
      <span>
        <span className="block font-bold">{label}</span>
        {hint && <span className="block text-xs opacity-70">{hint}</span>}
      </span>
      <span className={`relative h-8 w-14 shrink-0 rounded-md border-[length:var(--bw)] border-edge ${on ? "bg-emerald" : "bg-field"}`}>
        <span className={`absolute top-0.5 h-6 w-6 rounded-sm border-[length:var(--bw)] border-edge bg-well transition-all ${on ? "left-6" : "left-0.5"}`} />
      </span>
    </button>
  );
}

export function Stepper({ label, value, min, max, step = 1, onChange, format = String }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; format?: (v: number) => string }) {
  const btn = "h-11 w-11 rounded-[var(--radius-sm)] border-[length:var(--bw)] border-edge bg-field font-mono text-xl font-black disabled:opacity-30";
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="font-bold">{label}</span>
      <div className="flex items-center gap-2">
        <button aria-label={`Decrease ${label}`} className={btn} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))}>
          −
        </button>
        <span className="min-w-14 text-center font-mono text-lg font-bold" aria-live="polite">{format(value)}</span>
        <button aria-label={`Increase ${label}`} className={btn} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))}>
          +
        </button>
      </div>
    </div>
  );
}

export function SecretText({ secret }: { secret: Secret }) {
  if (secret.role === "imposter")
    return (
      <>
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] opacity-80">You are the</p>
        <p className="font-serif text-3xl font-black uppercase leading-none">Imposter</p>
        <p className="mt-1 text-xs font-bold opacity-90">You don&apos;t know the word.</p>
        {secret.category && (
          <p className="mt-2 rounded-full border border-white/50 px-3 py-0.5 text-xs">
            Category: <b>{secret.category}</b>
          </p>
        )}
      </>
    );
  return (
    <>
      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] opacity-60">{secret.category}</p>
      <p className="font-serif text-3xl font-black leading-tight [overflow-wrap:anywhere]">{secret.word}</p>
    </>
  );
}

export type CardIndex = { rank: string; suit: string };
const indexFor = (secret?: Secret | null): CardIndex =>
  !secret || secret.role === "imposter" ? { rank: "?", suit: "✖" } : { rank: (secret.word ?? "?").trim().charAt(0).toUpperCase(), suit: "♦" };

function CardCorner({ corner, tone, flip }: { corner: CardIndex; tone: string; flip?: boolean }) {
  return (
    <span className={`absolute flex flex-col items-center leading-none ${tone} ${flip ? "bottom-3 right-3 rotate-180" : "left-3 top-3"}`}>
      <span className="font-serif text-xl font-black">{corner.rank}</span>
      <span className="text-base">{corner.suit}</span>
    </span>
  );
}

// A playing card, face down until you press and hold it; it flips to show your word or role and
// flips back (face blanked) the moment you let go, so neighbours can't read it.
// `content`, `alert` and `index` let Mafia reuse it with its own role card.
export function VinylReveal({
  secret,
  color,
  onReveal,
  content,
  alert,
  index,
}: {
  secret?: Secret | null;
  color: string;
  onReveal?: () => void;
  content?: ReactNode;
  alert?: boolean;
  index?: CardIndex;
}) {
  const isAlert = alert ?? secret?.role === "imposter";
  const corner = index ?? indexFor(secret);
  const [held, setHeld] = useState(false);
  const show = (v: boolean) => {
    setHeld(v);
    if (v) {
      hapticReveal(isAlert);
      onReveal?.();
    } else {
      hapticTap();
    }
  };
  const ink = isAlert ? "text-white" : "text-[#1f2937]";
  const pip = isAlert ? "text-white" : corner.suit === "♦" || corner.suit === "♥" ? "text-[#c2283a]" : "text-[#1f2937]";
  return (
    <div className="flex flex-col items-center gap-3">
      <button
        aria-label={held ? "Release to hide your card" : "Press and hold to see your card"}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          show(true);
        }}
        onPointerUp={() => show(false)}
        onPointerCancel={() => show(false)}
        onKeyDown={(e) => {
          if ((e.key === " " || e.key === "Enter") && !e.repeat) {
            e.preventDefault();
            show(true);
          }
        }}
        onKeyUp={() => show(false)}
        onBlur={() => held && show(false)}
        onContextMenu={(e) => e.preventDefault()}
        className="touch-none select-none rounded-[18px] [-webkit-touch-callout:none] [perspective:1200px]"
      >
        <div
          className={`relative aspect-[5/7] w-[min(68vw,250px)] [transform-style:preserve-3d] motion-safe:transition-transform motion-safe:duration-300 ${held ? "[transform:rotateY(180deg)_scale(1.03)]" : "motion-safe:animate-[float_4s_ease-in-out_infinite]"}`}
        >
          {/* Back: player's colour, lattice pattern, white inset frame, centre medallion. */}
          <div
            className="absolute inset-0 overflow-hidden rounded-[18px] border-[3px] border-white shadow-[0_18px_40px_-12px_rgb(15_23_42/.45)] [backface-visibility:hidden]"
            style={{ background: color }}
          >
            <div
              aria-hidden
              className="absolute inset-2.5 rounded-[12px] border-2 border-white/80"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(45deg, rgb(255 255 255/.22) 0 2px, transparent 2px 14px), repeating-linear-gradient(-45deg, rgb(255 255 255/.22) 0 2px, transparent 2px 14px), linear-gradient(160deg, rgb(255 255 255/.25), rgb(0 0 0/.12))",
              }}
            />
            <div className="absolute inset-0 grid place-items-center">
              <div className="grid h-28 w-20 place-items-center content-center gap-1 rounded-[50%] border-2 border-white bg-white/90 text-[#1f2937] shadow-md">
                <span className="font-serif text-3xl font-black leading-none">?</span>
                <span className="font-mono text-[9px] font-bold uppercase leading-tight tracking-widest">
                  Hold
                  <br />
                  me
                </span>
              </div>
            </div>
          </div>
          {/* Face: only filled while held. */}
          <div
            className={`absolute inset-0 overflow-hidden rounded-[18px] border-[3px] shadow-[0_18px_40px_-12px_rgb(15_23_42/.45)] [backface-visibility:hidden] [transform:rotateY(180deg)] ${
              isAlert ? "border-[#7f1d1d] bg-[radial-gradient(circle_at_50%_40%,#ef4444,#991b1b)]" : "border-white bg-[linear-gradient(160deg,#fffdf8,#f3ede0)]"
            }`}
          >
            {held && (
              <>
                <CardCorner corner={corner} tone={pip} />
                <CardCorner corner={corner} tone={pip} flip />
                <div className={`absolute inset-x-6 inset-y-12 grid place-items-center content-center gap-1 rounded-[10px] border ${isAlert ? "border-white/40" : "border-[#1f2937]/15"} px-2 text-center ${ink}`}>
                  {content ?? (secret && <SecretText secret={secret} />)}
                </div>
              </>
            )}
          </div>
        </div>
      </button>
      <p className="font-mono text-xs uppercase tracking-widest text-ink/70">{held ? "Let go to hide" : "Press & hold your card"}</p>
      {/* What the word means (crew only), shown only while held so neighbours can't read it. */}
      {held && secret?.role === "crew" && secret.desc && (
        <div className="w-full max-w-sm rounded-[var(--radius)] border-[length:var(--bw)] border-edge bg-panel p-3 text-left shadow-[var(--card-shadow)]">
          <p className="font-mono text-[10px] uppercase tracking-widest opacity-60">What is it?</p>
          <p className="text-sm leading-snug">{secret.desc}</p>
        </div>
      )}
    </div>
  );
}

// Flip-clock countdown inside a vinyl groove progress ring; turns crimson for the last 5s.
export function Timer({ endAt, total, caption, onExpire }: { endAt: number | null; total: number; caption?: string; onExpire?: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const fired = useRef<number | null>(null);
  const lastVibratedSecond = useRef<number | null>(null);
  useEffect(() => {
    if (endAt == null) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [endAt]);
  const left = endAt == null ? 0 : Math.max(0, Math.ceil((endAt - now) / 1000));
  useEffect(() => {
    if (endAt == null) return;
    if (left <= 5 && left > 0 && lastVibratedSecond.current !== left) {
      lastVibratedSecond.current = left;
      hapticUrgent();
    } else if (left === 0 && lastVibratedSecond.current !== 0) {
      lastVibratedSecond.current = 0;
      hapticEnd();
    }
    if (left === 0 && fired.current !== endAt) {
      fired.current = endAt;
      onExpire?.();
    }
  }, [left, endAt, onExpire]);
  if (endAt == null) return null;
  const r = 70;
  const circ = 2 * Math.PI * r;
  const digits = `${String(Math.floor(left / 60)).padStart(2, "0")}${String(left % 60).padStart(2, "0")}`;
  return (
    <div className="flex flex-col items-center gap-2" role="timer" aria-label={`${left} seconds left`}>
      <div className="relative grid h-44 w-44 place-items-center">
        <svg viewBox="0 0 160 160" className="absolute inset-0 -rotate-90">
          <circle cx="80" cy="80" r={r} fill="#0b0b0d" stroke="#1f1f24" strokeWidth="14" />
          <circle cx="80" cy="80" r={r} fill="none" style={{ stroke: left <= 5 ? "var(--crimson)" : "var(--amber)" }} strokeWidth="8" strokeDasharray={circ} strokeDashoffset={circ * (1 - left / Math.max(1, total))} strokeLinecap="round" className="transition-[stroke-dashoffset] duration-300" />
        </svg>
        <div className="relative flex items-center gap-0.5 font-mono text-2xl font-bold text-amber [text-shadow:0_0_8px_rgb(var(--glow)/.7)]">
          {digits.split("").map((d, i) => (
            <span key={i} className="flex items-center">
              {i === 2 && <span className="px-0.5">:</span>}
              <span className="rounded bg-[#2b2b2b] px-1.5 py-1 shadow-[inset_0_-12px_0_rgba(255,255,255,.04)]">{d}</span>
            </span>
          ))}
        </div>
      </div>
      {caption && <p className="font-mono text-xs uppercase tracking-widest">{caption}</p>}
    </div>
  );
}

// Bottom sheet asking to confirm leaving a game (used by the back button).
export function ConfirmSheet({ open, title, body, confirmLabel, onConfirm, onCancel }: { open: boolean; title: string; body?: string; confirmLabel: string; onConfirm: () => void; onCancel: () => void }) {
  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]" onClick={onCancel}>
      <div className="w-full max-w-md space-y-3 rounded-[var(--radius)] border-[length:var(--bw)] border-edge bg-chassis p-4 shadow-[var(--card-shadow)]" onClick={(e) => e.stopPropagation()}>
        <p className="font-serif text-xl font-bold">{title}</p>
        {body && <p className="text-sm opacity-80">{body}</p>}
        <Button onClick={onConfirm}>{confirmLabel}</Button>
        <Button variant="secondary" autoFocus onClick={onCancel}>
          Keep playing
        </Button>
      </div>
    </div>
  );
}
