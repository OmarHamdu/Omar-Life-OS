'use client';

import { useStore } from '@/store/useStore';
import { motion } from 'framer-motion';
import { useEffect, useState, useCallback, useSyncExternalStore } from 'react';
import {
  Moon, Sun, Clock, CheckCircle2, Circle, RotateCcw, BookOpen,
  Sparkles, ChevronDown, ChevronUp,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Prevent SSR hydration mismatch
const mountedStore = {
  subscribe: (cb: () => void) => { cb(); return () => {}; },
  getSnapshot: () => true,
  getServerSnapshot: () => false,
};

export default function SpiritualHub() {
  const {
    adhkar, tapAdhkar, resetAdhkar,
    quranProgress, addQuranPages, setQuranProgress,
    prayerTimes, setPrayerTimes,
  } = useStore();

  const mounted = useSyncExternalStore(mountedStore.subscribe, mountedStore.getSnapshot, mountedStore.getServerSnapshot);
  const [showMorning, setShowMorning] = useState(true);
  const [nextPrayer, setNextPrayer] = useState<{ name: string; remaining: string } | null>(null);
  const [customPages, setCustomPages] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());

  // Fetch prayer times from Aladhan API
  useEffect(() => {
    const fetchPrayerTimes = async () => {
      try {
        const res = await fetch('https://api.aladhan.com/v1/timingsByCity?city=Cairo&country=Egypt&method=5');
        const data = await res.json();
        if (data.code === 200 && data.data?.timings) {
          const t = data.data.timings;
          const date = data.data.date?.readable || '';
          const now = Date.now();
          const times: typeof prayerTimes = [
            { name: 'الفجر', time: t.Fajr, timestamp: getTimestamp(t.Fajr, date) },
            { name: 'الشروق', time: t.Sunrise, timestamp: getTimestamp(t.Sunrise, date) },
            { name: 'الظهر', time: t.Dhuhr, timestamp: getTimestamp(t.Dhuhr, date) },
            { name: 'العصر', time: t.Asr, timestamp: getTimestamp(t.Asr, date) },
            { name: 'المغرب', time: t.Maghrib, timestamp: getTimestamp(t.Maghrib, date) },
            { name: 'العشاء', time: t.Isha, timestamp: getTimestamp(t.Isha, date) },
          ];
          setPrayerTimes(times);
        }
      } catch {
        // Fallback prayer times
        setPrayerTimes([
          { name: 'الفجر', time: '04:30', timestamp: 0 },
          { name: 'الشروق', time: '06:00', timestamp: 0 },
          { name: 'الظهر', time: '12:00', timestamp: 0 },
          { name: 'العصر', time: '15:30', timestamp: 0 },
          { name: 'المغرب', time: '18:45', timestamp: 0 },
          { name: 'العشاء', time: '20:15', timestamp: 0 },
        ]);
      }
    };
    fetchPrayerTimes();
  }, [setPrayerTimes]);

  // Update next prayer countdown
  useEffect(() => {
    if (prayerTimes.length === 0) return;
    const update = () => {
      const now = Date.now();
      const upcoming = prayerTimes
        .filter((p) => p.timestamp > now)
        .sort((a, b) => a.timestamp - b.timestamp);
      if (upcoming.length > 0) {
        const diff = upcoming[0].timestamp - now;
        const hours = Math.floor(diff / 3600000);
        const mins = Math.floor((diff % 3600000) / 60000);
        setNextPrayer({
          name: upcoming[0].name,
          remaining: `${hours}س ${mins}د`,
        });
      } else {
        setNextPrayer({ name: 'الفجر', remaining: 'غداً' });
      }
    };
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, [prayerTimes]);

  // Clock
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const morningAdhkar = adhkar.filter((a) => a.category === 'morning');
  const eveningAdhkar = adhkar.filter((a) => a.category === 'evening');
  const activeAdhkar = showMorning ? morningAdhkar : eveningAdhkar;
  const morningCompleted = morningAdhkar.filter((a) => a.remaining === 0).length;
  const eveningCompleted = eveningAdhkar.filter((a) => a.remaining === 0).length;
  const quranPercent = Math.min(100, (quranProgress.todayPages / quranProgress.dailyGoal) * 100);
  const quranComplete = quranProgress.todayPages >= quranProgress.dailyGoal;

  const handleAddPages = useCallback(() => {
    const pages = parseInt(customPages);
    if (!isNaN(pages) && pages > 0) {
      addQuranPages(pages);
      setCustomPages('');
    }
  }, [customPages, addQuranPages]);

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      {/* Next Prayer Card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="border-emerald-500/20 bg-gradient-to-bl from-emerald-500/10 via-card to-card">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/20">
                  <Moon className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">الصلاة القادمة</p>
                  {nextPrayer ? (
                    <p className="text-lg font-bold text-emerald-400">{nextPrayer.name}</p>
                  ) : (
                    <p className="text-lg font-bold text-emerald-400">جاري التحميل...</p>
                  )}
                </div>
              </div>
              <div className="text-left">
                <p className="text-xs text-muted-foreground">الوقت المتبقي</p>
                {nextPrayer ? (
                  <p className="text-2xl font-mono font-bold text-foreground">{nextPrayer.remaining}</p>
                ) : (
                  <p className="text-2xl font-mono font-bold text-muted-foreground">--:--</p>
                )}
              </div>
            </div>
            {/* All prayer times */}
            {prayerTimes.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-3">
                {prayerTimes.map((p) => (
                  <div key={p.name} className="text-center p-2 rounded-lg bg-background/50">
                    <p className="text-[10px] text-muted-foreground">{p.name}</p>
                    <p className="text-xs font-mono font-semibold">{p.time}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Quran Progress */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card className="border-amber-500/20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-400" />
                ورد القرآن الكريم
              </CardTitle>
              <Badge variant="outline" className={quranComplete ? 'border-emerald-500 text-emerald-400' : 'border-amber-500 text-amber-400'}>
                {quranProgress.todayPages}/{quranProgress.dailyGoal} صفحة
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="relative">
                <Progress
                  value={quranPercent}
                  className={`h-4 ${quranComplete ? '[&>div]:bg-gradient-to-r [&>div]:from-emerald-400 [&>div]:to-amber-400' : '[&>div]:bg-gradient-to-r [&>div]:from-amber-400 [&>div]:to-amber-500'}`}
                />
                {quranComplete && (
                  <Sparkles className="absolute -top-1 right-1/2 w-4 h-4 text-amber-400 animate-pulse" />
                )}
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  placeholder="عدد الصفحات"
                  value={customPages}
                  onChange={(e) => setCustomPages(e.target.value)}
                  className="w-32 text-sm h-8"
                  min={1}
                />
                <Button size="sm" onClick={handleAddPages} disabled={!customPages} className="h-8">
                  أضف وردي
                </Button>
                {quranComplete && (
                  <Badge className="bg-emerald-500/20 text-emerald-400 border-0 ml-auto">
                    <CheckCircle2 className="w-3 h-3 ml-1" /> أتممت وردك!
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                الهدف: {quranProgress.dailyGoal} صفحة يومياً (جزء واحد) — الأجزاء المكتملة: {quranProgress.totalJuzCompleted}/30
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Adhkar Tracker */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <Card className="border-sky-500/20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-400" />
                متتبع الأذكار
              </CardTitle>
              <div className="flex gap-2">
                <Badge variant="outline" className="border-emerald-500/30 text-emerald-400 text-xs">
                  صباح: {morningCompleted}/{morningAdhkar.length}
                </Badge>
                <Badge variant="outline" className="border-purple-500/30 text-purple-400 text-xs">
                  مساء: {eveningCompleted}/{eveningAdhkar.length}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="morning">
              <TabsList className="mb-3">
                <TabsTrigger value="morning" onClick={() => setShowMorning(true)} className="gap-1.5">
                  <Sun className="w-3.5 h-3.5" /> أذكار الصباح
                </TabsTrigger>
                <TabsTrigger value="evening" onClick={() => setShowMorning(false)} className="gap-1.5">
                  <Moon className="w-3.5 h-3.5" /> أذكار المساء
                </TabsTrigger>
              </TabsList>

              <TabsContent value="morning">
                <div className="space-y-2">
                  {morningAdhkar.map((item) => (
                    <AdhkarCard key={item.id} item={item} onTap={() => tapAdhkar(item.id)} />
                  ))}
                </div>
                {morningCompleted === morningAdhkar.length && (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                    <div className="mt-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
                      <p className="text-sm text-emerald-400 font-semibold">تمت أذكار الصباح بالكامل</p>
                    </div>
                  </motion.div>
                )}
              </TabsContent>
              <TabsContent value="evening">
                <div className="space-y-2">
                  {eveningAdhkar.map((item) => (
                    <AdhkarCard key={item.id} item={item} onTap={() => tapAdhkar(item.id)} />
                  ))}
                </div>
                {eveningCompleted === eveningAdhkar.length && (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                    <div className="mt-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
                      <p className="text-sm text-emerald-400 font-semibold">تمت أذكار المساء بالكامل</p>
                    </div>
                  </motion.div>
                )}
              </TabsContent>
            </Tabs>

            <Separator className="my-3" />
            <Button
              variant="outline"
              size="sm"
              onClick={() => resetAdhkar(showMorning ? 'morning' : 'evening')}
              className="text-xs gap-1.5"
            >
              <RotateCcw className="w-3 h-3" />
              إعادة تعيين {showMorning ? 'أذكار الصباح' : 'أذكار المساء'}
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

// Sub-component for each adhkar item
function AdhkarCard({ item, onTap }: { item: typeof import('@/store/useStore').useStore.getState extends (...args: any) => any ? any : never; onTap: () => void }) {
  const done = item.remaining === 0;
  return (
    <motion.div
      whileTap={{ scale: done ? 1 : 0.98 }}
      onClick={done ? undefined : onTap}
      className={`p-3 rounded-xl border transition-all cursor-pointer ${
        done
          ? 'bg-emerald-500/10 border-emerald-500/20'
          : 'bg-card border-border/50 hover:border-sky-500/30 hover:bg-sky-500/5'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className={`shrink-0 mt-0.5 ${done ? '' : ''}`}>
          {done ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          ) : (
            <Circle className="w-5 h-5 text-muted-foreground" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-sm leading-relaxed ${done ? 'text-emerald-400 line-through' : ''}`}>
            {item.text}
          </p>
          <div className="flex items-center gap-2 mt-1.5">
            <Badge variant="outline" className={`text-[10px] ${done ? 'border-emerald-500/30 text-emerald-400' : 'border-sky-500/30 text-sky-400'}`}>
              {done ? 'تم ✓' : `${item.remaining}/${item.count}`}
            </Badge>
            {!done && item.count > 1 && (
              <span className="text-[10px] text-muted-foreground">اضغط للمتابعة</span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function getTimestamp(time: string, _date: string): number {
  const parts = time.match(/(\d{1,2}):(\d{2})/);
  if (!parts) return 0;
  const now = new Date();
  now.setHours(parseInt(parts[1]), parseInt(parts[2]), 0, 0);
  return now.getTime();
}
