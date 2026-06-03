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

// ===== Spiritual Hub Types =====
export interface AdhkarItem {
  id: string;
  text: string;
  count: number;
  remaining: number;
  category: 'morning' | 'evening';
}

export interface QuranProgress {
  dailyGoal: number; // pages per day (20 = 1 juz)
  todayPages: number;
  lastUpdated: string;
  totalJuzCompleted: number; // out of 30
}

export interface PrayerTime {
  name: string;
  time: string;
  timestamp: number;
}

// ===== Health Dashboard Types =====
export interface WaterRecord {
  glasses: number;
  date: string;
}

export interface MealEntry {
  id: string;
  name: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  date: string;
}

export interface SleepRecord {
  bedtime: string;
  wakeTime: string;
  date: string;
  quality: number; // 1-5
}

export interface WorkoutEntry {
  id: string;
  name: string;
  type: 'gym' | 'resistance' | 'cardio' | 'stretch';
  date: string;
  duration: number; // minutes
}

// ===== Schedule/Radar Types =====
export interface ScheduleEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  type: 'family' | 'academic' | 'work' | 'personal' | 'exam';
  description: string;
}

// ===== Ambient Player Types =====
export type AmbientSound = 'lofi' | 'rain' | 'whitenoise' | 'forest' | 'cafe' | 'waves' | 'fire';

export interface AmbientState {
  currentSound: AmbientSound | null;
  isPlaying: boolean;
  volume: number; // 0-100
}

// ===== Personal CRM Types =====
export interface Contact {
  id: string;
  name: string;
  relation: 'family' | 'professional' | 'friend' | 'freelance';
  lastContact: string;
  reminderFrequency: 'weekly' | 'biweekly' | 'monthly';
  notes: string;
  phone: string;
}

// ===== Skill Tree Types =====
export interface Skill {
  id: string;
  name: string;
  category: 'web' | 'networking' | 'server' | 'tools' | 'research';
  level: number; // 0-100
  targetLevel: number; // 0-100
  notes: string;
  icon: string;
}

// Active sections
export type ActiveSection =
  | 'home'
  | 'tasks'
  | 'focus'
  | 'habits'
  | 'knowledge'
  | 'content'
  | 'finance'
  | 'freelance'
  | 'university'
  | 'servers'
  | 'notifications'
  | 'files'
  | 'integrations'
  | 'leisure'
  | 'journal'
  | 'spiritual'
  | 'health'
  | 'schedule'
  | 'ambient'
  | 'crm'
  | 'skills';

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

  // ===== Spiritual Hub =====
  adhkar: AdhkarItem[];
  setAdhkar: (items: AdhkarItem[]) => void;
  tapAdhkar: (id: string) => void;
  resetAdhkar: (category: 'morning' | 'evening') => void;
  quranProgress: QuranProgress;
  setQuranProgress: (progress: Partial<QuranProgress>) => void;
  addQuranPages: (pages: number) => void;
  prayerTimes: PrayerTime[];
  setPrayerTimes: (times: PrayerTime[]) => void;

  // ===== Health Dashboard =====
  waterRecord: WaterRecord;
  addWaterGlass: () => void;
  resetWater: () => void;
  meals: MealEntry[];
  addMeal: (name: string, type: MealEntry['type'], calories: number) => void;
  deleteMeal: (id: string) => void;
  sleepRecords: SleepRecord[];
  addSleepRecord: (record: Omit<SleepRecord, 'date'>) => void;
  workouts: WorkoutEntry[];
  addWorkout: (name: string, type: WorkoutEntry['type'], duration: number) => void;
  deleteWorkout: (id: string) => void;
  workoutStreak: number;

  // ===== Schedule/Radar =====
  scheduleEvents: ScheduleEvent[];
  addScheduleEvent: (event: Omit<ScheduleEvent, 'id'>) => void;
  deleteScheduleEvent: (id: string) => void;

  // ===== Ambient Player =====
  ambientState: AmbientState;
  setAmbientState: (state: Partial<AmbientState>) => void;

  // ===== Personal CRM =====
  contacts: Contact[];
  addContact: (contact: Omit<Contact, 'id'>) => void;
  updateContact: (id: string, updates: Partial<Contact>) => void;
  deleteContact: (id: string) => void;
  logContactTouch: (id: string) => void;

  // ===== Skill Tree =====
  skills: Skill[];
  addSkill: (skill: Omit<Skill, 'id'>) => void;
  updateSkill: (id: string, updates: Partial<Skill>) => void;
  deleteSkill: (id: string) => void;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function getTodayStr(): string {
  return new Date().toISOString().split('T')[0];
}

