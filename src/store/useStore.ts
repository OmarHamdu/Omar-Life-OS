import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Types
export type TaskPath = 'backend' | 'frontend' | 'design' | 'study';
export type ContentStage = 'idea' | 'script' | 'filming' | 'editing' | 'published';

export interface Task {
  id: string;
  title: string;
  path: TaskPath;
  completed: boolean;
  isDailyPlan: boolean;
  createdAt: string;
}

export interface Habit {
  id: string;
  name: string;
  type: 'positive' | 'breaker';
  streak: number;
  lastCompletedAt: string | null;
  startedAt: string;
  emoji: string;
}

export interface Snippet {
  id: string;
  title: string;
  code: string;
  language: string;
  createdAt: string;
}

export interface Link {
  id: string;
  title: string;
  url: string;
  category: string;
  createdAt: string;
}

export interface ContentItem {
  id: string;
  title: string;
  description: string;
  stage: ContentStage;
  createdAt: string;
}

// Finance types (synced with DB)
export interface FinanceRecord {
  id: string;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  description: string;
  date: string;
  createdAt: string;
}

export interface SavingGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  emoji: string;
  deadline: string | null;
  createdAt: string;
}

// Server monitor types
export interface ServerMonitor {
  id: string;
  name: string;
  host: string;
  port: number;
  protocol: string;
  status: 'online' | 'offline' | 'unknown';
  lastCheck: string | null;
  uptime: number;
}

// File types
export interface UploadedFile {
  id: string;
  filename: string;
  filepath: string;
  mimetype: string;
  size: number;
  category: string;
  createdAt: string;
}

// Notification config
export interface NotificationConfig {
  id: string;
  type: string;
  enabled: boolean;
  config: string;
}

// Integration config
export interface IntegrationConfig {
  id: string;
  platform: string;
  enabled: boolean;
  config: string;
}

// Auth
export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
}

export type ActiveSection =
  | 'home'
  | 'tasks'
  | 'focus'
  | 'habits'
  | 'knowledge'
  | 'content'
  | 'finance'
  | 'servers'
  | 'notifications'
  | 'files'
  | 'integrations'
  | 'freelance'
  | 'university'
  | 'leisure'
  | 'journal';

interface PomodoroState {
  isRunning: boolean;
  timeLeft: number;
  mode: 'work' | 'break';
}

interface LifeOSState {
  // Auth
  user: AuthUser | null;
  token: string | null;
  setAuth: (user: AuthUser, token: string) => void;
  logout: () => void;

  // Navigation
  activeSection: ActiveSection;
  setActiveSection: (section: ActiveSection) => void;

  // Tasks
  tasks: Task[];
  addTask: (title: string, path: TaskPath, isDailyPlan?: boolean) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  addToDailyPlan: (id: string) => void;
  removeFromDailyPlan: (id: string) => void;

  // Habits
  habits: Habit[];
  addHabit: (name: string, type: 'positive' | 'breaker', emoji: string) => void;
  completeHabit: (id: string) => void;
  resetHabit: (id: string) => void;
  deleteHabit: (id: string) => void;

  // Snippets
  snippets: Snippet[];
  addSnippet: (title: string, code: string, language: string) => void;
  deleteSnippet: (id: string) => void;

  // Links
  links: Link[];
  addLink: (title: string, url: string, category: string) => void;
  deleteLink: (id: string) => void;

  // Content
  contentItems: ContentItem[];
  addContentItem: (title: string, description: string, stage: ContentStage) => void;
  updateContentStage: (id: string, stage: ContentStage) => void;
  deleteContentItem: (id: string) => void;

  // Pomodoro
  pomodoro: PomodoroState;
  setPomodoro: (state: Partial<PomodoroState>) => void;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export const useStore = create<LifeOSState>()(
  persist(
    (set) => ({
      // Auth
      user: null,
      token: null,
      setAuth: (user, token) => set({ user, token }),
      logout: () => set({ user: null, token: null }),

      // Navigation
      activeSection: 'home',
      setActiveSection: (section) => set({ activeSection: section }),

      // Tasks
      tasks: [],
      addTask: (title, path, isDailyPlan = false) =>
        set((state) => ({
          tasks: [
            ...state.tasks,
            { id: generateId(), title, path, completed: false, isDailyPlan, createdAt: new Date().toISOString() },
          ],
        })),
      toggleTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
        })),
      deleteTask: (id) =>
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),
      addToDailyPlan: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, isDailyPlan: true } : t)),
        })),
      removeFromDailyPlan: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, isDailyPlan: false } : t)),
        })),

      // Habits
      habits: [],
      addHabit: (name, type, emoji) =>
        set((state) => ({
          habits: [
            ...state.habits,
            { id: generateId(), name, type, streak: 0, lastCompletedAt: null, startedAt: new Date().toISOString(), emoji },
          ],
        })),
      completeHabit: (id) =>
        set((state) => ({
          habits: state.habits.map((h) =>
            h.id === id ? { ...h, streak: h.streak + 1, lastCompletedAt: new Date().toISOString() } : h
          ),
        })),
      resetHabit: (id) =>
        set((state) => ({
          habits: state.habits.map((h) =>
            h.id === id ? { ...h, streak: 0, lastCompletedAt: null, startedAt: new Date().toISOString() } : h
          ),
        })),
      deleteHabit: (id) =>
        set((state) => ({ habits: state.habits.filter((h) => h.id !== id) })),

      // Snippets
      snippets: [],
      addSnippet: (title, code, language) =>
        set((state) => ({
          snippets: [...state.snippets, { id: generateId(), title, code, language, createdAt: new Date().toISOString() }],
        })),
      deleteSnippet: (id) =>
        set((state) => ({ snippets: state.snippets.filter((s) => s.id !== id) })),

      // Links
      links: [],
      addLink: (title, url, category) =>
        set((state) => ({
          links: [...state.links, { id: generateId(), title, url, category, createdAt: new Date().toISOString() }],
        })),
      deleteLink: (id) =>
        set((state) => ({ links: state.links.filter((l) => l.id !== id) })),

      // Content
      contentItems: [],
      addContentItem: (title, description, stage) =>
        set((state) => ({
          contentItems: [...state.contentItems, { id: generateId(), title, description, stage, createdAt: new Date().toISOString() }],
        })),
      updateContentStage: (id, stage) =>
        set((state) => ({
          contentItems: state.contentItems.map((c) => (c.id === id ? { ...c, stage } : c)),
        })),
      deleteContentItem: (id) =>
        set((state) => ({ contentItems: state.contentItems.filter((c) => c.id !== id) })),

      // Pomodoro
      pomodoro: { isRunning: false, timeLeft: 25 * 60, mode: 'work' },
      setPomodoro: (newState) =>
        set((state) => ({ pomodoro: { ...state.pomodoro, ...newState } })),
    }),
    {
      name: 'life-os-storage',
      partialize: (state) => ({
        tasks: state.tasks,
        habits: state.habits,
        snippets: state.snippets,
        links: state.links,
        contentItems: state.contentItems,
        user: state.user,
        token: state.token,
      }),
    }
  )
);
