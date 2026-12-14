import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, BookOpen, CalendarDays, CheckCircle2, CircleAlert } from "lucide-react";
import { useClassNote } from "@/components/class-note-provider";
import {
  EmptyState,
  EventItem,
  FloatingTaskButton,
  Logo,
  PageMain,
  SectionHeading,
  TaskItem,
  useTodayKey,
} from "@/components/app-shell";
import { dateFromKey, formatDate, sortTasks } from "@/lib/classnote";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ClassNote — 今日の課題と予定" },
      { name: "description", content: "今日やるべき課題、期限が近い課題、直近の予定をひと目で確認できる高校生向け課題管理アプリ。" },
      { property: "og:title", content: "ClassNote — 今日の課題と予定" },
      { property: "og:description", content: "1人でも便利。みんなで使うと、もっと便利。今日の課題と予定を簡単に管理。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { data, isLoaded, openTaskEditor } = useClassNote();
  const today = useTodayKey();
  const activeTasks = data.tasks.filter((task) => !task.completed);
  const myTasks = data.tasks.filter((task) => task.origin === "personal");
  const statusCounts = {
    all: myTasks.length,
    active: myTasks.filter((task) => !task.completed).length,
    completed: myTasks.filter((task) => task.completed).length,
    overdue: myTasks.filter((task) => !task.completed && today && task.dueDate < today).length,
  };
  const todayTasks = sortTasks(
    data.tasks.filter(
      (task) =>
        task.dueDate === today && (data.settings.showCompletedOnHome || !task.completed),
    ),
  );
  const overdueTasks = sortTasks(activeTasks.filter((task) => today && task.dueDate < today));
  const upcomingTasks = sortTasks(
    activeTasks.filter((task) => today && task.dueDate > today),
  ).slice(0, 4);
  const upcomingEvents = [...data.events]
    .filter((event) => today && event.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);
  const todayCompleted = data.tasks.filter((task) => task.dueDate === today && task.completed).length;
  const todayTotal = data.tasks.filter((task) => task.dueDate === today).length;
  const todayDate = dateFromKey(today);

  return (
    <PageMain>
      <header className="sticky top-0 z-20 flex items-center justify-between bg-background/90 px-5 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-md items-center justify-between">
          <Logo />
          <Link
            to="/class"
            aria-label="クラスのお知らせ"
            className="relative grid size-11 place-items-center rounded-full bg-card shadow-card"
          >
            <Bell className="size-5" />
            <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-primary" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-md space-y-7 px-5 pt-3">
        <section>
          <p className="text-sm font-medium text-primary">{todayDate ? `${"日月火水木金土"[todayDate.getDay()] ?? ""}曜日` : "\u00a0"}</p>
          <h1 className="mt-0.5 text-3xl font-bold tracking-tight">
            {todayDate ? `${todayDate.getMonth() + 1}月${todayDate.getDate()}日` : "今日のClassNote"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {todayTotal > 0 ? (
              <>今日の課題はあと <span className="font-bold text-primary">{todayTotal - todayCompleted}件</span>。一つずつ終わらせよう！</>
            ) : (
              "今日の課題はありません。ゆっくり休みましょう。"
            )}
          </p>
          {todayTotal > 0 && (
            <div className="mt-4 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${Math.round((todayCompleted / todayTotal) * 100)}%` }}
                />
              </div>
              <span className="text-xs font-bold text-muted-foreground">{todayCompleted}/{todayTotal} 完了</span>
            </div>
          )}
        </section>

        <section aria-labelledby="home-task-status-heading">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="home-task-status-heading" className="text-base font-bold">マイ課題の状況</h2>
            <span className="text-xs text-muted-foreground">タップして絞り込み</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {([
              { status: "all", label: "すべて", count: statusCounts.all },
              { status: "active", label: "未完了", count: statusCounts.active },
              { status: "completed", label: "完了", count: statusCounts.completed },
              { status: "overdue", label: "期限切れ", count: statusCounts.overdue },
            ] as const).map((item) => (
              <Link
                key={item.status}
                to="/tasks"
                search={{ status: item.status }}
                className="min-h-[4.5rem] rounded-2xl bg-card p-2 text-center shadow-card transition-transform active:scale-[0.98]"
              >
                <p className="text-xl font-bold">{item.count}</p>
                <p className={item.status === "overdue" ? "mt-1 text-[11px] font-bold text-destructive" : "mt-1 text-[11px] text-muted-foreground"}>{item.label}</p>
              </Link>
            ))}
          </div>
        </section>

        {overdueTasks.length > 0 && (
          <section aria-labelledby="overdue-heading">
            <div className="mb-3 flex items-center gap-2 text-destructive">
              <CircleAlert className="size-4" />
              <h2 id="overdue-heading" className="text-sm font-bold">期限切れの課題 {overdueTasks.length}件</h2>
            </div>
            <div className="divide-y divide-border rounded-2xl border border-destructive/20 bg-card px-4 shadow-card">
              {overdueTasks.map((task) => <TaskItem key={task.id} task={task} today={today} compact />)}
            </div>
          </section>
        )}

        <section>
          <SectionHeading title="今日やること" count={todayTasks.length} linkTo="/tasks" />
          {todayTasks.length > 0 ? (
            <div className="divide-y divide-border rounded-2xl bg-card px-4 shadow-card">
              {todayTasks.map((task) => <TaskItem key={task.id} task={task} today={today} compact />)}
            </div>
          ) : (
            <EmptyState
              icon={CheckCircle2}
              title={todayTotal > 0 ? "今日の課題はすべて完了！" : "今日の課題はありません"}
              description={todayTotal > 0 ? "よくがんばりました。明日の準備も確認しましょう。" : "新しい課題を登録すると、ここに表示されます。"}
              action={
                <button type="button" onClick={() => openTaskEditor()} className="min-h-11 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground">
                  課題を追加する
                </button>
              }
            />
          )}
        </section>

        <section>
          <SectionHeading title="期限が近い課題" count={upcomingTasks.length} linkTo="/tasks" />
          {upcomingTasks.length > 0 ? (
            <div className="space-y-3">
              {upcomingTasks.map((task) => <TaskItem key={task.id} task={task} today={today} />)}
            </div>
          ) : (
            <EmptyState icon={BookOpen} title="これからの課題はありません" description="提出期限を登録すると、期限順にここへ並びます。" />
          )}
        </section>

        <section>
          <SectionHeading title="直近の予定" count={upcomingEvents.length} linkTo="/schedule" />
          {upcomingEvents.length > 0 ? (
            <div className="space-y-3">
              {upcomingEvents.map((event) => <EventItem key={event.id} event={event} />)}
            </div>
          ) : (
            <EmptyState
              icon={CalendarDays}
              title="直近の予定はありません"
              description="テストや学校行事を予定画面から追加できます。"
              action={<Link to="/schedule" className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground">予定を確認する</Link>}
            />
          )}
        </section>

        <p className="pb-2 pt-1 text-center text-xs text-muted-foreground">1人でも便利。みんなで使うと、もっと便利。</p>
      </main>
      <FloatingTaskButton />
      {!isLoaded && <span className="sr-only">保存したデータを読み込んでいます</span>}
    </PageMain>
  );
}
