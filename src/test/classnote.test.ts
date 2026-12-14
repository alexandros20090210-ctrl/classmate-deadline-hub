import { describe, expect, it } from "vitest";
import {
  createSeedData,
  getSubjects,
  isValidDateKey,
  matchesTaskStatus,
  removeSubjectFromData,
  renameSubjectInData,
  sortTasks,
  taskTiming,
  validateEventInput,
  validateSubjectName,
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

describe("教科の管理", () => {
  it("基本教科を残したまま追加した教科を選択肢に含める", () => {
    expect(getSubjects(["古典探究"])).toContain("数学Ⅱ");
    expect(getSubjects(["古典探究"])).toContain("古典探究");
  });

  it("基本教科に「その他」は含めない", () => {
    expect(getSubjects([])).toEqual(["数学Ⅱ", "英語コミュ", "化学基礎", "現代文", "日本史", "物理基礎"]);
    expect(getSubjects(["古典探究"])).not.toContain("その他");
  });

  it("基本教科・追加教科と同じ名前は重複登録できない", () => {
    expect(validateSubjectName("数学Ⅱ", [])).toBe("同じ名前の教科がすでに登録されています");
    expect(validateSubjectName("古典探究", ["古典探究"])).toBe("同じ名前の教科がすでに登録されています");
  });

  it("教科名を変更すると既存課題の教科も同じ名前に更新する", () => {
    const data = {
      ...createSeedData(new Date(2026, 11, 14)),
      customSubjects: ["古典探究"],
      tasks: [{ ...baseTask, subject: "古典探究" }],
    };
    expect(renameSubjectInData(data, "古典探究", "古典学").tasks[0]?.subject).toBe("古典学");
  });

  it("教科を削除しても既存課題の教科名はそのまま残す", () => {
    const data = {
      ...createSeedData(new Date(2026, 11, 14)),
      customSubjects: ["古典探究"],
      tasks: [{ ...baseTask, subject: "古典探究" }],
    };
    const result = removeSubjectFromData(data, "古典探究");
    expect(result.customSubjects).toEqual([]);
    expect(result.tasks[0]?.subject).toBe("古典探究");
  });
});

describe("期限の分類と並び順", () => {
  it("状況の絞り込みはすべて・未完了・完了・期限切れを正しく判定する", () => {
    expect(matchesTaskStatus(baseTask, "all", "2026-12-14")).toBe(true);
    expect(matchesTaskStatus(baseTask, "active", "2026-12-14")).toBe(true);
    expect(matchesTaskStatus({ ...baseTask, completed: true }, "completed", "2026-12-14")).toBe(true);
    expect(matchesTaskStatus({ ...baseTask, dueDate: "2026-12-13" }, "overdue", "2026-12-14")).toBe(true);
    expect(matchesTaskStatus({ ...baseTask, dueDate: "2026-12-13", completed: true }, "overdue", "2026-12-14")).toBe(false);
  });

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
