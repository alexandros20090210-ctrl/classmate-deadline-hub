export const SUBJECTS = [
  "数学Ⅱ",
  "英語コミュ",
  "化学基礎",
  "現代文",
  "日本史",
  "物理基礎",
  "その他",
] as const;

export const EVENT_TYPES = ["テスト", "学校行事", "提出日", "その他"] as const;

export type TaskOrigin = "personal" | "shared";

export type Task = {
  id: string;
  title: string;
  subject: string;
  dueDate: string;
  details: string;
  completed: boolean;
  origin: TaskOrigin;
  sharedBy?: string;
};

export type TaskInput = Pick<Task, "title" | "subject" | "dueDate" | "details">;

export type SchoolEvent = {
  id: string;
  title: string;
  date: string;
  type: (typeof EVENT_TYPES)[number];
  details: string;
};

export type EventInput = Omit<SchoolEvent, "id">;

export type Profile = {
  name: string;
  className: string;
};

export type Settings = {
  showCompletedOnHome: boolean;
};

export type ClassNoteData = {
  tasks: Task[];
  events: SchoolEvent[];
  profile: Profile;
  settings: Settings;
  customSubjects: string[];
};

export type TaskStatusFilter = "all" | "active" | "completed" | "overdue";

export function matchesTaskStatus(
  task: Pick<Task, "completed" | "dueDate">,
  status: TaskStatusFilter,
  today: string,
): boolean {
  if (status === "all") return true;
  if (status === "active") return !task.completed;
  if (status === "completed") return task.completed;
  return !task.completed && Boolean(today) && task.dueDate < today;
}

export function getSubjects(customSubjects: string[]): string[] {
  return [...new Set([...SUBJECTS, ...customSubjects.map((name) => name.trim()).filter(Boolean)])];
}

export function validateSubjectName(name: string, customSubjects: string[]): string | null {
  const trimmed = name.trim();
  if (!trimmed) return "教科名を入力してください";
  if (trimmed.length > 40) return "教科名は40文字以内で入力してください";
  if (getSubjects(customSubjects).includes(trimmed)) return "同じ名前の教科がすでに登録されています";
  return null;
}

export function renameSubjectInData(
  data: ClassNoteData,
  previousName: string,
  nextName: string,
): ClassNoteData {
  const trimmed = nextName.trim();
  return {
    ...data,
    customSubjects: data.customSubjects.map((name) => name === previousName ? trimmed : name),
    tasks: data.tasks.map((task) => task.subject === previousName ? { ...task, subject: trimmed } : task),
  };
}

export function removeSubjectFromData(data: ClassNoteData, name: string): ClassNoteData {
  return {
    ...data,
    customSubjects: data.customSubjects.filter((subject) => subject !== name),
  };
}

export type TaskTiming = "overdue" | "today" | "upcoming" | "later";

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function dateFromKey(key: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day, 12);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function isValidDateKey(key: string): boolean {
  return dateFromKey(key) !== null;
}

export function shiftDate(key: string, days: number): string {
  const date = dateFromKey(key);
  if (!date) return key;
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

export function dayDistance(from: string, to: string): number {
  const start = dateFromKey(from);
  const end = dateFromKey(to);
  if (!start || !end) return 0;
  return Math.round((end.getTime() - start.getTime()) / 86_400_000);
}

export function formatDate(key: string, includeYear = false): string {
  const date = dateFromKey(key);
  if (!date) return "日付未設定";
  const weekday = "日月火水木金土"[date.getDay()] ?? "";
  const year = includeYear ? `${date.getFullYear()}年` : "";
  return `${year}${date.getMonth() + 1}月${date.getDate()}日（${weekday}）`;
}

export function relativeDateLabel(key: string, today: string): string {
  const distance = dayDistance(today, key);
  if (distance < 0) return "期限切れ";
  if (distance === 0) return "今日";
  if (distance === 1) return "明日";
  if (distance <= 7) return `あと${distance}日`;
  return formatDate(key);
}

export function taskTiming(task: Pick<Task, "dueDate">, today: string): TaskTiming {
  const distance = dayDistance(today, task.dueDate);
  if (distance < 0) return "overdue";
  if (distance === 0) return "today";
  if (distance <= 7) return "upcoming";
  return "later";
}

export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return a.dueDate.localeCompare(b.dueDate) || a.title.localeCompare(b.title, "ja");
  });
}

