import { QueryClient } from "@tanstack/react-query";
import {
  RouterProvider,
  createMemoryHistory,
  createRouter,
  rootRouteId,
} from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { ClassNoteProvider } from "@/components/class-note-provider";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

function renderAt(path: string) {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
    context: { queryClient: new QueryClient() },
  });

  render(
    <ClassNoteProvider>
      <RouterProvider router={router} />
    </ClassNoteProvider>,
  );
}

describe("下部ナビゲーションの選択状態", () => {
  it("絞り込み中のマイ課題も選択中にする", () => {
    renderAt("/tasks?status=all");

    expect(screen.getByRole("link", { name: "マイ課題" })).toHaveAttribute("aria-current", "page");
  });

  it("期限切れの絞り込みでもマイ課題が選択中のまま", () => {
    renderAt("/tasks?status=overdue");

    expect(screen.getByRole("link", { name: "マイ課題" })).toHaveAttribute("aria-current", "page");
  });

  it("他の画面ではマイ課題を選択中にしない", () => {
    renderAt("/shared");

    expect(screen.getByRole("link", { name: "マイ課題" })).not.toHaveAttribute("aria-current");
  });
});
