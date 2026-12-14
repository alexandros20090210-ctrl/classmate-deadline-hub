import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createSeedData,
  type ClassNoteData,
  type EventInput,
  type Profile,
  type SchoolEvent,
  type Settings,
  type Task,
  type TaskInput,
} from "@/lib/classnote";

const STORAGE_KEY = "classnote-data-v1";

const EMPTY_DATA: ClassNoteData = {
  tasks: [],
  events: [],
  profile: { name: "ゲスト生徒", className: "" },
  settings: { showCompletedOnHome: false },
};

type EditorState =
  | { type: "task"; task?: Task }
  | { type: "event"; event?: SchoolEvent }
  | null;

type ClassNoteContextValue = {
  data: ClassNoteData;
  isLoaded: boolean;
  editor: EditorState;
  openTaskEditor: (task?: Task) => void;
  openEventEditor: (event?: SchoolEvent) => void;
  closeEditor: () => void;
  saveTask: (input: TaskInput, id?: string) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  saveEvent: (input: EventInput, id?: string) => void;
  deleteEvent: (id: string) => void;
  updateProfile: (profile: Profile) => void;
  updateSettings: (settings: Settings) => void;
  resetSamples: () => void;
};

const ClassNoteContext = createContext<ClassNoteContextValue | null>(null);

function isStoredData(value: unknown): value is ClassNoteData {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<ClassNoteData>;
  return (
    Array.isArray(candidate.tasks) &&
    Array.isArray(candidate.events) &&
    typeof candidate.profile === "object" &&
    typeof candidate.settings === "object"
  );
}

export function ClassNoteProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ClassNoteData>(EMPTY_DATA);
  const [isLoaded, setIsLoaded] = useState(false);
  const [editor, setEditor] = useState<EditorState>(null);

  useEffect(() => {
    let initial = createSeedData(new Date());
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (isStoredData(parsed)) initial = parsed;
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setData(initial);
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage can be unavailable in private browsing; the current session still works.
    }
  }, [data, isLoaded]);

  const closeEditor = useCallback(() => setEditor(null), []);

  const openTaskEditor = useCallback((task?: Task) => {
    setEditor(task ? { type: "task", task } : { type: "task" });
  }, []);

  const openEventEditor = useCallback((event?: SchoolEvent) => {
    setEditor(event ? { type: "event", event } : { type: "event" });
  }, []);

  const saveTask = useCallback((input: TaskInput, id?: string) => {
    setData((current) => {
      if (id) {
        return {
          ...current,
          tasks: current.tasks.map((task) =>
            task.id === id ? { ...task, ...input } : task,
          ),
        };
      }
      const task: Task = {
        id: crypto.randomUUID(),
        ...input,
        completed: false,
        origin: "personal",
      };
      return { ...current, tasks: [...current.tasks, task] };
    });
  }, []);

  const deleteTask = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      tasks: current.tasks.filter((task) => task.id !== id),
    }));
  }, []);

  const toggleTask = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      tasks: current.tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    }));
  }, []);

  const saveEvent = useCallback((input: EventInput, id?: string) => {
    setData((current) => {
      if (id) {
        return {
          ...current,
          events: current.events.map((event) =>
            event.id === id ? { ...event, ...input } : event,
          ),
        };
      }
      return {
        ...current,
        events: [...current.events, { id: crypto.randomUUID(), ...input }],
      };
    });
  }, []);

  const deleteEvent = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      events: current.events.filter((event) => event.id !== id),
    }));
  }, []);

  const updateProfile = useCallback((profile: Profile) => {
    setData((current) => ({ ...current, profile }));
  }, []);

  const updateSettings = useCallback((settings: Settings) => {
    setData((current) => ({ ...current, settings }));
  }, []);

  const resetSamples = useCallback(() => {
    setData(createSeedData(new Date()));
  }, []);

  const value = useMemo<ClassNoteContextValue>(
    () => ({
      data,
      isLoaded,
      editor,
      openTaskEditor,
      openEventEditor,
      closeEditor,
      saveTask,
      deleteTask,
      toggleTask,
      saveEvent,
      deleteEvent,
      updateProfile,
      updateSettings,
      resetSamples,
    }),
    [
      data,
      isLoaded,
      editor,
      openTaskEditor,
      openEventEditor,
      closeEditor,
      saveTask,
      deleteTask,
      toggleTask,
      saveEvent,
      deleteEvent,
      updateProfile,
      updateSettings,
      resetSamples,
    ],
  );

  return <ClassNoteContext.Provider value={value}>{children}</ClassNoteContext.Provider>;
}

export function useClassNote(): ClassNoteContextValue {
  const context = useContext(ClassNoteContext);
  if (!context) throw new Error("useClassNote must be used inside ClassNoteProvider");
  return context;
}
