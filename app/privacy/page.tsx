import type { Metadata } from "next";
import Link from "next/link";
import { Screen, Sleeve } from "@/components/ui";

export const metadata: Metadata = { title: "Privacy · Pocket Party" };

export default function Privacy() {
  return (
    <Screen title="Privacy" kicker="Last updated 1 December 2026">
      <Link href="/" className="font-mono text-xs underline">← Pocket Party</Link>
      <Sleeve title="The short version">
        <p className="text-sm">
          Pocket Party has no accounts, no ads, no analytics and no tracking cookies. We don&apos;t sell or share your data. The only thing you type in is a player name.
        </p>
      </Sleeve>
      <Sleeve title="What stays on your device">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>Your seat in a room (your name, a random player key and, for the host, the room state), so a refresh doesn&apos;t kick you out. It&apos;s cleared after 1 hour without play.</li>
          <li>Which words you&apos;ve already played, so they don&apos;t repeat.</li>
          <li>Your display settings.</li>
        </ul>
        <p className="mt-2 text-sm">This lives in your browser&apos;s local storage. Clearing your site data removes it.</p>
      </Sleeve>
      <Sleeve title="Online rooms">
        <p className="text-sm">
          When you host or join a room, your name and game moves (votes, night picks) are sent to the other players through{" "}
          <a href="https://ably.com/privacy" className="underline" target="_blank" rel="noreferrer">Ably</a>, our realtime messaging provider. The host&apos;s phone runs the game; we
          don&apos;t keep rooms or game history on our servers. Pass &amp; Play never sends anything.
        </p>
      </Sleeve>
      <Sleeve title="Hosting">
        <p className="text-sm">
          The site is hosted on{" "}
          <a href="https://vercel.com/legal/privacy-policy" className="underline" target="_blank" rel="noreferrer">Vercel</a>. Like any web host, Vercel and Ably handle technical data such as your IP address to deliver the
          service, under their own privacy policies.
        </p>
      </Sleeve>
      <Sleeve title="Children">
        <p className="text-sm">Pocket Party isn&apos;t aimed at children under 13 and doesn&apos;t knowingly collect personal information from them.</p>
      </Sleeve>
      <Sleeve title="Changes">
        <p className="text-sm">If this policy changes, we&apos;ll update this page and the date above.</p>
      </Sleeve>
      <p className="pb-4 text-center font-mono text-[11px] text-ink/60">© 2026 LunarBloom Games</p>
    </Screen>
  );
}
