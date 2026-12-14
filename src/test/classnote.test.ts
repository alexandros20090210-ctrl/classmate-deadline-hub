import { describe, expect, it } from "vitest";
import {
  isValidDateKey,
  sortTasks,
  taskTiming,
  validateEventInput,
  validateTaskInput,
  type Task,
} from "@/lib/classnote";

const baseTask: Task = {
  id: "task-1",
  title: "練習問題",
  subject: "数学Ⅱ",
  dueDate: "2026-12-14",
  details: "",
  completed: false,
  origin: "personal",
};

describe("課題の入力チェック", () => {
  it("課題名が空なら登録しない", () => {
    expect(validateTaskInput({ title: " ", subject: "数学Ⅱ", dueDate: "2026-12-14", details: "" })).toBe("課題名を入力してください");
  });

  it("存在しない提出期限なら登録しない", () => {
    expect(validateTaskInput({ title: "練習問題", subject: "数学Ⅱ", dueDate: "2026-02-30", details: "" })).toBe("正しい提出期限を入力してください");
  });

  it("教科が空なら登録しない", () => {
    expect(validateTaskInput({ title: "練習問題", subject: "", dueDate: "2026-12-14", details: "" })).toBe("教科を選択してください");
  });
});

describe("予定の入力チェック", () => {
  it("予定の内容が空なら登録しない", () => {
    expect(validateEventInput({ title: "", date: "2026-12-14", type: "テスト", details: "" })).toBe("予定の内容を入力してください");
  });

  it("予定も存在しない日付なら登録しない", () => {
    expect(isValidDateKey("2026-13-01")).toBe(false);
    expect(validateEventInput({ title: "小テスト", date: "2026-13-01", type: "テスト", details: "" })).toBe("正しい日付を入力してください");
  });
});

describe("期限の分類と並び順", () => {
  it("昨日は期限切れ、当日は今日、7日以内は期限が近い課題として分類する", () => {
    expect(taskTiming({ dueDate: "2026-12-13" }, "2026-12-14")).toBe("overdue");
    expect(taskTiming({ dueDate: "2026-12-14" }, "2026-12-14")).toBe("today");
    expect(taskTiming({ dueDate: "2026-12-21" }, "2026-12-14")).toBe("upcoming");
    expect(taskTiming({ dueDate: "2026-12-22" }, "2026-12-14")).toBe("later");
  });

  it("未完了を先にし、同じ状態では提出期限の早い順に並べる", () => {
    const sorted = sortTasks([
      { ...baseTask, id: "done", dueDate: "2026-12-10", completed: true },
      { ...baseTask, id: "later", dueDate: "2026-12-20" },
      { ...baseTask, id: "first", dueDate: "2026-12-14" },
    ]);
    expect(sorted.map((task) => task.id)).toEqual(["first", "later", "done"]);
  });
});
