'use client';

import { useStore } from '@/store/useStore';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Plus, Trash2, Trophy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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

const habitEmojis = ['📖', '🏃', '💪', '🧘', '🎯', '✍️', '🎨', '🎵', '💧', '🥗'];

function getStreakColor(streak: number): string {
  if (streak >= 30) return 'from-yellow-500 to-amber-600';
  if (streak >= 14) return 'from-orange-500 to-red-500';
  if (streak >= 7) return 'from-purple-500 to-pink-500';
  if (streak >= 3) return 'from-emerald-500 to-teal-500';
  return 'from-sky-500 to-blue-500';
}

function getStreakLabel(streak: number): string {
  if (streak >= 30) return 'أسطوري 🔥🔥';
  if (streak >= 14) return 'متميز ⭐';
  if (streak >= 7) return 'رائع 🌟';
  if (streak >= 3) return 'جيد 👍';
  return 'ابدأ الاستمرار 💪';
}

export default function HabitStreaks() {
  const { habits, addHabit, completeHabit, deleteHabit } = useStore();
  const positiveHabits = habits.filter((h) => h.type === 'positive');
  const [newName, setNewName] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('📖');
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleAdd = () => {
    if (newName.trim()) {
      addHabit(newName.trim(), 'positive', selectedEmoji);
      setNewName('');
      setSelectedEmoji('📖');
      setDialogOpen(false);
    }
  };

  const canCompleteToday = (habit: typeof positiveHabits[0]): boolean => {
    if (!habit.lastCompletedAt) return true;
    const last = new Date(habit.lastCompletedAt);
    const now = new Date();
    return (
      last.getDate() !== now.getDate() ||
      last.getMonth() !== now.getMonth() ||
      last.getFullYear() !== now.getFullYear()
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              متتبع العادات الإيجابية
              <Badge variant="secondary" className="text-xs">
                {positiveHabits.length} عادة
              </Badge>
            </CardTitle>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="text-xs">
                  <Plus className="w-3.5 h-3.5 ml-1" />
                  عادة جديدة
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>إضافة عادة إيجابية</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Input
                    placeholder="مثال: قراءة كتاب 30 دقيقة"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                  />
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">اختر رمزًا:</p>
                    <div className="flex flex-wrap gap-2">
                      {habitEmojis.map((emoji) => (
                        <button
                          key={emoji}
                          onClick={() => setSelectedEmoji(emoji)}
                          className={cn(
                            'w-10 h-10 rounded-lg text-lg flex items-center justify-center transition-all',
                            selectedEmoji === emoji
                              ? 'bg-primary text-primary-foreground scale-110'
                              : 'bg-muted hover:bg-accent'
                          )}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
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
          {positiveHabits.length === 0 ? (
            <div className="text-center py-12">
              <Flame className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                لم تُضف أي عادة بعد. ابدأ ببناء روتين إيجابي!
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence mode="popLayout">
                {positiveHabits.map((habit) => {
                  const canComplete = canCompleteToday(habit);
                  return (
                    <motion.div
                      key={habit.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2 }}
                      className="group relative overflow-hidden rounded-xl border border-border/50 bg-card/50 p-4 hover:shadow-md transition-shadow"
                    >
                      {/* Streak gradient background */}
                      {habit.streak > 0 && (
                        <div
                          className={cn(
                            'absolute inset-0 bg-gradient-to-br opacity-5',
                            getStreakColor(habit.streak)
                          )}
                        />
                      )}

                      <div className="relative z-10">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-2xl">{habit.emoji}</span>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteHabit(habit.id)}
                              className="h-7 w-7 p-0 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>

                        <h3 className="font-medium text-sm mb-2">{habit.name}</h3>

                        {/* Streak Display */}
                        <div className="flex items-center gap-2 mb-3">
                          <div
                            className={cn(
                              'flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold bg-gradient-to-l text-white',
                              getStreakColor(habit.streak)
                            )}
                          >
                            <Flame className="w-3 h-3" />
                            {habit.streak}
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {getStreakLabel(habit.streak)}
                          </span>
                        </div>

                        {/* Complete Button */}
                        <Button
                          size="sm"
                          onClick={() => canComplete && completeHabit(habit.id)}
                          disabled={!canComplete}
                          className={cn(
                            'w-full text-xs transition-all',
                            canComplete
                              ? 'bg-gradient-to-l from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700'
                              : 'bg-muted text-muted-foreground'
                          )}
                        >
                          <Check className="w-3.5 h-3.5 ml-1" />
                          {canComplete ? 'تم اليوم ✓' : 'تم إنجازها اليوم 🎉'}
                        </Button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
