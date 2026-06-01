'use client';

import { useStore } from '@/store/useStore';
import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Play,
  Pause,
  RotateCcw,
  Timer,
  HeartCrack,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

// Pomodoro Timer Component
function PomodoroTimer() {
  const { pomodoro, setPomodoro } = useStore();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (pomodoro.isRunning) {
      intervalRef.current = setInterval(() => {
        setPomodoro({ timeLeft: pomodoro.timeLeft - 1 });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    if (pomodoro.timeLeft <= 0 && pomodoro.isRunning) {
      setPomodoro({ isRunning: false });
      if (pomodoro.mode === 'work') {
        setPomodoro({ mode: 'break', timeLeft: 5 * 60 });
      } else {
        setPomodoro({ mode: 'work', timeLeft: 25 * 60 });
      }
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [pomodoro.isRunning, pomodoro.timeLeft, pomodoro.mode, setPomodoro]);

  const minutes = Math.floor(pomodoro.timeLeft / 60);
  const seconds = pomodoro.timeLeft % 60;
  const totalTime = pomodoro.mode === 'work' ? 25 * 60 : 5 * 60;
  const progress = ((totalTime - pomodoro.timeLeft) / totalTime) * 100;

  const toggleTimer = () => {
    setPomodoro({ isRunning: !pomodoro.isRunning });
  };

  const resetTimer = () => {
    setPomodoro({
      isRunning: false,
      timeLeft: pomodoro.mode === 'work' ? 25 * 60 : 5 * 60,
    });
  };

  const switchMode = () => {
    const newMode = pomodoro.mode === 'work' ? 'break' : 'work';
    setPomodoro({
      mode: newMode,
      timeLeft: newMode === 'work' ? 25 * 60 : 5 * 60,
      isRunning: false,
    });
  };

  return (
    <Card className="border-border/50 bg-gradient-to-br from-orange-500/5 to-red-500/5">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Timer className="w-5 h-5 text-orange-400" />
          مؤقت التركيز
          <Badge
            variant="secondary"
            className={cn(
              'text-xs',
              pomodoro.mode === 'work' ? 'bg-orange-500/10 text-orange-400' : 'bg-emerald-500/10 text-emerald-400'
            )}
          >
            {pomodoro.mode === 'work' ? 'عمل' : 'استراحة'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6">
        {/* Circular Timer */}
        <div className="relative w-48 h-48">
          <svg className="w-48 h-48 -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="currentColor"
              className="text-muted/30"
              strokeWidth="6"
            />
            <motion.circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke={pomodoro.mode === 'work' ? '#f59e0b' : '#10b981'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 45}`}
              strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress / 100)}`}
              animate={{
                strokeDashoffset: 2 * Math.PI * 45 * (1 - progress / 100),
              }}
              transition={{ duration: 0.5, ease: 'linear' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-bold font-mono tabular-nums">
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
            <span className="text-xs text-muted-foreground mt-1">
              {pomodoro.mode === 'work' ? 'عمل عميق' : 'استراحة قصيرة'}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={resetTimer}
            className="rounded-full"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
          <Button
            size="lg"
            onClick={toggleTimer}
            className={cn(
              'rounded-full px-8 shadow-lg',
              pomodoro.mode === 'work'
                ? 'bg-gradient-to-l from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 shadow-amber-500/25'
                : 'bg-gradient-to-l from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 shadow-emerald-500/25'
            )}
          >
            {pomodoro.isRunning ? (
              <>
                <Pause className="w-5 h-5 ml-2" />
                إيقاف
              </>
            ) : (
              <>
                <Play className="w-5 h-5 ml-2" />
                {pomodoro.timeLeft === (pomodoro.mode === 'work' ? 25 * 60 : 5 * 60)
                  ? 'بدء التركيز'
                  : 'استئناف'}
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={switchMode}
            className="rounded-full text-xs"
          >
            <Timer className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Habit Breaker Component
function HabitBreaker() {
  const { habits, addHabit, resetHabit, deleteHabit } = useStore();
  const breakerHabits = habits.filter((h) => h.type === 'breaker');
  const [newName, setNewName] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const calculateTimeSince = (startedAt: string): string => {
    const start = new Date(startedAt);
    const now = new Date();
    const diffMs = now.getTime() - start.getTime();
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    if (days > 0) return `${days} يوم و ${hours} ساعة`;
    if (hours > 0) return `${hours} ساعة`;
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${minutes} دقيقة`;
  };

  const handleAdd = () => {
    if (newName.trim()) {
      addHabit(newName.trim(), 'breaker', '💔');
      setNewName('');
      setDialogOpen(false);
    }
  };

  return (
    <Card className="border-border/50 bg-gradient-to-br from-red-500/5 to-pink-500/5">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <HeartCrack className="w-5 h-5 text-red-400" />
            عداد التحدي
          </CardTitle>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="text-xs">
                تحدٍ جديد
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>إضافة تحدي جديد</DialogTitle>
              </DialogHeader>
              <Input
                placeholder="مثال: الإقلاع عن السهر"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              />
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">إلغاء</Button>
                </DialogClose>
                <Button onClick={handleAdd}>إضافة</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {breakerHabits.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">
            لم تُضف أي تحدٍ بعد. أضف عادة تريد الإقلاع عنها
          </p>
        ) : (
          <div className="space-y-4">
            {breakerHabits.map((habit) => (
              <motion.div
                key={habit.id}
                layout
                className="p-4 rounded-xl bg-red-500/5 border border-red-500/10"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-sm flex items-center gap-1.5">
                    {habit.emoji} {habit.name}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteHabit(habit.id)}
                    className="text-muted-foreground h-7 w-7 p-0"
                  >
                    ✕
                  </Button>
                </div>
                <div className="flex items-center gap-2 text-sm text-emerald-400 mb-3">
                  <Clock className="w-4 h-4" />
                  صامد منذ {calculateTimeSince(habit.startedAt)}
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => resetHabit(habit.id)}
                  className="w-full text-xs"
                >
                  <AlertTriangle className="w-3.5 h-3.5 ml-1" />
                  انتكست 💔
                </Button>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Main Focus Section
export default function FocusTools() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="grid md:grid-cols-2 gap-6"
    >
      <PomodoroTimer />
      <HabitBreaker />
    </motion.div>
  );
}
