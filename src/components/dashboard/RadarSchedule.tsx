'use client';

import { useStore } from '@/store/useStore';
import { motion } from 'framer-motion';
import { useState, useMemo, useSyncExternalStore } from 'react';
import {
  Calendar, Clock, Plus, Trash2, AlertTriangle, Users, GraduationCap,
  Briefcase, Heart, User, BookOpen,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';

const mountedStore = {
  subscribe: (cb: () => void) => { cb(); return () => {}; },
  getSnapshot: () => true,
  getServerSnapshot: () => false,
};

const eventTypes = [
  { value: 'family', label: 'عائلي', icon: Users, color: 'text-pink-400', bg: 'bg-pink-500/10', border: 'border-pink-500/20' },
  { value: 'academic', label: 'أكاديمي', icon: GraduationCap, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
  { value: 'exam', label: 'امتحان', icon: BookOpen, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
  { value: 'work', label: 'شغل', icon: Briefcase, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
  { value: 'personal', label: 'شخصي', icon: User, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
] as const;

export default function RadarSchedule() {
  const { scheduleEvents, addScheduleEvent, deleteScheduleEvent } = useStore();
  const mounted = useSyncExternalStore(mountedStore.subscribe, mountedStore.getSnapshot, mountedStore.getServerSnapshot);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [type, setType] = useState<'family' | 'academic' | 'work' | 'personal' | 'exam'>('family');
  const [description, setDescription] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const today = useMemo(() => new Date().toISOString().split('T')[0], []);

  const upcomingEvents = useMemo(() => {
    const filtered = activeFilter === 'all'
      ? scheduleEvents
      : scheduleEvents.filter((e) => e.type === activeFilter);

    return filtered
      .filter((e) => e.date >= today)
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.time.localeCompare(b.time);
      });
  }, [scheduleEvents, activeFilter, today]);

  const exams = useMemo(() =>
    scheduleEvents.filter((e) => e.type === 'exam' && e.date >= today).sort((a, b) => a.date.localeCompare(b.date)),
    [scheduleEvents, today]
  );

  const familyEvents = useMemo(() =>
    scheduleEvents.filter((e) => e.type === 'family' && e.date >= today).sort((a, b) => a.date.localeCompare(b.date)),
    [scheduleEvents, today]
  );

  const getDaysUntil = (eventDate: string) => {
    const diff = Math.ceil((new Date(eventDate).getTime() - new Date(today).getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const handleAdd = () => {
    if (!title.trim() || !date) return;
    addScheduleEvent({ title, date, time: time || '00:00', type, description });
    setTitle('');
    setDate('');
    setTime('');
    setDescription('');
  };

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      {/* Upcoming Exams Alert */}
      {exams.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-red-500/20 bg-gradient-to-bl from-red-500/10 via-card to-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                تنبيهات الامتحانات القادمة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {exams.slice(0, 5).map((exam) => {
                  const days = getDaysUntil(exam.date);
                  const isUrgent = days <= 2;
                  return (
                    <motion.div
                      key={exam.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex items-center justify-between p-3 rounded-xl border ${
                        isUrgent
                          ? 'bg-red-500/10 border-red-500/30 animate-pulse'
                          : 'bg-card border-border/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${eventTypes.find(e => e.value === 'exam')?.bg}`}>
                          <BookOpen className={`w-4 h-4 ${eventTypes.find(e => e.value === 'exam')?.color}`} />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{exam.title}</p>
                          <p className="text-xs text-muted-foreground">{exam.date} — {exam.time}</p>
                        </div>
                      </div>
                      <Badge className={`${isUrgent ? 'bg-red-500/20 text-red-400 border-0' : 'bg-amber-500/10 text-amber-400 border-0'}`}>
                        {isUrgent ? `⚠️ بعد ${days <= 0 ? 'اليوم' : days + ' يوم'}` : `بعد ${days} يوم`}
                      </Badge>
                    </motion.div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Family Events */}
      {familyEvents.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="border-pink-500/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Heart className="w-4 h-4 text-pink-400" />
                التجمعات العائلية القادمة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {familyEvents.slice(0, 3).map((event) => {
                  const days = getDaysUntil(event.date);
                  return (
                    <div key={event.id} className="flex items-center justify-between p-2.5 rounded-lg bg-pink-500/5 border border-pink-500/10">
                      <div>
                        <p className="text-sm">{event.title}</p>
                        <p className="text-xs text-muted-foreground">{event.date} — {event.time}</p>
                      </div>
                      <Badge variant="outline" className="border-pink-500/30 text-pink-400">
                        بعد {days} يوم
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Full Timeline */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Calendar className="w-4 h-4 text-violet-400" />
                الجدول الزمني المدمج
              </CardTitle>
            </div>
            {/* Filter buttons */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              <Button
                size="sm"
                variant={activeFilter === 'all' ? 'default' : 'outline'}
                onClick={() => setActiveFilter('all')}
                className="h-6 text-[10px] px-2"
              >
                الكل
              </Button>
              {eventTypes.map((et) => (
                <Button
                  key={et.value}
                  size="sm"
                  variant={activeFilter === et.value ? 'default' : 'outline'}
                  onClick={() => setActiveFilter(et.value)}
                  className={`h-6 text-[10px] px-2 ${activeFilter !== et.value ? et.color + ' hover:bg-background' : ''}`}
                >
                  {et.label}
                </Button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            {/* Add event form */}
            <div className="p-3 rounded-xl bg-card border border-border/50 mb-4 space-y-2">
              <Input
                placeholder="عنوان الحدث"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-8 text-sm"
              />
              <div className="flex gap-2">
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="flex-1 h-8 text-sm" />
                <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-28 h-8 text-sm" />
                <Select value={type} onValueChange={(v) => setType(v as typeof type)}>
                  <SelectTrigger className="w-28 h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {eventTypes.map((et) => (
                      <SelectItem key={et.value} value={et.value}>{et.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Input
                placeholder="وصف (اختياري)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="h-8 text-sm"
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              />
              <Button size="sm" onClick={handleAdd} disabled={!title.trim() || !date} className="w-full h-8 gap-1.5">
                <Plus className="w-3.5 h-3.5" /> إضافة حدث
              </Button>
            </div>

            <Separator className="mb-3" />

            {/* Events timeline */}
            <div className="space-y-3">
              {upcomingEvents.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-6">لا توجد أحداث قادمة</p>
              ) : (
                upcomingEvents.map((event, i) => {
                  const typeInfo = eventTypes.find((et) => et.value === event.type);
                  const days = getDaysUntil(event.date);
                  const Icon = typeInfo?.icon || Calendar;
                  return (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex gap-3"
                    >
                      {/* Timeline line */}
                      <div className="flex flex-col items-center">
                        <div className={`p-1.5 rounded-lg ${typeInfo?.bg} ${typeInfo?.border} border`}>
                          <Icon className={`w-3.5 h-3.5 ${typeInfo?.color}`} />
                        </div>
                        {i < upcomingEvents.length - 1 && (
                          <div className="w-px flex-1 bg-border/50 mt-1" />
                        )}
                      </div>
                      {/* Event content */}
                      <div className={`flex-1 p-2.5 rounded-lg border ${typeInfo?.border || 'border-border/50'} mb-1`}>
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-sm font-medium">{event.title}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {event.date}
                                {event.time && event.time !== '00:00' && ` — ${event.time}`}
                              </span>
                              <Badge variant="outline" className={`text-[10px] ${typeInfo?.color} ${typeInfo?.border} border`}>
                                {typeInfo?.label}
                              </Badge>
                            </div>
                            {event.description && (
                              <p className="text-xs text-muted-foreground mt-1">{event.description}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <Badge variant="outline" className="text-[10px] border-border text-muted-foreground">
                              {days === 0 ? 'اليوم' : days === 1 ? 'غداً' : `بعد ${days} يوم`}
                            </Badge>
                            <Button variant="ghost" size="icon" className="w-6 h-6" onClick={() => deleteScheduleEvent(event.id)}>
                              <Trash2 className="w-3 h-3 text-muted-foreground" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
