import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Plus, BookOpen, Users, School, User, Clock, ChevronRight, Bell, Check,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ClassNote — ホーム" },
      { name: "description", content: "今日やるべき課題と期限が近い課題をひと目で。高校生向けの課題・予定共有サービス。" },
      { property: "og:title", content: "ClassNote — ホーム" },
      { property: "og:description", content: "1人でも便利。みんなで使うと、もっと便利。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Task = { id: number; subject: string; title: string; due: string; shared?: number };

const todayTasks: Task[] = [
  { id: 1, subject: "数学Ⅱ", title: "教科書 p.82〜85 練習問題", due: "1限まで" },
  { id: 2, subject: "英語コミュ", title: "Lesson 6 本文の音読・和訳", due: "放課後", shared: 12 },
  { id: 3, subject: "化学基礎", title: "実験レポートの考察を書く", due: "23:59" },
];

const upcoming: Task[] = [
  { id: 4, subject: "現代文", title: "「こころ」感想文 800字", due: "明日", shared: 28 },
  { id: 5, subject: "日本史", title: "第4章 まとめプリント", due: "あと3日" },
  { id: 6, subject: "物理基礎", title: "小テスト対策ワーク", due: "あと5日", shared: 9 },
];

function Logo() {
  return (
    <div className="flex items-center gap-2">
      <img src="/favicon.svg" alt="" className="size-8" />
      <span className="text-lg font-bold tracking-tight">
        Class<span className="text-primary">Note</span>
      </span>
    </div>
  );
}

function useToday() {
  const [label, setLabel] = useState<{ date: string; day: string } | null>(null);
  useEffect(() => {
    const d = new Date();
    setLabel({
      date: `${d.getMonth() + 1}月${d.getDate()}日`,
      day: `${"日月火水木金土"[d.getDay()] ?? ""}曜日`,
    });
  }, []);
  return label;
}

function TodayItem({ task }: { task: Task }) {
  const [done, setDone] = useState(false);
  return (
    <li className="flex items-center gap-3 py-3">
      <button
        aria-label={done ? "未完了に戻す" : "完了にする"}
        onClick={() => setDone(!done)}
        className={`grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors ${done ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
      >
        {done && <Check className="size-3.5" strokeWidth={3} />}
      </button>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-primary">{task.subject}</p>
        <p className={`truncate text-[15px] font-medium ${done ? "text-muted-foreground line-through" : ""}`}>{task.title}</p>
      </div>
      <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">{task.due}</span>
    </li>
  );
}

function Index() {
  const today = useToday();
  const navItems = [
    { label: "マイ課題", icon: BookOpen, active: true },
    { label: "共有", icon: Users },
    { label: "クラス", icon: School },
    { label: "マイページ", icon: User },
  ];

  return (
    <div className="mx-auto min-h-dvh max-w-md bg-background pb-[calc(6rem+env(safe-area-inset-bottom))]">
      <header className="sticky top-0 z-10 flex items-center justify-between bg-background/85 px-5 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] backdrop-blur-md">
        <Logo />
        <button aria-label="お知らせ" className="relative grid size-10 place-items-center rounded-full bg-card shadow-card">
          <Bell className="size-5" />
          <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-primary" />
        </button>
      </header>

      <main className="space-y-6 px-5 pt-2">
        <section>
          <p className="text-sm text-muted-foreground">{today?.day ?? "\u00a0"}</p>
          <h1 className="text-3xl font-bold tracking-tight">{today?.date ?? "\u00a0"}</h1>
          <p className="mt-1 text-sm text-muted-foreground">今日の課題はあと <span className="font-bold text-primary">{todayTasks.length}件</span>。がんばろう！</p>
        </section>

        <section className="rounded-2xl bg-card p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">今日やること</h2>
            <span className="text-xs text-muted-foreground">{todayTasks.length}件</span>
          </div>
          <ul className="mt-1 divide-y divide-border">
            {todayTasks.map((t) => <TodayItem key={t.id} task={t} />)}
          </ul>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold">期限が近い課題</h2>
            <button className="flex items-center text-sm font-medium text-primary">すべて見る<ChevronRight className="size-4" /></button>
          </div>
          <ul className="space-y-3">
            {upcoming.map((t, i) => (
              <li key={t.id} className="flex items-center gap-4 rounded-2xl bg-card p-4 shadow-card">
                <div className={`w-1 self-stretch rounded-full ${i === 0 ? "bg-destructive" : i === 1 ? "bg-warning" : "bg-primary"}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-muted-foreground">{t.subject}</p>
                  <p className="truncate text-[15px] font-medium">{t.title}</p>
                  {t.shared && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-primary"><Users className="size-3.5" />クラスの{t.shared}人が登録</p>
                  )}
                </div>
                <span className={`flex shrink-0 items-center gap-1 text-xs font-bold ${i === 0 ? "text-destructive" : "text-foreground"}`}><Clock className="size-3.5" />{t.due}</span>
              </li>
            ))}
          </ul>
        </section>

        <p className="pt-2 text-center text-xs text-muted-foreground">1人でも便利。みんなで使うと、もっと便利。</p>
      </main>

      <button
        aria-label="課題を追加"
        className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-[max(1.25rem,calc(50%-14rem+1.25rem))] flex items-center gap-1.5 rounded-full bg-primary px-5 py-3.5 font-bold text-primary-foreground shadow-fab active:scale-95 transition-transform"
      >
        <Plus className="size-5" strokeWidth={2.5} />課題を追加
      </button>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
        <ul className="mx-auto grid max-w-md grid-cols-4">
          {navItems.map(({ label, icon: Icon, active }) => (
            <li key={label}>
              <button className={`flex w-full flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${active ? "text-primary" : "text-muted-foreground"}`}>
                <Icon className="size-6" strokeWidth={active ? 2.4 : 1.8} />{label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
