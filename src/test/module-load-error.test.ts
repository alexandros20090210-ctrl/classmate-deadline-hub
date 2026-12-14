import { describe, expect, it } from "vitest";
import { isModuleLoadError } from "@/lib/module-load-error";

describe("画面ファイルの読み込み失敗からの復旧", () => {
  it.each([
    "Importing a module script failed.",
    "Importing binding name 'J' is not found.",
    "Failed to fetch dynamically imported module: /assets/home.js",
    "error loading dynamically imported module: /assets/home.js",
    "Loading chunk home failed.",
  ])("%s は画面全体の再読み込みが必要", (message) => {
    expect(isModuleLoadError(new Error(message))).toBe(true);
  });

  it("通常の処理エラーは従来の再試行を使う", () => {
    expect(isModuleLoadError(new Error("入力内容を確認してください"))).toBe(false);
    expect(isModuleLoadError(new Error("matchesTaskStatus is not a function"))).toBe(false);
    expect(isModuleLoadError(undefined)).toBe(false);
  });
});