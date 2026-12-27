import type { Metadata } from "next";
import giftColors from "@/data/gift-colors.json";
import { GIFT_GUIDES, giftItems } from "@/lib/gifts";
import { GiftQuiz, type QuizGift } from "@/components/GiftQuiz";
import { Related } from "@/components/Related";

export const metadata: Metadata = {
  title: "Gift Finder Quiz: What Should I Buy Them?",
  description:
    "Three quick taps (who it's for, what they love, gift size), an optional color filter, and we pick gifts from our hand-checked Amazon gift guides.",
  alternates: { canonical: "/gift-quiz/" },
};

export default function GiftQuizPage() {
  const colors = giftColors as Record<string, string[]>;
  const byKey = new Map<string, QuizGift>();
  for (const g of GIFT_GUIDES) {
    g.items.forEach((raw, i) => {
      const item = giftItems(g)[i];
      const key = raw.asin || raw.image;
      const prev = byKey.get(key);
      if (prev) prev.guides.push(g.slug);
      else byKey.set(key, { ...item, guides: [g.slug], colors: colors[key] ?? [] });
    });
  }
  return (
    <section className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink">Not sure what to get them?</h1>
      <p className="text-ink-2 mt-3 leading-relaxed max-w-[38rem]">
        Answer a few quick questions and we&apos;ll pick gifts from our guides. Every gift links to the exact version shown on Amazon.
      </p>
      {/* FTC: disclosure above the first Amazon link (round 2) */}
      <p className="mt-4 text-xs text-ink-2">
        <strong>#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
      </p>
      <div className="mt-8">
        <GiftQuiz gifts={[...byKey.values()]} />
      </div>
      <Related path="/gift-quiz/" />
    </section>
  );
}
