'use client';

import { useSyncExternalStore, useCallback } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, Sparkles } from 'lucide-react';

const arabicDays = [
  'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت',
];

const arabicMonths = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

function getGreeting(): { text: string; subtext: string } {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return {
      text: 'صباح النشاط والإنتاجية',
      subtext: 'جاهز لأصعب مهمة؟ ابدأ يومك بطاقة إيجابية',
    };
  } else if (hour >= 12 && hour < 17) {
    return {
      text: 'مرحبًا في ذروة الإنتاج',
      subtext: 'استمر في التركيز، أنت في أحسن أوقاتك',
    };
  } else if (hour >= 17 && hour < 21) {
    return {
      text: 'مساء الإبداع والهدوء',
      subtext: 'وقت مثالي للعمل العميق والتركيز',
    };
  } else {
    return {
      text: 'وقت الراحة والاستعداد',
      subtext: 'استعد ليوم جديد مليء بالإنجازات',
    };
  }
}

function getFormattedDate(): string {
  const now = new Date();
  const day = arabicDays[now.getDay()];
  const date = now.getDate();
  const month = arabicMonths[now.getMonth()];
  const year = now.getFullYear();
  return `${day}، ${date} ${month} ${year}`;
}

// External store for time-based updates
let timeListeners: Array<() => void> = [];
function subscribeToTime(cb: () => void) {
  timeListeners.push(cb);
  const interval = setInterval(() => {
    timeListeners.forEach((listener) => listener());
  }, 60000);
  return () => {
    clearInterval(interval);
    timeListeners = timeListeners.filter((l) => l !== cb);
  };
}

function getTimeSnapshot() {
  return {
    greeting: getGreeting(),
    date: getFormattedDate(),
  };
}

export default function SmartGreeting() {
  const mounted = useSyncExternalStore(
    (cb) => { cb(); return () => {}; },
    () => true,
    () => false
  );

  const { greeting, date } = useSyncExternalStore(
    subscribeToTime,
    getTimeSnapshot,
    getTimeSnapshot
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
