import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Pencil,
  Plus,
  School,
  UserRound,
  Users,
} from "lucide-react";
import { useClassNote } from "@/components/class-note-provider";
import {
  formatDate,
  relativeDateLabel,
  taskTiming,
  toDateKey,
  type SchoolEvent,
  type Task,
} from "@/lib/classnote";
import { cn } from "@/lib/utils";

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2" aria-label="ClassNote ホーム">
      <img src="/icons/classnote-icon-192.png" alt="" className="size-8" />
      <span className="text-lg font-bold tracking-tight">
        Class<span className="text-primary">Note</span>
      </span>
    </Link>
  );
}

export function useTodayKey(): string {
  const [today, setToday] = useState("");
  useEffect(() => setToday(toDateKey(new Date())), []);
  return today;
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-border/60 bg-background/90 px-5 pb-4 pt-[calc(0.75rem+env(safe-area-inset-top))] backdrop-blur-md">
      <div className="mx-auto flex max-w-md items-center gap-3">
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
      </div>
      {action}
      </div>
    </header>
  );
}

const NAV_ITEMS = [
  { label: "マイ課題", to: "/tasks", icon: BookOpen },
  { label: "共有", to: "/shared", icon: Users },
  { label: "クラス", to: "/class", icon: School },
  { label: "マイページ", to: "/profile", icon: UserRound },
] as const;

export function BottomNav() {
  return (
    <nav
      aria-label="メインメニュー"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
    >
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {NAV_ITEMS.map(({ label, to, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              activeOptions={{ exact: true, includeSearch: false }}
              activeProps={{ className: "text-primary" }}
              inactiveProps={{ className: "text-muted-foreground" }}
              className="flex min-h-16 w-full flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium"
            >
              <Icon className="size-6" strokeWidth={1.9} />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function PageMain({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-background pb-[calc(7rem+env(safe-area-inset-bottom))]">
      {children}
    </div>
  );
}

export function FloatingTaskButton({ label = "課題を追加" }: { label?: string }) {
  const { openTaskEditor } = useClassNote();
  return (
    <button
      type="button"
      onClick={() => openTaskEditor()}
      className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-[max(1.25rem,calc(50%-14rem+1.25rem))] z-20 flex min-h-12 items-center gap-1.5 rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-fab transition-transform active:scale-95"
    >
      <Plus className="size-5" strokeWidth={2.5} />
      {label}
    </button>
  );
}

export function TaskItem({ task, today, compact = false }: { task: Task; today: string; compact?: boolean }) {
  const { toggleTask, openTaskEditor } = useClassNote();
  const timing = taskTiming(task, today);
  return (
    <article
      className={cn(
        "flex items-start gap-3 rounded-2xl bg-card p-4 shadow-card",
        compact && "rounded-none bg-transparent p-0 py-3 shadow-none",
      )}
    >
      <button
        type="button"
        aria-label={task.completed ? `${task.title}を未完了に戻す` : `${task.title}を完了にする`}
        aria-pressed={task.completed}
        onClick={() => toggleTask(task.id)}
        className={cn(
          "mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border-2 transition-colors",
          task.completed
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border bg-background",
        )}
      >
        {task.completed && <Check className="size-4" strokeWidth={3} />}
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs font-bold text-primary">{task.subject}</p>
          {task.origin === "shared" && (
            <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-medium text-primary">
              共有
            </span>
          )}
        </div>
        <h3
          className={cn(
            "mt-0.5 text-[15px] font-medium leading-6",
            task.completed && "text-muted-foreground line-through",
          )}
        >
          {task.title}
        </h3>
        {!compact && task.details && (
          <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-muted-foreground">{task.details}</p>
        )}
        <p
          className={cn(
            "mt-1.5 flex items-center gap-1 text-xs",
            timing === "overdue" && !task.completed
              ? "font-bold text-destructive"
              : "text-muted-foreground",
          )}
        >
          <Clock3 className="size-3.5" />
          {formatDate(task.dueDate)}・{relativeDateLabel(task.dueDate, today)}
        </p>
        {task.sharedBy && <p className="mt-1 text-[11px] text-muted-foreground">{task.sharedBy}が共有</p>}
      </div>
      <button
        type="button"
        aria-label={`${task.title}を編集`}
        onClick={() => openTaskEditor(task)}
        className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <Pencil className="size-4" />
      </button>
    </article>
  );
}

export function EventItem({ event }: { event: SchoolEvent }) {
  const { openEventEditor } = useClassNote();
  return (
    <article className="flex items-center gap-4 rounded-2xl bg-card p-4 shadow-card">
      <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
        <CalendarDays className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-primary">{event.type}</p>
        <h3 className="mt-0.5 text-[15px] font-bold">{event.title}</h3>
        <p className="mt-1 text-xs text-muted-foreground">{formatDate(event.date, true)}</p>
        {event.details && <p className="mt-1 text-xs leading-5 text-muted-foreground">{event.details}</p>}
      </div>
      <button
        type="button"
        aria-label={`${event.title}を編集`}
        onClick={() => openEventEditor(event)}
        className="grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted"
      >
        <Pencil className="size-4" />
      </button>
    </article>
  );
}

export function EmptyState({
  icon: Icon = BookOpen,
  title,
  description,
  action,
}: {
  icon?: typeof BookOpen;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center">
      <Icon className="mx-auto size-8 text-muted-foreground" strokeWidth={1.5} />
      <h3 className="mt-3 text-sm font-bold">{title}</h3>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function SectionHeading({
  title,
  count,
  linkTo,
  linkLabel = "すべて見る",
}: {
  title: string;
  count?: number;
  linkTo?: "/tasks" | "/schedule";
  linkLabel?: string;
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="flex items-center gap-2 text-base font-bold">
        {title}
        {count !== undefined && <span aria-hidden="true" className="text-xs font-medium text-muted-foreground">{count}件</span>}
      </h2>
      {linkTo && (
        <Link to={linkTo} className="flex min-h-8 items-center text-xs font-bold text-primary">
          {linkLabel}
          <ChevronRight className="size-4" />
        </Link>
      )}
    </div>
  );
}
