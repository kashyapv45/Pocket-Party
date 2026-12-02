"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { HeroObject } from "@/components/kit";
import { Button, Sleeve } from "@/components/ui";
import { cleanCode, formatCode, isValidCode } from "@/lib/roomCode";

// A game on the table: a portrait card with corner suits, a blurb and its ways to play.
function GameCard({ name, suit, red, players, blurb, children }: { name: string; suit: string; red?: boolean; players: string; blurb: string; children: ReactNode }) {
  const tone = red ? "text-crimson" : "text-[#1d2433]";
  return (
    <article className="panel relative flex min-w-0 flex-col rounded-[var(--radius)] border-2 border-white bg-[linear-gradient(165deg,#fffdf7,#f3ebd9)] p-4 pt-10 shadow-[var(--card-shadow)]">
      <span aria-hidden className={`absolute left-3 top-2.5 font-serif text-2xl font-black leading-none ${tone}`}>{suit}</span>
      <span aria-hidden className={`absolute bottom-2.5 right-3 rotate-180 font-serif text-2xl font-black leading-none ${tone}`}>{suit}</span>
      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] opacity-60">{players}</p>
      <h2 className="font-serif text-2xl font-black leading-tight">{name}</h2>
      <p className="mb-4 mt-1 text-sm opacity-80">{blurb}</p>
      <div className="mt-auto grid gap-2 pb-6">{children}</div>
    </article>
  );
}

const BOARD_GAMES = [
  { href: "/board/ludo", name: "Ludo", suit: "♥", red: true, players: "2–4 players", blurb: "Roll a 6 to break out, race your four tokens home and knock rivals back to start." },
  { href: "/board/snakes", name: "Snakes & Ladders", suit: "♣", red: false, players: "2–6 players", blurb: "Climb the ladders, dodge the snakes. First to land exactly on 100 wins." },
  { href: "/board/four", name: "Four in a Row", suit: "♦", red: true, players: "2 players", blurb: "Drop discs into the grid. Line up four across, down or diagonally to win." },
  { href: "/board/checkers", name: "Checkers", suit: "♠", red: false, players: "2 players", blurb: "Jump your opponent's pieces, chain your captures and crown your kings." },
];

export default function PartyKit() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const host = (game: "imposter" | "mafia") => router.push(`/room/new?create=${game}`);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-5 px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] md:max-w-3xl">
      <header className="flex flex-col items-center pt-2 text-center">
        <HeroObject size={150} label={<span className="font-serif text-[10px] font-black leading-[1.1] tracking-tight">POCKET<br />PARTY</span>} />
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.3em] text-ink/70">Game night · on your phones</p>
        <h1 className="font-serif text-4xl font-black leading-none">Pocket Party</h1>
      </header>

      <h2 className="-mb-2 font-mono text-xs font-bold uppercase tracking-[0.25em] text-ink/70">Party games</h2>
      <section aria-label="Party games" className="grid gap-4 md:grid-cols-2">
        <GameCard name="Guess the Imposter" suit="♦" red players="3–16 players" blurb="Everyone gets the same secret word, except the imposter. Give clues and find the bluffer.">
          <Button onClick={() => router.push("/play")}>Pass &amp; Play</Button>
          <Button variant="secondary" onClick={() => host("imposter")}>Host online</Button>
        </GameCard>
        <GameCard name="Mafia" suit="♠" players="4–16 players" blurb="Secret roles on every phone: Mafia, Doctor, Detective and the town. Talk, accuse, survive.">
          <Button onClick={() => host("mafia")}>Host online</Button>
        </GameCard>
      </section>

      <h2 className="-mb-2 font-mono text-xs font-bold uppercase tracking-[0.25em] text-ink/70">Board games</h2>
      <section aria-label="Board games" className="grid gap-4 md:grid-cols-2">
        {BOARD_GAMES.map((g) => (
          <GameCard key={g.href} name={g.name} suit={g.suit} red={g.red} players={g.players} blurb={g.blurb}>
            <Button onClick={() => router.push(g.href)}>Pass &amp; Play</Button>
            <Button variant="secondary" disabled aria-label={`${g.name} online: coming soon`}>
              Online · Coming soon
            </Button>
          </GameCard>
        ))}
      </section>

      <Sleeve title="Got a room code?">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (isValidCode(code)) router.push(`/room/${code}`);
          }}
        >
          <input
            value={formatCode(code)}
            onChange={(e) => setCode(cleanCode(e.target.value))}
            placeholder="VNL7-K92P"
            aria-label="Room code"
            autoCapitalize="characters"
            autoComplete="off"
            className="min-w-0 flex-1 rounded-[var(--radius-sm)] border-[length:var(--bw)] border-edge bg-field px-3 font-mono text-xl uppercase tracking-widest"
          />
          <Button variant="secondary" className="!w-auto" disabled={!isValidCode(code)}>
            Join
          </Button>
        </form>
        {code.length === 8 && !isValidCode(code) && <p className="mt-2 text-sm text-crimson">Codes never use 0, O, 1, I or L.</p>}
      </Sleeve>

      <footer className="mt-auto text-center font-mono text-[11px] uppercase tracking-widest text-ink/60">
        <nav aria-label="Site" className="flex flex-wrap justify-center gap-2">
          {[
            ["/privacy", "Privacy Policy"],
            ["/terms", "Terms of Use"],
            ["/settings", "Settings"],
          ].map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="panel inline-flex min-h-10 items-center rounded-full border-[length:var(--bw)] border-edge bg-panel px-4 font-bold shadow-[var(--btn-shadow)] transition active:translate-y-0.5"
            >
              {label}
            </Link>
          ))}
        </nav>
        <p className="mt-2 normal-case tracking-normal">© 2026 LunarBloom Games. All rights reserved.</p>
      </footer>
    </main>
  );
}
