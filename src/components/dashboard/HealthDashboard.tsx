'use client';

import { useStore } from '@/store/useStore';
import { motion } from 'framer-motion';
import { useState, useSyncExternalStore } from 'react';
import {
  Droplets, Utensils, Moon, Dumbbell, Plus, Trash2, Flame, CheckCircle2,
  BedDouble, Zap, Heart,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const mountedStore = {
  subscribe: (cb: () => void) => { cb(); return () => {}; },
  getSnapshot: () => true,
  getServerSnapshot: () => false,
};

const WATER_GOAL = 8;

const mealTypes = [
  { value: 'breakfast', label: 'فطور', icon: '🌅' },
  { value: 'lunch', label: 'غداء', icon: '☀️' },
  { value: 'dinner', label: 'عشاء', icon: '🌙' },
  { value: 'snack', label: 'وجبة خفيفة', icon: '🍎' },
] as const;

const workoutTypes = [
  { value: 'gym', label: 'جيم', color: 'text-orange-400 bg-orange-500/10' },
  { value: 'resistance', label: 'مقاومة', color: 'text-red-400 bg-red-500/10' },
  { value: 'cardio', label: 'كارديو', color: 'text-sky-400 bg-sky-500/10' },
  { value: 'stretch', label: 'إطالة', color: 'text-emerald-400 bg-emerald-500/10' },
] as const;

export default function HealthDashboard() {
  const {
    waterRecord, addWaterGlass, resetWater,
    meals, addMeal, deleteMeal,
    sleepRecords, addSleepRecord,
    workouts, addWorkout, deleteWorkout, workoutStreak,
  } = useStore();

  const mounted = useSyncExternalStore(mountedStore.subscribe, mountedStore.getSnapshot, mountedStore.getServerSnapshot);

  const [newMealName, setNewMealName] = useState('');
  const [newMealType, setNewMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [newMealCalories, setNewMealCalories] = useState('');
  const [newWorkoutName, setNewWorkoutName] = useState('');
  const [newWorkoutType, setNewWorkoutType] = useState<'gym' | 'resistance' | 'cardio' | 'stretch'>('gym');
  const [newWorkoutDuration, setNewWorkoutDuration] = useState('');
  const [bedtime, setBedtime] = useState('23:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [sleepQuality, setSleepQuality] = useState(3);

  const waterPercent = Math.min(100, (waterRecord.glasses / WATER_GOAL) * 100);
  const todayMeals = meals.filter((m) => m.date === new Date().toISOString().split('T')[0]);
  const todayCalories = todayMeals.reduce((sum, m) => sum + m.calories, 0);
  const todayWorkouts = workouts.filter((w) => w.date === new Date().toISOString().split('T')[0]);

  // Sleep ring calculation
  const calcSleepHours = (bed: string, wake: string) => {
    const [bh, bm] = bed.split(':').map(Number);
    const [wh, wm] = wake.split(':').map(Number);
    let diffMin = (wh * 60 + wm) - (bh * 60 + bm);
    if (diffMin < 0) diffMin += 24 * 60;
    return diffMin / 60;
  };
  const sleepHours = calcSleepHours(bedtime, wakeTime);
  const sleepGoal = 7.5;
  const sleepPercent = Math.min(100, (sleepHours / sleepGoal) * 100);

  const handleAddMeal = () => {
    if (!newMealName.trim()) return;
    const cal = parseInt(newMealCalories) || 0;
    addMeal(newMealName, newMealType, cal);
    setNewMealName('');
    setNewMealCalories('');
  };

  const handleAddWorkout = () => {
    if (!newWorkoutName.trim()) return;
    const dur = parseInt(newWorkoutDuration) || 0;
    if (dur <= 0) return;
    addWorkout(newWorkoutName, newWorkoutType, dur);
    setNewWorkoutName('');
    setNewWorkoutDuration('');
  };

  const handleLogSleep = () => {
    addSleepRecord({
      bedtime,
      wakeTime,
      quality: sleepQuality,
    });
  };

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      {/* Water Tracker */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="border-sky-500/20 bg-gradient-to-bl from-sky-500/10 via-card to-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Droplets className="w-4 h-4 text-sky-400" />
                عداد المياه
              </CardTitle>
              <Badge variant="outline" className="border-sky-500/30 text-sky-400">
                {waterRecord.glasses}/{WATER_GOAL} كوب
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 mb-3">
              <Progress value={waterPercent} className="h-3 flex-1 [&>div]:bg-gradient-to-r [&>div]:from-sky-400 [&>div]:to-blue-500" />
              <span className="text-xs font-mono text-muted-foreground">{Math.round(waterPercent)}%</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-center mb-3">
              {Array.from({ length: WATER_GOAL }).map((_, i) => (
                <motion.button
                  key={i}
                  whileTap={{ scale: 0.9 }}
                  onClick={addWaterGlass}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                    i < waterRecord.glasses
                      ? 'bg-sky-400/20 shadow-[0_0_12px_rgba(56,189,248,0.3)] border border-sky-400/40'
                      : 'bg-sky-500/5 border border-sky-500/10 hover:border-sky-500/30'
                  }`}
                >
                  <Droplets className={`w-4 h-4 ${i < waterRecord.glasses ? 'text-sky-400' : 'text-sky-500/30'}`} />
                </motion.button>
              ))}
            </div>
            <div className="flex justify-between items-center">
              <p className="text-xs text-muted-foreground">اضغط لإضافة كوب</p>
              <Button variant="ghost" size="sm" onClick={resetWater} className="text-xs text-muted-foreground">
                إعادة
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Sleep Rings */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card className="border-indigo-500/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BedDouble className="w-4 h-4 text-indigo-400" />
              متتبع النوم
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6">
              {/* Sleep Ring SVG */}
              <div className="relative w-28 h-28 shrink-0">
                <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
                  {/* Background ring */}
                  <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="8" className="text-indigo-500/10" />
                  {/* Sleep ring */}
                  <circle
                    cx="50" cy="50" r="42" fill="none"
                    stroke="url(#sleepGradient)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 42}`}
                    strokeDashoffset={`${2 * Math.PI * 42 * (1 - sleepPercent / 100)}`}
                    className="transition-all duration-700"
                  />
                  <defs>
                    <linearGradient id="sleepGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#818cf8" />
                      <stop offset="100%" stopColor="#a78bfa" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-bold text-indigo-400">{sleepHours.toFixed(1)}</span>
                  <span className="text-[10px] text-muted-foreground">ساعات</span>
                </div>
              </div>
              {/* Controls */}
              <div className="flex-1 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-muted-foreground">وقت النوم</label>
                    <Input type="time" value={bedtime} onChange={(e) => setBedtime(e.target.value)} className="h-8 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">وقت الاستيقاظ</label>
                    <Input type="time" value={wakeTime} onChange={(e) => setWakeTime(e.target.value)} className="h-8 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">جودة النوم</label>
                  <div className="flex gap-1 mt-1">
                    {[1, 2, 3, 4, 5].map((v) => (
                      <button
                        key={v}
                        onClick={() => setSleepQuality(v)}
                        className={`flex-1 h-7 rounded-lg text-xs transition-all ${
                          v <= sleepQuality
                            ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                            : 'bg-background border border-border text-muted-foreground'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
                <Button size="sm" onClick={handleLogSleep} className="w-full h-8 gap-1.5">
                  <Moon className="w-3.5 h-3.5" /> تسجيل النوم
                </Button>
              </div>
            </div>
            {sleepRecords.length > 0 && (
              <div className="mt-3 pt-3 border-t border-border/50">
                <p className="text-xs text-muted-foreground mb-2">آخر سجلات النوم</p>
                <div className="space-y-1.5">
                  {sleepRecords.slice(-3).reverse().map((r, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{r.date}</span>
                      <span>{r.bedtime} — {r.wakeTime}</span>
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, qi) => (
                          <Heart key={qi} className={`w-3 h-3 ${qi < r.quality ? 'text-indigo-400 fill-indigo-400' : 'text-muted-foreground/30'}`} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Diet & Workouts */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <Card className="border-emerald-500/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Utensils className="w-4 h-4 text-emerald-400" />
              نظام الدايت والتمارين
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="diet">
              <TabsList className="mb-3">
                <TabsTrigger value="diet" className="gap-1.5">
                  <Utensils className="w-3.5 h-3.5" /> الوجبات
                </TabsTrigger>
                <TabsTrigger value="workout" className="gap-1.5">
                  <Dumbbell className="w-3.5 h-3.5" /> التمارين
                </TabsTrigger>
              </TabsList>

              <TabsContent value="diet">
                {/* Calorie summary */}
                <div className="flex items-center gap-2 mb-3 p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                  <Flame className="w-4 h-4 text-orange-400" />
                  <span className="text-sm">سعرات اليوم:</span>
                  <span className="font-bold text-orange-400">{todayCalories}</span>
                  <span className="text-xs text-muted-foreground">سعرة</span>
                </div>

                {/* Add meal form */}
                <div className="flex gap-2 mb-3">
                  <Input
                    placeholder="اسم الوجبة"
                    value={newMealName}
                    onChange={(e) => setNewMealName(e.target.value)}
                    className="flex-1 h-8 text-sm"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddMeal()}
                  />
                  <Select value={newMealType} onValueChange={(v) => setNewMealType(v as typeof newMealType)}>
                    <SelectTrigger className="w-28 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {mealTypes.map((m) => (
                        <SelectItem key={m.value} value={m.value}>{m.icon} {m.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    placeholder="سعرات"
                    value={newMealCalories}
                    onChange={(e) => setNewMealCalories(e.target.value)}
                    className="w-20 h-8 text-sm"
                  />
                  <Button size="sm" onClick={handleAddMeal} className="h-8 shrink-0">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                {/* Meals list */}
                <div className="space-y-1.5">
                  {todayMeals.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-4">لم يتم تسجيل وجبات اليوم بعد</p>
                  ) : (
                    todayMeals.map((meal) => {
                      const typeInfo = mealTypes.find((m) => m.value === meal.type);
                      return (
                        <div key={meal.id} className="flex items-center justify-between p-2 rounded-lg bg-card border border-border/50">
                          <div className="flex items-center gap-2">
                            <span className="text-sm">{typeInfo?.icon}</span>
                            <span className="text-sm">{meal.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-orange-400">{meal.calories} سعرة</span>
                            <Button variant="ghost" size="icon" className="w-6 h-6" onClick={() => deleteMeal(meal.id)}>
                              <Trash2 className="w-3 h-3 text-muted-foreground" />
                            </Button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </TabsContent>

              <TabsContent value="workout">
                {/* Workout streak */}
                {workoutStreak > 0 && (
                  <div className="flex items-center gap-2 mb-3 p-2.5 rounded-lg bg-orange-500/5 border border-orange-500/10">
                    <Flame className="w-4 h-4 text-orange-400" />
                    <span className="text-sm">استمرارية التمارين:</span>
                    <span className="font-bold text-orange-400">{workoutStreak}</span>
                    <span className="text-xs text-muted-foreground">يوم</span>
                  </div>
                )}

                {/* Add workout form */}
                <div className="flex gap-2 mb-3">
                  <Input
                    placeholder="اسم التمرين"
                    value={newWorkoutName}
                    onChange={(e) => setNewWorkoutName(e.target.value)}
                    className="flex-1 h-8 text-sm"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddWorkout()}
                  />
                  <Select value={newWorkoutType} onValueChange={(v) => setNewWorkoutType(v as typeof newWorkoutType)}>
                    <SelectTrigger className="w-28 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {workoutTypes.map((w) => (
                        <SelectItem key={w.value} value={w.value}>{w.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    placeholder="دقائق"
                    value={newWorkoutDuration}
                    onChange={(e) => setNewWorkoutDuration(e.target.value)}
                    className="w-20 h-8 text-sm"
                  />
                  <Button size="sm" onClick={handleAddWorkout} className="h-8 shrink-0">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                {/* Workouts list */}
                <div className="space-y-1.5">
                  {todayWorkouts.length === 0 && workouts.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-4">لم يتم تسجيل تمارين بعد</p>
                  ) : (
                    workouts.slice().reverse().map((w) => {
                      const typeInfo = workoutTypes.find((t) => t.value === w.type);
                      return (
                        <div key={w.id} className="flex items-center justify-between p-2 rounded-lg bg-card border border-border/50">
                          <div className="flex items-center gap-2">
                            <Badge className={`text-[10px] ${typeInfo?.color} border-0`}>{typeInfo?.label}</Badge>
                            <span className="text-sm">{w.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">{w.duration} دقيقة</span>
                            <Button variant="ghost" size="icon" className="w-6 h-6" onClick={() => deleteWorkout(w.id)}>
                              <Trash2 className="w-3 h-3 text-muted-foreground" />
                            </Button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
