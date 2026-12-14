import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CalendarDays, CalendarPlus } from "lucide-react";
import { useClassNote } from "@/components/class-note-provider";
import { EmptyState, EventItem, PageHeader, PageMain, useTodayKey } from "@/components/app-shell";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/schedule")({
  head: () => ({
    meta: [
      { title: "予定 — ClassNote" },
      { name: "description", content: "テスト、学校行事、提出日を課題と分けて登録し、日付順に確認できます。" },
      { property: "og:title", content: "予定 — ClassNote" },
      { property: "og:description", content: "学校の予定をまとめて管理。課題とは別に保存できます。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SchedulePage,
});

type EventFilter = "upcoming" | "past";

function SchedulePage() {
  const { data, openEventEditor } = useClassNote();
  const today = useTodayKey();
  const [filter, setFilter] = useState<EventFilter>("upcoming");
  const upcoming = [...data.events]
    .filter((event) => today && event.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const past = [...data.events]
    .filter((event) => today && event.date < today)
    .sort((a, b) => b.date.localeCompare(a.date));
  const visibleEvents = filter === "upcoming" ? upcoming : past;

  return (
    <PageMain>
      <PageHeader title="予定" description="テスト・学校行事・提出日を管理" />
      <main className="mx-auto max-w-md space-y-6 px-5 pt-5">
        <div className="grid grid-cols-2 rounded-xl bg-muted p-1" aria-label="予定の期間">
          <button
            type="button"
            onClick={() => setFilter("upcoming")}
            aria-pressed={filter === "upcoming"}
            className={cn("min-h-10 rounded-lg text-sm font-bold", filter === "upcoming" ? "bg-card text-primary shadow-card" : "text-muted-foreground")}
          >
            これから {upcoming.length}件
          </button>
          <button
            type="button"
            onClick={() => setFilter("past")}
            aria-pressed={filter === "past"}
            className={cn("min-h-10 rounded-lg text-sm font-bold", filter === "past" ? "bg-card text-primary shadow-card" : "text-muted-foreground")}
          >
            過去 {past.length}件
          </button>
        </div>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold">{filter === "upcoming" ? "これからの予定" : "過去の予定"}</h2>
            <span className="text-xs text-muted-foreground">日付順</span>
          </div>
          {visibleEvents.length > 0 ? (
            <div className="space-y-3">
              {visibleEvents.map((event) => <EventItem key={event.id} event={event} />)}
            </div>
          ) : (
            <EmptyState
              icon={CalendarDays}
              title={filter === "upcoming" ? "これからの予定はありません" : "過去の予定はありません"}
              description={filter === "upcoming" ? "テストや行事を追加すると、日付順に表示されます。" : "日付が過ぎた予定がここに表示されます。"}
              action={filter === "upcoming" ? (
                <button type="button" onClick={() => openEventEditor()} className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground">
                  <CalendarPlus className="size-4" />予定を追加
                </button>
              ) : undefined}
            />
          )}
        </section>
      </main>
      <button
        type="button"
        onClick={() => openEventEditor()}
        className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-[max(1.25rem,calc(50%-14rem+1.25rem))] z-20 flex min-h-12 items-center gap-1.5 rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-fab active:scale-95"
      >
        <CalendarPlus className="size-5" />予定を追加
      </button>
    </PageMain>
  );
}
