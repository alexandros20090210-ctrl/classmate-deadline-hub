import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, ChevronDown, Megaphone, School, UserPlus, Users } from "lucide-react";
import { useClassNote } from "@/components/class-note-provider";
import { EmptyState, PageHeader, PageMain, TaskItem, useTodayKey } from "@/components/app-shell";
import { sortTasks } from "@/lib/classnote";

export const Route = createFileRoute("/class")({
  head: () => ({
    meta: [
      { title: "クラス — ClassNote" },
      { name: "description", content: "クラスのお知らせと共有課題のサンプルを確認できるClassNoteのクラス画面です。" },
      { property: "og:title", content: "クラス — ClassNote" },
      { property: "og:description", content: "クラス参加・作成と、クラスのお知らせや共有課題の表示を想定した画面です。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ClassPage,
});

function ClassPage() {
  const { data } = useClassNote();
  const today = useTodayKey();
  const sharedTasks = sortTasks(data.tasks.filter((task) => task.origin === "shared"));

  return (
    <PageMain>
      <PageHeader title="クラス" description="クラスの情報をみんなで共有" />
      <main className="mx-auto max-w-md space-y-6 px-5 pt-5">
        <section className="rounded-2xl bg-primary p-5 text-primary-foreground shadow-card">
          <div className="flex items-center gap-3">
            <div className="grid size-12 place-items-center rounded-2xl bg-primary-foreground/15">
              <School className="size-6" />
            </div>
            <div>
              <p className="text-xs opacity-80">サンプルクラス</p>
              <h2 className="mt-0.5 text-xl font-bold">2年B組</h2>
            </div>
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-xs opacity-90"><Users className="size-4" />32人・クラス共有の表示例</p>
        </section>

        <section className="grid grid-cols-2 gap-3" aria-label="クラスの参加と作成">
          <details className="group rounded-2xl bg-card p-4 shadow-card">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-sm font-bold">
              <span className="flex items-center gap-2"><UserPlus className="size-4 text-primary" />参加する</span>
              <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
            </summary>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">クラスコードで参加する機能を準備中です。現在は参加できません。</p>
          </details>
          <details className="group rounded-2xl bg-card p-4 shadow-card">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-sm font-bold">
              <span className="flex items-center gap-2"><School className="size-4 text-primary" />作成する</span>
              <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
            </summary>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">新しいクラスの作成は準備中です。現在はサンプルクラスのみ表示しています。</p>
          </details>
        </section>

        <section>
          <div className="mb-3 flex items-center gap-2">
            <Megaphone className="size-4 text-primary" />
            <h2 className="text-base font-bold">クラスのお知らせ</h2>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">サンプル</span>
          </div>
          <div className="rounded-2xl bg-card p-4 shadow-card">
            <p className="text-xs font-bold text-primary">担任・山田先生</p>
            <h3 className="mt-1 text-sm font-bold">明日の文化祭準備について</h3>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">放課後は各クラスで文化祭の準備を行います。養生用の新聞紙を持っている人は持参してください。</p>
            <p className="mt-3 text-[11px] text-muted-foreground">本日 8:10</p>
          </div>
        </section>

        <section>
          <div className="mb-3 flex items-center gap-2">
            <BookOpen className="size-4 text-primary" />
            <h2 className="text-base font-bold">クラスの共有課題</h2>
          </div>
          {sharedTasks.length > 0 ? (
            <div className="space-y-3">
              {sharedTasks.map((task) => <TaskItem key={task.id} task={task} today={today} />)}
            </div>
          ) : (
            <EmptyState icon={BookOpen} title="共有課題はありません" description="クラスで課題が共有されると、ここに表示されます。" />
          )}
        </section>
      </main>
    </PageMain>
  );
}
