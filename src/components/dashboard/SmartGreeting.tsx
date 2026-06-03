'use client';

import { useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, Sparkles } from 'lucide-react';

const arabicDays = [
  'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت',
];

const arabicMonths = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

function getGreetingKey(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

const greetingData: Record<string, { text: string; subtext: string }> = {
  morning: {
    text: 'صباح النشاط والإنتاجية',
    subtext: 'جاهز لأصعب مهمة؟ ابدأ يومك بطاقة إيجابية',
  },
  afternoon: {
    text: 'مرحبًا في ذروة الإنتاج',
    subtext: 'استمر في التركيز، أنت في أحسن أوقاتك',
  },
  evening: {
    text: 'مساء الإبداع والهدوء',
    subtext: 'وقت مثالي للعمل العميق والتركيز',
  },
  night: {
    text: 'وقت الراحة والاستعداد',
    subtext: 'استعد ليوم جديد مليء بالإنجازات',
  },
};

function getFormattedDate(): string {
  const now = new Date();
  const day = arabicDays[now.getDay()];
  const date = now.getDate();
  const month = arabicMonths[now.getMonth()];
  const year = now.getFullYear();
  return `${day}، ${date} ${month} ${year}`;
}

// ---------------------------------------------------------------------------
// Module-level cached snapshot — the ONLY place the snapshot object is created.
// It is frozen and only replaced when the greeting key or date string actually
// changes, so `useSyncExternalStore` never receives a new reference spuriously.
// ---------------------------------------------------------------------------
interface TimeSnapshot {
  greeting: { text: string; subtext: string };
  date: string;
}

let cachedSnapshot: TimeSnapshot | null = null;
let cachedKey = '';

function computeSnapshot(): TimeSnapshot {
  const key = getGreetingKey() + '|' + getFormattedDate();
  if (key === cachedKey && cachedSnapshot) return cachedSnapshot;
  cachedKey = key;
  cachedSnapshot = Object.freeze({
    greeting: greetingData[getGreetingKey()],
    date: getFormattedDate(),
  });
  return cachedSnapshot;
}

function getTimeSnapshot(): TimeSnapshot {
  return computeSnapshot();
}

function getTimeServerSnapshot(): TimeSnapshot {
  return computeSnapshot();
}

// ---------------------------------------------------------------------------
// External store for time-based updates (fires every minute)
// ---------------------------------------------------------------------------
let timeListeners: Array<() => void> = [];

function subscribeToTime(cb: () => void): () => void {
  timeListeners.push(cb);
  const interval = setInterval(() => {
    timeListeners.forEach((listener) => listener());
  }, 60000);
  return () => {
    clearInterval(interval);
    timeListeners = timeListeners.filter((l) => l !== cb);
  };
}

// ---------------------------------------------------------------------------
// Hydration guard (SSR-safe boolean)
// ---------------------------------------------------------------------------
const mountedStore = {
  subscribe: (cb: () => void) => { cb(); return () => {}; },
  getSnapshot: () => true,
  getServerSnapshot: () => false,
};

export default function SmartGreeting() {
  const mounted = useSyncExternalStore(mountedStore.subscribe, mountedStore.getSnapshot, mountedStore.getServerSnapshot);

  // getTimeSnapshot returns the *same frozen object* as long as the greeting
  // period and date string haven't changed, so React never re-renders in a loop.
  const { greeting, date } = useSyncExternalStore(
    subscribeToTime,
    getTimeSnapshot,
    getTimeServerSnapshot,
  );

  if (!mounted) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent border border-amber-500/20 p-6 md:p-8"
    >
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl" />

      <div className="relative z-10">
        <div className="flex items-center gap-2 text-amber-500 mb-2">
          <Sparkles className="w-5 h-5" />
          <span className="text-sm font-medium">مرحبًا بك</span>
        </div>

        <motion.h1
          key={greeting.text}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl md:text-3xl font-bold mb-2 bg-gradient-to-l from-amber-400 to-orange-500 bg-clip-text text-transparent"
        >
          {greeting.text}
        </motion.h1>

        <p className="text-muted-foreground text-sm md:text-base mb-4">
          {greeting.subtext}
        </p>

        <div className="flex items-center gap-2 text-muted-foreground">
          <CalendarDays className="w-4 h-4" />
          <span className="text-sm font-medium">{date}</span>
        </div>
      </div>
    </motion.div>
  );
}
