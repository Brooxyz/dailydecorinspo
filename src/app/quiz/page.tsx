import type { Metadata } from "next";
import roomsData from "@/data/rooms.json";
import palettes from "@/data/palettes.json";
import type { Product } from "@/components/ProductCard";
import { lookTier } from "@/lib/price";
import { groupOf, isSeasonal } from "@/lib/groups";
import { roomCode } from "@/lib/site";
import { categoryLabel } from "@/lib/categories";
import { RoomQuiz, type QuizRoom } from "@/components/RoomQuiz";

export const metadata: Metadata = {
  title: "Find Your Amazon Room Style in 30 Seconds — Daily Decor Inspo",
  description: "Three quick questions (space, vibe, budget) and we match you with styled rooms you can shop piece by piece on Amazon.",
  alternates: { canonical: "/quiz/" },
};

export default function QuizPage() {
  const rooms: QuizRoom[] = roomsData.rooms.map((r) => ({
    slug: r.slug,
    title: r.title,
    image: r.roomImage,
    code: roomCode(r.slug),
    group: groupOf(r.category),
    // "festive" is not a palette mood: every Christmas / holiday room gets it, so new ones join the quiz on their own
    moods: [...((palettes as Record<string, { moods?: string[] }>)[r.slug]?.moods ?? []), ...(isSeasonal(r) ? ["festive"] : [])],
    tier: lookTier(r.products as Product[]),
    category: categoryLabel(r.category),
  }));
  return (
    <section className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink">Find your Amazon room style in 30 seconds</h1>
      <p className="text-ink-2 mt-3 leading-relaxed">Three quick taps and we&apos;ll show you the rooms that fit your space, vibe and budget.</p>
      <div className="mt-8">
        <RoomQuiz rooms={rooms} />
      </div>
      <p className="mt-12 text-xs text-ink-2">
        <strong>#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
      </p>
    </section>
  );
}
