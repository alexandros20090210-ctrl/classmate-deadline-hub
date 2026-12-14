import { createFileRoute, Link } from "@tanstack/react-router";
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
import {
  getSubjects,
  matchesTaskStatus,
  sortTasks,
  type TaskStatusFilter,
} from "@/lib/classnote";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/tasks")({
  validateSearch: (search: Record<string, unknown>): { status: TaskStatusFilter } => {
    const status = search["status"];
    return {
      status: status === "active" || status === "completed" || status === "overdue" ? status : "all",
    };
  },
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

const STATUS_ITEMS = [
  { value: "all", label: "すべて", icon: ListTodo },
  { value: "active", label: "未完了", icon: BookOpen },
  { value: "completed", label: "完了", icon: CheckCircle2 },
  { value: "overdue", label: "期限切れ", icon: CircleAlert },
] as const;

function TasksPage() {
  const { data, openTaskEditor } = useClassNote();
  const { status } = Route.useSearch();
  const today = useTodayKey();
  const [subject, setSubject] = useState("all");
  const myTasks = useMemo(() => data.tasks.filter((task) => task.origin === "personal"), [data.tasks]);
  const filtered = sortTasks(myTasks).filter((task) => {
    return matchesTaskStatus(task, status, today) && (subject === "all" || task.subject === subject);
  });
  const subjectOptions = [...new Set([
    ...getSubjects(data.customSubjects),
    ...myTasks.map((task) => task.subject),
  ])];
  const counts: Record<TaskStatusFilter, number> = {
    all: myTasks.length,
    active: myTasks.filter((task) => !task.completed).length,
    completed: myTasks.filter((task) => task.completed).length,
    overdue: myTasks.filter((task) => !task.completed && today && task.dueDate < today).length,
  };
  const selectedLabel = STATUS_ITEMS.find((item) => item.value === status)?.label ?? "すべて";

  return (
    <PageMain>
      <PageHeader title="マイ課題" description="自分が登録した課題を期限順に管理" />
      <main className="mx-auto max-w-md space-y-6 px-5 pt-5">
        <section aria-label="課題の状況で絞り込み">
          <div className="grid grid-cols-4 gap-2">
            {STATUS_ITEMS.map(({ value, label, icon: Icon }) => (
              <Link
                key={value}
                to="/tasks"
                search={{ status: value }}
                aria-pressed={status === value}
                className={cn(
                  "min-h-[4.75rem] rounded-2xl p-2 text-center shadow-card transition-colors",
                  status === value ? "bg-primary text-primary-foreground" : "bg-card text-foreground",
                )}
              >
                <Icon className={cn("mx-auto size-4", status === value ? "text-primary-foreground" : value === "overdue" ? "text-destructive" : "text-primary")} />
                <p className="mt-1 text-xl font-bold">{counts[value]}</p>
                <p className={cn("text-[11px]", status !== value && "text-muted-foreground")}>{label}</p>
              </Link>
            ))}
          </div>
        </section>

        <section aria-label="課題の教科で絞り込み">
          <label className="block text-xs font-bold text-muted-foreground">
            教科
            <select
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-card px-3 text-sm font-medium text-foreground"
            >
              <option value="all">すべての教科</option>
              {subjectOptions.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold">{status === "all" ? "課題一覧" : `${selectedLabel}の課題`}</h2>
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
              description={myTasks.length === 0 ? "最初の課題を追加して、提出期限を管理しましょう。" : "課題の状況や教科の条件を変えてみてください。"}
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
