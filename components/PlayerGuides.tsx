import Link from "next/link";
import { playerGuides } from "@/lib/playerGuides";

export default function PlayerGuides({ current }: { current?: string }) {
  return (
    <nav aria-label="Помощь с просмотром видео" className="mt-10">
      <h2 className="mb-4 text-xl font-semibold">Форматы видео и помощь с просмотром</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {playerGuides.filter(page => page.slug !== current).map(page => (
          <li key={page.slug}>
            <Link href={`/ru/player/${page.slug}`} className="block rounded-lg border p-3 hover:underline">
              {page.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