// Default morning adhkar
const defaultMorningAdhkar: AdhkarItem[] = [
  { id: 'm1', text: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ', count: 1, remaining: 1, category: 'morning' },
  { id: 'm2', text: 'اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ', count: 1, remaining: 1, category: 'morning' },
  { id: 'm3', text: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ', count: 1, remaining: 1, category: 'morning' },
  { id: 'm4', text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', count: 100, remaining: 100, category: 'morning' },
  { id: 'm5', text: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ', count: 10, remaining: 10, category: 'morning' },
  { id: 'm6', text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', count: 10, remaining: 10, category: 'morning' },
  { id: 'm7', text: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', count: 100, remaining: 100, category: 'morning' },
];

const defaultEveningAdhkar: AdhkarItem[] = [
  { id: 'e1', text: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ', count: 1, remaining: 1, category: 'evening' },
  { id: 'e2', text: 'اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ', count: 1, remaining: 1, category: 'evening' },
  { id: 'e3', text: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ', count: 3, remaining: 3, category: 'evening' },
  { id: 'e4', text: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ', count: 3, remaining: 3, category: 'evening' },
  { id: 'e5', text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', count: 100, remaining: 100, category: 'evening' },
  { id: 'e6', text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', count: 10, remaining: 10, category: 'evening' },
  { id: 'e7', text: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', count: 100, remaining: 100, category: 'evening' },
];

export const useStore = create<LifeOSState>()(
  persist(
    (set, get) => ({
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

      // ===== Spiritual Hub =====
      adhkar: [...defaultMorningAdhkar, ...defaultEveningAdhkar],
      setAdhkar: (items) => set({ adhkar: items }),
      tapAdhkar: (id) =>
        set((state) => ({
          adhkar: state.adhkar.map((a) =>
            a.id === id ? { ...a, remaining: Math.max(0, a.remaining - 1) } : a
          ),
        })),
      resetAdhkar: (category) =>
        set((state) => ({
          adhkar: state.adhkar.map((a) =>
            a.category === category ? { ...a, remaining: a.count } : a
          ),
        })),
      quranProgress: { dailyGoal: 20, todayPages: 0, lastUpdated: getTodayStr(), totalJuzCompleted: 0 },
      setQuranProgress: (progress) =>
        set((state) => ({ quranProgress: { ...state.quranProgress, ...progress } })),
      addQuranPages: (pages) =>
        set((state) => {
          const today = getTodayStr();
          const isToday = state.quranProgress.lastUpdated === today;
          const newPages = isToday ? state.quranProgress.todayPages + pages : pages;
          return {
            quranProgress: {
              ...state.quranProgress,
              todayPages: newPages,
              lastUpdated: today,
              totalJuzCompleted: state.quranProgress.totalJuzCompleted + Math.floor(newPages / 20),
            },
          };
        }),
      prayerTimes: [],
      setPrayerTimes: (times) => set({ prayerTimes: times }),

      // ===== Health Dashboard =====
      waterRecord: { glasses: 0, date: getTodayStr() },
      addWaterGlass: () =>
        set((state) => {
          const today = getTodayStr();
          const isToday = state.waterRecord.date === today;
          const current = isToday ? state.waterRecord.glasses : 0;
          return {
            waterRecord: { glasses: Math.min(12, current + 1), date: today },
          };
        }),
      resetWater: () => set({ waterRecord: { glasses: 0, date: getTodayStr() } }),
      meals: [],
      addMeal: (name, type, calories) =>
        set((state) => ({
          meals: [...state.meals, { id: generateId(), name, type, calories, date: getTodayStr() }],
        })),
      deleteMeal: (id) =>
        set((state) => ({ meals: state.meals.filter((m) => m.id !== id) })),
      sleepRecords: [],
      addSleepRecord: (record) =>
        set((state) => ({
          sleepRecords: [...state.sleepRecords, { ...record, date: getTodayStr() }],
        })),
      workouts: [],
      addWorkout: (name, type, duration) =>
        set((state) => ({
          workouts: [...state.workouts, { id: generateId(), name, type, duration, date: getTodayStr() }],
        })),
      deleteWorkout: (id) =>
        set((state) => ({ workouts: state.workouts.filter((w) => w.id !== id) })),
      workoutStreak: 0,

      // ===== Schedule/Radar =====
      scheduleEvents: [],
      addScheduleEvent: (event) =>
        set((state) => ({
          scheduleEvents: [...state.scheduleEvents, { ...event, id: generateId() }],
        })),
      deleteScheduleEvent: (id) =>
        set((state) => ({ scheduleEvents: state.scheduleEvents.filter((e) => e.id !== id) })),

      // ===== Ambient Player =====
      ambientState: { currentSound: null, isPlaying: false, volume: 70 },
      setAmbientState: (newState) =>
        set((state) => ({ ambientState: { ...state.ambientState, ...newState } })),

      // ===== Personal CRM =====
      contacts: [],
      addContact: (contact) =>
        set((state) => ({
          contacts: [...state.contacts, { ...contact, id: generateId() }],
        })),
      updateContact: (id, updates) =>
        set((state) => ({
          contacts: state.contacts.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        })),
      deleteContact: (id) =>
        set((state) => ({ contacts: state.contacts.filter((c) => c.id !== id) })),
      logContactTouch: (id) =>
        set((state) => ({
          contacts: state.contacts.map((c) =>
            c.id === id ? { ...c, lastContact: new Date().toISOString() } : c
          ),
        })),

      // ===== Skill Tree =====
      skills: [],
      addSkill: (skill) =>
        set((state) => ({
          skills: [...state.skills, { ...skill, id: generateId() }],
        })),
      updateSkill: (id, updates) =>
        set((state) => ({
          skills: state.skills.map((s) => (s.id === id ? { ...s, ...updates } : s)),
        })),
      deleteSkill: (id) =>
        set((state) => ({ skills: state.skills.filter((s) => s.id !== id) })),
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
        adhkar: state.adhkar,
        quranProgress: state.quranProgress,
        waterRecord: state.waterRecord,
        meals: state.meals,
        sleepRecords: state.sleepRecords,
        workouts: state.workouts,
        workoutStreak: state.workoutStreak,
        scheduleEvents: state.scheduleEvents,
        ambientState: state.ambientState,
        contacts: state.contacts,
        skills: state.skills,
      }),
    }
  )
);
