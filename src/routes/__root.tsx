import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { isModuleLoadError, tryAutoReload } from "@/lib/module-load-error";
import { ClassNoteProvider } from "@/components/class-note-provider";
import { AppDialogs } from "@/components/app-dialogs";
import { BottomNav } from "@/components/app-shell";
import { Toaster } from "@/components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 pb-24">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold">ページが見つかりません</h2>
        <p className="mt-2 text-sm text-muted-foreground">移動または削除された可能性があります。</p>
        <div className="mt-6">
          <Link to="/" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground">
            ホームへ戻る
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const needsReload = isModuleLoadError(error);
  useEffect(() => {
    if (needsReload && tryAutoReload()) return;
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error, needsReload]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 pb-24">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">ページを読み込めませんでした</h1>
        <p className="mt-2 text-sm text-muted-foreground">{needsReload ? "画面の読み込みに失敗しました。「もう一度試す」で最新の画面を読み込み直します。保存済みの課題や予定は消えません。" : "もう一度試すか、ホームへ戻ってください。"}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              if (needsReload) {
                window.location.reload();
                return;
              }
              router.invalidate();
              reset();
            }}
            className="min-h-11 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground"
          >
            もう一度試す
          </button>
          {needsReload ? (
            <button type="button" onClick={() => window.location.assign("/")} className="inline-flex min-h-11 items-center rounded-xl border border-input bg-background px-5 text-sm font-bold">
              ホームへ戻る
            </button>
          ) : (
            <Link to="/" className="inline-flex min-h-11 items-center rounded-xl border border-input bg-background px-5 text-sm font-bold">
              ホームへ戻る
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "ClassNote" },
      { name: "description", content: "高校生向けの課題・予定共有サービス。1人でも便利。みんなで使うと、もっと便利。" },
      { name: "author", content: "ClassNote" },
      { property: "og:title", content: "ClassNote" },
      { property: "og:description", content: "高校生向けの課題・予定共有サービス。1人でも便利。みんなで使うと、もっと便利。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&display=swap" },
      { rel: "icon", href: "/favicon.png", type: "image/png", sizes: "64x64" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180" },
      { rel: "manifest", href: "/manifest.webmanifest" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <ClassNoteProvider>
        <Outlet />
        <AppDialogs />
        <BottomNav />
        <Toaster position="top-center" />
      </ClassNoteProvider>
    </QueryClientProvider>
  );
}
