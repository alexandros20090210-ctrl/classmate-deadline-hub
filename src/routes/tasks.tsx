import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BookOpen, CheckCircle2, CircleAlert, ListTodo, Plus } from "lucide-react";
import { useClassNote } from "@/components/class-note-provider";
import {
  EmptyState,
  FloatingTaskButton,
  PageHeader,
  PageMain,
  TaskItem,
  useTodayKey,
} from "@/components/app-shell";
import { sortTasks, SUBJECTS } from "@/lib/classnote";

export const Route = createFileRoute("/tasks")({
  head: () => ({
    meta: [
      { title: "マイ課題 — ClassNote" },
      { name: "description", content: "自分の課題を教科や完了状況で絞り込み、提出期限順に確認できます。" },
      { property: "og:title", content: "マイ課題 — ClassNote" },
      { property: "og:description", content: "課題の追加、編集、完了管理をまとめて行えます。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TasksPage,
});

type StatusFilter = "all" | "active" | "completed";

function TasksPage() {
  const { data, openTaskEditor } = useClassNote();
  const today = useTodayKey();
  const [status, setStatus] = useState<StatusFilter>("all");
  const [subject, setSubject] = useState("all");
  const myTasks = useMemo(() => data.tasks.filter((task) => task.origin === "personal"), [data.tasks]);
  const filtered = sortTasks(myTasks).filter((task) => {
    const statusMatches =
      status === "all" ||
      (status === "active" && !task.completed) ||
      (status === "completed" && task.completed);
    return statusMatches && (subject === "all" || task.subject === subject);
  });
  const activeCount = myTasks.filter((task) => !task.completed).length;
  const completedCount = myTasks.length - activeCount;
  const overdueCount = myTasks.filter((task) => !task.completed && today && task.dueDate < today).length;

  return (
    <PageMain>
      <PageHeader title="マイ課題" description="自分が登録した課題を期限順に管理" />
      <main className="mx-auto max-w-md space-y-6 px-5 pt-5">
        <section className="grid grid-cols-3 gap-2" aria-label="課題の件数">
          <div className="rounded-2xl bg-card p-3 text-center shadow-card">
            <ListTodo className="mx-auto size-4 text-primary" />
            <p className="mt-1 text-xl font-bold">{activeCount}</p>
            <p className="text-[11px] text-muted-foreground">未完了</p>
          </div>
          <div className="rounded-2xl bg-card p-3 text-center shadow-card">
            <CheckCircle2 className="mx-auto size-4 text-primary" />
            <p className="mt-1 text-xl font-bold">{completedCount}</p>
            <p className="text-[11px] text-muted-foreground">完了</p>
          </div>
          <div className="rounded-2xl bg-card p-3 text-center shadow-card">
            <CircleAlert className="mx-auto size-4 text-destructive" />
            <p className="mt-1 text-xl font-bold">{overdueCount}</p>
            <p className="text-[11px] text-muted-foreground">期限切れ</p>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3" aria-label="課題の絞り込み">
          <label className="text-xs font-bold text-muted-foreground">
            完了状況
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as StatusFilter)}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-card px-3 text-sm font-medium text-foreground"
            >
              <option value="all">すべて</option>
              <option value="active">未完了</option>
              <option value="completed">完了済み</option>
            </select>
          </label>
          <label className="text-xs font-bold text-muted-foreground">
            教科
            <select
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-card px-3 text-sm font-medium text-foreground"
            >
              <option value="all">すべての教科</option>
              {SUBJECTS.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold">課題一覧</h2>
            <span className="text-xs text-muted-foreground">{filtered.length}件・期限順</span>
          </div>
          {filtered.length > 0 ? (
            <div className="space-y-3">
              {filtered.map((task) => <TaskItem key={task.id} task={task} today={today} />)}
            </div>
          ) : (
            <EmptyState
              icon={BookOpen}
              title={myTasks.length === 0 ? "課題がまだありません" : "条件に合う課題がありません"}
              description={myTasks.length === 0 ? "最初の課題を追加して、提出期限を管理しましょう。" : "完了状況や教科の条件を変えてみてください。"}
              action={myTasks.length === 0 ? (
                <button type="button" onClick={() => openTaskEditor()} className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground">
                  <Plus className="size-4" />課題を追加
                </button>
              ) : undefined}
            />
          )}
        </section>
      </main>
      <FloatingTaskButton />
    </PageMain>
  );
}
