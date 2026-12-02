"use client";
// Game Night signature object: a fanned hand of three playing cards (home + settings hero).
import type { ReactNode } from "react";

type Props = { size: number; label?: ReactNode };

const FAN = [
  { rot: -16, x: -0.34, rank: "?", suit: "♦", red: true },
  { rot: 16, x: 0.34, rank: "M", suit: "♠", red: false },
];

export function HeroObject({ size, label }: Props) {
  const w = size * 0.56;
  const h = w * 1.4;
  return (
    <div aria-hidden className="relative" style={{ width: size * 1.15, height: h * 1.12 }}>
      {FAN.map((c) => (
        <div
          key={c.rank}
          className="absolute left-1/2 top-[6%] origin-bottom rounded-[12px] border-2 border-white bg-[linear-gradient(160deg,#fffdf8,#f1e9d6)] shadow-[0_10px_22px_-8px_rgb(0_0_0/.6)]"
          style={{ width: w, height: h, marginLeft: -w / 2, transform: `translateX(${c.x * w}px) rotate(${c.rot}deg)` }}
        >
          <span className={`absolute left-2 top-1.5 flex flex-col items-center font-serif text-lg font-black leading-none ${c.red ? "text-crimson" : "text-[#1d2433]"}`}>
            {c.rank}
            <span className="text-sm">{c.suit}</span>
          </span>
          <span className={`absolute inset-0 grid place-items-center text-5xl ${c.red ? "text-crimson" : "text-[#1d2433]"}`}>{c.suit}</span>
        </div>
      ))}
      {/* Front card: face down, the same back as the in-game reveal card. */}
      <div
        className="absolute left-1/2 top-0 grid place-items-center overflow-hidden rounded-[12px] border-2 border-white bg-crimson shadow-[0_14px_28px_-8px_rgb(0_0_0/.7)] motion-safe:animate-[float_4s_ease-in-out_infinite]"
        style={{ width: w, height: h, marginLeft: -w / 2 }}
      >
        <div
          className="absolute inset-1.5 rounded-[8px] border border-white/80"
          style={{ backgroundImage: "repeating-linear-gradient(45deg, rgb(255 255 255/.2) 0 2px, transparent 2px 12px), repeating-linear-gradient(-45deg, rgb(255 255 255/.2) 0 2px, transparent 2px 12px)" }}
        />
        <div className="relative grid place-items-center rounded-[50%] border-2 border-white bg-white/90 px-1 py-3 text-center text-[#1d2433]" style={{ width: w * 0.78 }}>
          {label ?? <span className="font-serif text-2xl font-black">?</span>}
        </div>
      </div>
    </div>
  );
}
