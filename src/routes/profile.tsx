import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { BookOpen, CalendarDays, CheckCircle2, RotateCcw, Settings2, UserRound } from "lucide-react";
import { useClassNote } from "@/components/class-note-provider";
import { PageHeader, PageMain } from "@/components/app-shell";
import { Switch } from "@/components/ui/switch";
import { SubjectManager } from "@/components/subject-manager";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "マイページ — ClassNote" },
      { name: "description", content: "ユーザー情報、課題と予定の件数、ClassNoteの表示設定を管理できます。" },
      { property: "og:title", content: "マイページ — ClassNote" },
      { property: "og:description", content: "プロフィールとアプリの設定をブラウザに保存して管理します。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { data, isLoaded, updateProfile, updateSettings, resetSamples } = useClassNote();
  const [name, setName] = useState("");
  const [className, setClassName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLoaded) return;
    setName(data.profile.name);
    setClassName(data.profile.className);
  }, [data.profile.className, data.profile.name, isLoaded]);

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      setError("名前を入力してください");
      return;
    }
    updateProfile({ name: name.trim(), className: className.trim() });
    setError("");
    toast.success("ユーザー情報を保存しました");
  }

  function restoreSamples() {
    if (!window.confirm("現在の課題・予定・追加教科・設定を削除し、サンプルデータに戻しますか？")) return;
    resetSamples();
    toast.success("サンプルデータに戻しました");
  }

  const completed = data.tasks.filter((task) => task.completed).length;

  return (
    <PageMain>
      <PageHeader title="マイページ" description="ユーザー情報とアプリの設定" />
      <main className="mx-auto max-w-md space-y-6 px-5 pt-5">
        <section className="rounded-2xl bg-card p-5 shadow-card">
          <div className="flex items-center gap-3">
            <div className="grid size-14 place-items-center rounded-full bg-primary-soft text-primary">
              <UserRound className="size-7" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold">{data.profile.name}</h2>
              <p className="text-sm text-muted-foreground">{data.profile.className || "クラス未設定"}</p>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-3 divide-x divide-border text-center">
            <Link to="/tasks" search={{ status: "all" }} className="px-2 py-1">
              <BookOpen className="mx-auto size-4 text-primary" />
              <p className="mt-1 text-xl font-bold">{data.tasks.length}</p>
              <p className="text-[11px] text-muted-foreground">課題</p>
            </Link>
            <div className="px-2 py-1">
              <CheckCircle2 className="mx-auto size-4 text-primary" />
              <p className="mt-1 text-xl font-bold">{completed}</p>
              <p className="text-[11px] text-muted-foreground">完了</p>
            </div>
            <Link to="/schedule" className="px-2 py-1">
              <CalendarDays className="mx-auto size-4 text-primary" />
              <p className="mt-1 text-xl font-bold">{data.events.length}</p>
              <p className="text-[11px] text-muted-foreground">予定</p>
            </Link>
          </div>
        </section>

        <section>
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold"><UserRound className="size-4 text-primary" />ユーザー情報</h2>
          <form onSubmit={saveProfile} noValidate className="rounded-2xl bg-card p-4 shadow-card">
            <label className="block text-xs font-bold">
              名前
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={40}
                className="mt-2 min-h-12 w-full rounded-xl border border-input bg-background px-3 text-base"
                placeholder="名前を入力"
              />
            </label>
            <label className="mt-4 block text-xs font-bold">
              クラス
              <input
                value={className}
                onChange={(event) => setClassName(event.target.value)}
                maxLength={40}
                className="mt-2 min-h-12 w-full rounded-xl border border-input bg-background px-3 text-base"
                placeholder="例：2年B組"
              />
            </label>
            {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
            <button type="submit" className="mt-4 min-h-11 w-full rounded-xl bg-primary text-sm font-bold text-primary-foreground">ユーザー情報を保存</button>
          </form>
        </section>

        <SubjectManager />

        <section>
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold"><Settings2 className="size-4 text-primary" />アプリの設定</h2>
          <div className="rounded-2xl bg-card p-4 shadow-card">
            <div className="flex items-center gap-4">
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold">ホームに完了した課題を表示</h3>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">今日完了した課題をホームでも確認できます。</p>
              </div>
              <Switch
                checked={data.settings.showCompletedOnHome}
                onCheckedChange={(checked) => updateSettings({ showCompletedOnHome: checked })}
                aria-label="ホームに完了した課題を表示"
              />
            </div>
          </div>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">課題、予定、教科、ユーザー情報、設定はこのブラウザに保存されます。別のスマートフォンとは同期されません。</p>
        </section>

        <section>
          <button type="button" onClick={restoreSamples} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-card text-sm font-bold text-destructive">
            <RotateCcw className="size-4" />サンプルデータに戻す
          </button>
        </section>
      </main>
    </PageMain>
  );
}
