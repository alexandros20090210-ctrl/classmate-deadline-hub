import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BookOpen, Info, Users } from "lucide-react";
import { useClassNote } from "@/components/class-note-provider";
import { EmptyState, PageHeader, PageMain, TaskItem, useTodayKey } from "@/components/app-shell";
import { sortTasks } from "@/lib/classnote";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/shared")({
  head: () => ({
    meta: [
      { title: "共有 — ClassNote" },
      { name: "description", content: "自分の課題と共有された課題を分けて確認できる、ClassNoteの共有画面です。" },
      { property: "og:title", content: "共有 — ClassNote" },
      { property: "og:description", content: "将来の友達との課題共有を見据えた画面。現在はサンプルを表示しています。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SharedPage,
});

type SharedTab = "shared" | "mine";

function SharedPage() {
  const { data } = useClassNote();
  const today = useTodayKey();
  const [tab, setTab] = useState<SharedTab>("shared");
  const sharedTasks = sortTasks(data.tasks.filter((task) => task.origin === "shared"));
  const myTasks = sortTasks(data.tasks.filter((task) => task.origin === "personal"));
  const visibleTasks = tab === "shared" ? sharedTasks : myTasks;

  return (
    <PageMain>
      <PageHeader title="共有" description="自分の課題と、みんなからの課題" />
      <main className="mx-auto max-w-md space-y-6 px-5 pt-5">
        <section className="flex gap-3 rounded-2xl bg-primary-soft p-4 text-primary">
          <Info className="mt-0.5 size-5 shrink-0" />
          <div>
            <h2 className="text-sm font-bold">共有機能は準備中です</h2>
            <p className="mt-1 text-xs leading-5">友達との実際の送受信はまだ行われません。共有タブには仕上がりを確認するためのサンプルを表示しています。</p>
          </div>
        </section>

        <div className="grid grid-cols-2 rounded-xl bg-muted p-1" aria-label="課題の共有元">
          <button
            type="button"
            onClick={() => setTab("shared")}
            aria-pressed={tab === "shared"}
            className={cn("min-h-11 rounded-lg text-sm font-bold", tab === "shared" ? "bg-card text-primary shadow-card" : "text-muted-foreground")}
          >
            みんなから {sharedTasks.length}件
          </button>
          <button
            type="button"
            onClick={() => setTab("mine")}
            aria-pressed={tab === "mine"}
            className={cn("min-h-11 rounded-lg text-sm font-bold", tab === "mine" ? "bg-card text-primary shadow-card" : "text-muted-foreground")}
          >
            自分の課題 {myTasks.length}件
          </button>
        </div>

        <section>
          <div className="mb-3 flex items-center gap-2">
            {tab === "shared" ? <Users className="size-4 text-primary" /> : <BookOpen className="size-4 text-primary" />}
            <h2 className="text-base font-bold">{tab === "shared" ? "共有された課題" : "自分が登録した課題"}</h2>
          </div>
          {visibleTasks.length > 0 ? (
            <div className="space-y-3">
              {visibleTasks.map((task) => <TaskItem key={task.id} task={task} today={today} />)}
            </div>
          ) : (
            <EmptyState
              icon={tab === "shared" ? Users : BookOpen}
              title={tab === "shared" ? "共有された課題はありません" : "自分の課題はありません"}
              description={tab === "shared" ? "友達との共有が始まると、ここに届いた課題が表示されます。" : "マイ課題画面から課題を追加できます。"}
            />
          )}
        </section>
      </main>
    </PageMain>
  );
}
