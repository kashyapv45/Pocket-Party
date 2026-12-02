import type { Metadata } from "next";
import Link from "next/link";
import { Screen, Sleeve } from "@/components/ui";

export const metadata: Metadata = { title: "Terms · Pocket Party" };

export default function Terms() {
  return (
    <Screen title="Terms of Use" kicker="Last updated 1 December 2026">
      <Link href="/" className="font-mono text-xs underline">← Pocket Party</Link>
      <Sleeve title="Using Pocket Party">
        <p className="text-sm">
          Pocket Party is a free party and board game website by LunarBloom Games. By using it you agree to these terms. If you don&apos;t agree, please don&apos;t use the site.
        </p>
      </Sleeve>
      <Sleeve title="Play nice">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>Don&apos;t use offensive, hateful or impersonating player names.</li>
          <li>Don&apos;t try to break, overload or misuse the site or its online rooms.</li>
          <li>Hosts are responsible for who they invite to their room.</li>
        </ul>
      </Sleeve>
      <Sleeve title="Our content">
        <p className="text-sm">
          The site&apos;s design, code, word lists, descriptions and artwork belong to LunarBloom Games. You&apos;re welcome to play; please don&apos;t copy or republish them without permission.
        </p>
      </Sleeve>
      <Sleeve title="No guarantees">
        <p className="text-sm">
          Pocket Party is provided &quot;as is&quot;. We do our best to keep it running, but we can&apos;t promise it will always be available, error-free, or that an online room won&apos;t drop. To the extent the law
          allows, LunarBloom Games isn&apos;t liable for any loss arising from using the site.
        </p>
      </Sleeve>
      <Sleeve title="Privacy">
        <p className="text-sm">
          How we handle data is explained in the <Link href="/privacy" className="underline">Privacy policy</Link>.
        </p>
      </Sleeve>
      <Sleeve title="Changes">
        <p className="text-sm">We may update these terms. The date above shows the latest version; using the site after a change means you accept it.</p>
      </Sleeve>
      <p className="pb-4 text-center font-mono text-[11px] text-ink/60">© 2026 LunarBloom Games</p>
    </Screen>
  );
}
