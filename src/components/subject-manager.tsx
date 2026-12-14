import { useState, type KeyboardEvent } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useClassNote } from "@/components/class-note-provider";
import { getSubjects, validateSubjectName } from "@/lib/classnote";

export function SubjectAddFields({
  onAdded,
  onCancel,
}: {
  onAdded: (name: string) => void;
  onCancel?: () => void;
}) {
  const { data, addSubject } = useClassNote();
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function add() {
    const validationError = validateSubjectName(name, data.customSubjects);
    if (validationError) {
      setError(validationError);
      return;
    }
    const trimmed = name.trim();
    addSubject(trimmed);
    setName("");
    setError("");
    toast.success(`教科「${trimmed}」を追加しました`);
    onAdded(trimmed);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    add();
  }

  return (
    <div className="rounded-xl bg-primary-soft p-3">
      <label className="block text-xs font-bold text-foreground">
        新しい教科名
        <input
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError("");
          }}
          onKeyDown={handleKeyDown}
          maxLength={40}
          autoFocus
          placeholder="例：古典探究"
          className="mt-2 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-base font-medium"
        />
      </label>
      {error && <p role="alert" className="mt-2 text-xs text-destructive">{error}</p>}
      <div className="mt-3 flex gap-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className="min-h-11 flex-1 rounded-xl bg-card px-3 text-sm font-bold">
            キャンセル
          </button>
        )}
        <button type="button" onClick={add} className="min-h-11 flex-1 rounded-xl bg-primary px-3 text-sm font-bold text-primary-foreground">
          教科を登録
        </button>
      </div>
    </div>
  );
}

export function SubjectManager() {
  const { data, renameSubject, deleteSubject } = useClassNote();
  const [isAdding, setIsAdding] = useState(false);
  const [editingSubject, setEditingSubject] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editError, setEditError] = useState("");
  const subjects = getSubjects(data.customSubjects);

  function startEditing(subject: string) {
    setEditingSubject(subject);
    setEditName(subject);
    setEditError("");
  }

  function saveRename() {
    if (!editingSubject) return;
    const otherSubjects = data.customSubjects.filter((name) => name !== editingSubject);
    const validationError = validateSubjectName(editName, otherSubjects);
    if (validationError) {
      setEditError(validationError);
      return;
    }
    const nextName = editName.trim();
    renameSubject(editingSubject, nextName);
    toast.success(`教科名を「${nextName}」に変更しました`);
    setEditingSubject(null);
    setEditError("");
  }

  function confirmDelete(subject: string) {
    const usedCount = data.tasks.filter((task) => task.subject === subject).length;
    const message = usedCount > 0
      ? `「${subject}」を削除しますか？\n使用中の${usedCount}件の課題には教科名を残し、新しい課題の教科選択からだけ削除します。`
      : `「${subject}」を削除しますか？`;
    if (!window.confirm(message)) return;
    deleteSubject(subject);
    toast.success(`教科「${subject}」を削除しました`);
  }

  return (
    <section aria-labelledby="subject-manager-heading">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 id="subject-manager-heading" className="text-base font-bold">教科の管理</h2>
          <p className="mt-1 text-xs text-muted-foreground">基本教科に、自分の教科を追加できます。</p>
        </div>
        <button
          type="button"
          onClick={() => setIsAdding((current) => !current)}
          className="flex min-h-11 shrink-0 items-center gap-1 rounded-xl bg-primary px-3 text-xs font-bold text-primary-foreground"
        >
          <Plus className="size-4" />教科を追加
        </button>
      </div>
      <div className="rounded-2xl bg-card p-4 shadow-card">
        {isAdding && (
          <div className="mb-4">
            <SubjectAddFields onAdded={() => setIsAdding(false)} onCancel={() => setIsAdding(false)} />
          </div>
        )}
        <ul className="divide-y divide-border" aria-label="登録済みの教科">
          {subjects.map((subject) => {
            const isCustom = data.customSubjects.includes(subject);
            const isEditing = editingSubject === subject;
            return (
              <li key={subject} className="py-3 first:pt-0 last:pb-0">
                {isEditing ? (
                  <div>
                    <div className="flex items-center gap-2">
                      <input
                        value={editName}
                        onChange={(event) => {
                          setEditName(event.target.value);
                          setEditError("");
                        }}
                        maxLength={40}
                        aria-label={`${subject}の新しい教科名`}
                        className="min-h-11 min-w-0 flex-1 rounded-xl border border-input bg-background px-3 text-base"
                      />
                      <button type="button" onClick={saveRename} aria-label="教科名を保存" className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
                        <Check className="size-4" />
                      </button>
                      <button type="button" onClick={() => setEditingSubject(null)} aria-label="教科名の変更をキャンセル" className="grid size-11 shrink-0 place-items-center rounded-xl bg-muted">
                        <X className="size-4" />
                      </button>
                    </div>
                    {editError && <p role="alert" className="mt-2 text-xs text-destructive">{editError}</p>}
                  </div>
                ) : (
                  <div className="flex min-h-11 items-center gap-2">
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{subject}</span>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">{isCustom ? "自分で追加" : "基本"}</span>
                    {isCustom && (
                      <>
                        <button type="button" onClick={() => startEditing(subject)} aria-label={`${subject}を編集`} className="grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
                          <Pencil className="size-4" />
                        </button>
                        <button type="button" onClick={() => confirmDelete(subject)} aria-label={`${subject}を削除`} className="grid size-11 shrink-0 place-items-center rounded-full text-destructive hover:bg-destructive/10">
                          <Trash2 className="size-4" />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