export function validateTaskInput(input: TaskInput): string | null {
  if (!input.title.trim()) return "課題名を入力してください";
  if (input.title.trim().length > 100) return "課題名は100文字以内で入力してください";
  if (!input.subject.trim()) return "教科を選択してください";
  if (!isValidDateKey(input.dueDate)) return "正しい提出期限を入力してください";
  if (input.details.length > 1000) return "詳細は1000文字以内で入力してください";
  return null;
}

export function validateEventInput(input: EventInput): string | null {
  if (!input.title.trim()) return "予定の内容を入力してください";
  if (input.title.trim().length > 100) return "予定の内容は100文字以内で入力してください";
  if (!isValidDateKey(input.date)) return "正しい日付を入力してください";
  if (!EVENT_TYPES.includes(input.type)) return "予定の種類を選択してください";
  if (input.details.length > 1000) return "詳細は1000文字以内で入力してください";
  return null;
}

export function createSeedData(now: Date): ClassNoteData {
  const today = toDateKey(now);
  return {
    tasks: [
      {
        id: "sample-math",
        subject: "数学Ⅱ",
        title: "教科書 p.82〜85 練習問題",
        dueDate: today,
        details: "練習問題の1〜4。途中式もノートに残す。",
        completed: false,
        origin: "personal",
      },
      {
        id: "sample-english",
        subject: "英語コミュ",
        title: "Lesson 6 本文の音読・和訳",
        dueDate: today,
        details: "音読は3回。和訳はノートにまとめる。",
        completed: false,
        origin: "personal",
      },
      {
        id: "sample-chemistry",
        subject: "化学基礎",
        title: "実験レポートの考察を書く",
        dueDate: today,
        details: "実験結果との違いを一文でまとめる。",
        completed: true,
        origin: "personal",
      },
      {
        id: "sample-literature",
        subject: "現代文",
        title: "「こころ」感想文 800字",
        dueDate: shiftDate(today, 1),
        details: "原稿用紙2枚分。クラス共有の課題です。",
        completed: false,
        origin: "shared",
        sharedBy: "佐藤さん",
      },
      {
        id: "sample-history",
        subject: "日本史",
        title: "第4章 まとめプリント",
        dueDate: shiftDate(today, 3),
        details: "第4章のまとめプリント裏面まで。",
        completed: false,
        origin: "personal",
      },
      {
        id: "sample-physics",
        subject: "物理基礎",
        title: "小テスト対策ワーク",
        dueDate: shiftDate(today, 5),
        details: "ワークp.30〜34。",
        completed: false,
        origin: "personal",
      },
    ],
    events: [
      {
        id: "sample-event-test",
        title: "数学Ⅱ 小テスト",
        date: shiftDate(today, 2),
        type: "テスト",
        details: "図形と方程式の範囲。2限の教室で実施。",
      },
      {
        id: "sample-event-cleaning",
        title: "文化祭の準備",
        date: shiftDate(today, 4),
        type: "学校行事",
        details: "放課後に各クラスで準備。",
      },
      {
        id: "sample-event-submit",
        title: "進路希望調査票 提出",
        date: shiftDate(today, 7),
        type: "提出日",
        details: "担任の先生へ提出。",
      },
    ],
    profile: { name: "ゲスト生徒", className: "2年B組" },
    settings: { showCompletedOnHome: false },
    customSubjects: [],
  };
}
