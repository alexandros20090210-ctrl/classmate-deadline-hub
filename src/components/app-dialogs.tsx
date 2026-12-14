import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { useClassNote } from "@/components/class-note-provider";
import { SubjectAddFields } from "@/components/subject-manager";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  EVENT_TYPES,
  getSubjects,
  validateEventInput,
  validateTaskInput,
  type EventInput,
  type SchoolEvent,
  type Task,
  type TaskInput,
} from "@/lib/classnote";

const INPUT_CLASS =
  "mt-2 min-h-12 w-full rounded-xl border border-input bg-background px-3.5 py-3 text-base outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/20";
const LABEL_CLASS = "block text-sm font-bold";

export function AppDialogs() {
  const { editor, closeEditor } = useClassNote();
  return (
    <>
      <Dialog open={editor?.type === "task"} onOpenChange={(open) => !open && closeEditor()}>
        <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-3xl p-5">
          {editor?.type === "task" && (
            <TaskForm key={editor.task?.id ?? "new"} task={editor.task} onClose={closeEditor} />
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={editor?.type === "event"} onOpenChange={(open) => !open && closeEditor()}>
        <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-3xl p-5">
          {editor?.type === "event" && (
            <EventForm key={editor.event?.id ?? "new"} event={editor.event} onClose={closeEditor} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function TaskForm({ task, onClose }: { task: Task | undefined; onClose: () => void }) {
  const { data, saveTask, deleteTask } = useClassNote();
  const [title, setTitle] = useState(task?.title ?? "");
  const [subject, setSubject] = useState(task?.subject ?? "");
  const [dueDate, setDueDate] = useState(task?.dueDate ?? "");
  const [details, setDetails] = useState(task?.details ?? "");
  const [error, setError] = useState("");
  const [isAddingSubject, setIsAddingSubject] = useState(false);
  const subjectOptions = getSubjects(data.customSubjects);
  if (task?.subject && !subjectOptions.includes(task.subject)) subjectOptions.push(task.subject);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input: TaskInput = {
      title: title.trim(),
      subject,
      dueDate,
      details: details.trim(),
    };
    const validationError = validateTaskInput(input);
    if (validationError) {
      setError(validationError);
      return;
    }
    saveTask(input, task?.id);
    toast.success(task ? "課題を更新しました" : "課題を追加しました");
    onClose();
  }

  function handleDelete() {
    if (!task || !window.confirm(`「${task.title}」を削除しますか？`)) return;
    deleteTask(task.id);
    toast.success("課題を削除しました");
    onClose();
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <DialogHeader className="text-left">
        <DialogTitle>{task ? "課題を編集" : "課題を追加"}</DialogTitle>
        <DialogDescription>提出期限と内容を登録しましょう。</DialogDescription>
      </DialogHeader>
      <div className="mt-5 space-y-4">
        <label className={LABEL_CLASS}>
          課題名 <span className="text-destructive">必須</span>
          <input
            className={INPUT_CLASS}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="例：教科書 p.82 練習問題"
            maxLength={100}
            autoFocus
            required
          />
        </label>
        <label className={LABEL_CLASS}>
          教科 <span className="text-destructive">必須</span>
          <select
            className={INPUT_CLASS}
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            required
          >
            <option value="">教科を選択</option>
            {subjectOptions.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => setIsAddingSubject((current) => !current)}
          className="flex min-h-11 items-center gap-1 text-sm font-bold text-primary"
        >
          <Plus className="size-4" />教科を追加
        </button>
        {isAddingSubject && (
          <SubjectAddFields
            onAdded={(name) => {
              setSubject(name);
              setIsAddingSubject(false);
            }}
            onCancel={() => setIsAddingSubject(false)}
          />
        )}
        <label className={LABEL_CLASS}>
          提出期限 <span className="text-destructive">必須</span>
          <input
            type="date"
            className={INPUT_CLASS}
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            required
          />
        </label>
        <label className={LABEL_CLASS}>
          詳細 <span className="font-normal text-muted-foreground">任意</span>
          <textarea
            className={`${INPUT_CLASS} min-h-24 resize-y`}
            value={details}
            onChange={(event) => setDetails(event.target.value)}
            placeholder="ページ数や持ち物など"
            maxLength={1000}
          />
        </label>
        {error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      </div>
      <div className="mt-6 flex gap-3">
        {task && (
          <button
            type="button"
            onClick={handleDelete}
            aria-label="課題を削除"
            className="grid size-12 shrink-0 place-items-center rounded-xl border border-destructive/30 text-destructive"
          >
            <Trash2 className="size-5" />
          </button>
        )}
        <button
          type="submit"
          className="min-h-12 flex-1 rounded-xl bg-primary px-5 font-bold text-primary-foreground active:scale-[0.99]"
        >
          {task ? "変更を保存" : "課題を追加"}
        </button>
      </div>
    </form>
  );
}

function EventForm({ event, onClose }: { event: SchoolEvent | undefined; onClose: () => void }) {
  const { saveEvent, deleteEvent } = useClassNote();
  const [title, setTitle] = useState(event?.title ?? "");
  const [date, setDate] = useState(event?.date ?? "");
  const [type, setType] = useState<EventInput["type"]>(event?.type ?? "テスト");
  const [details, setDetails] = useState(event?.details ?? "");
  const [error, setError] = useState("");

  function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    const input: EventInput = { title: title.trim(), date, type, details: details.trim() };
    const validationError = validateEventInput(input);
    if (validationError) {
      setError(validationError);
      return;
    }
    saveEvent(input, event?.id);
    toast.success(event ? "予定を更新しました" : "予定を追加しました");
    onClose();
  }

  function handleDelete() {
    if (!event || !window.confirm(`「${event.title}」を削除しますか？`)) return;
    deleteEvent(event.id);
    toast.success("予定を削除しました");
    onClose();
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <DialogHeader className="text-left">
        <DialogTitle>{event ? "予定を編集" : "予定を追加"}</DialogTitle>
        <DialogDescription>テストや学校行事を課題と分けて管理できます。</DialogDescription>
      </DialogHeader>
      <div className="mt-5 space-y-4">
        <label className={LABEL_CLASS}>
          予定の内容 <span className="text-destructive">必須</span>
          <input
            className={INPUT_CLASS}
            value={title}
            onChange={(inputEvent) => setTitle(inputEvent.target.value)}
            placeholder="例：数学Ⅱ 小テスト"
            maxLength={100}
            autoFocus
            required
          />
        </label>
        <label className={LABEL_CLASS}>
          日付 <span className="text-destructive">必須</span>
          <input
            type="date"
            className={INPUT_CLASS}
            value={date}
            onChange={(inputEvent) => setDate(inputEvent.target.value)}
            required
          />
        </label>
        <label className={LABEL_CLASS}>
          種類
          <select
            className={INPUT_CLASS}
            value={type}
            onChange={(inputEvent) => setType(inputEvent.target.value as EventInput["type"])}
          >
            {EVENT_TYPES.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className={LABEL_CLASS}>
          詳細 <span className="font-normal text-muted-foreground">任意</span>
          <textarea
            className={`${INPUT_CLASS} min-h-24 resize-y`}
            value={details}
            onChange={(inputEvent) => setDetails(inputEvent.target.value)}
            placeholder="場所や持ち物など"
            maxLength={1000}
          />
        </label>
        {error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      </div>
      <div className="mt-6 flex gap-3">
        {event && (
          <button
            type="button"
            onClick={handleDelete}
            aria-label="予定を削除"
            className="grid size-12 shrink-0 place-items-center rounded-xl border border-destructive/30 text-destructive"
          >
            <Trash2 className="size-5" />
          </button>
        )}
        <button
          type="submit"
          className="min-h-12 flex-1 rounded-xl bg-primary px-5 font-bold text-primary-foreground active:scale-[0.99]"
        >
          {event ? "変更を保存" : "予定を追加"}
        </button>
      </div>
    </form>
  );
}
