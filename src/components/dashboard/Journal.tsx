'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Plus,
  Trash2,
  Brain,
  Lightbulb,
  Sparkles,
  Heart,
  Clock,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Filter,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { useStore } from '@/store/useStore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

// ─── Types ──────────────────────────────────────────────────────────────────

interface JournalEntry {
  id: string;
  title: string;
  content: string;
  mood: string;
  type: string;
  createdAt: string;
  updatedAt?: string;
}

// ─── Constants ─────────────────────────────────────────────────────────────

const moods = [
  { value: 'great', label: 'ممتاز', emoji: '😄', color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  { value: 'good', label: 'جيد', emoji: '🙂', color: 'bg-sky-500/15 text-sky-400 border-sky-500/30' },
  { value: 'neutral', label: 'عادي', emoji: '😐', color: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
  { value: 'tired', label: 'متعب', emoji: '😴', color: 'bg-orange-500/15 text-orange-400 border-orange-500/30' },
  { value: 'stressed', label: 'متوتر', emoji: '😰', color: 'bg-red-500/15 text-red-400 border-red-500/30' },
];

const entryTypes = [
  { value: 'reflection', label: 'تأمل', emoji: '🪞', icon: Brain, color: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/20' },
  { value: 'idea', label: 'فكرة', emoji: '💡', icon: Lightbulb, color: 'bg-amber-500/15 text-amber-400 border-amber-500/20' },
  { value: 'brain_dump', label: 'تفريغ ذهن', emoji: '🧠', icon: Sparkles, color: 'bg-purple-500/15 text-purple-400 border-purple-500/20' },
  { value: 'gratitude', label: 'شكر', emoji: '🙏', icon: Heart, color: 'bg-pink-500/15 text-pink-400 border-pink-500/20' },
];

const reflectionQuestions = [
  'ما أبرز إنجاز اليوم؟',
  'ما الذي تعلمته اليوم؟',
  'ما الذي تشكر الله عليه اليوم؟',
  'ما الذي تريد تحسينه غداً؟',
  'كيف كان يومك من 1 إلى 10؟',
];

function getMoodData(value: string) {
  return moods.find((m) => m.value === value) ?? moods[2];
}

function getTypeData(value: string) {
  return entryTypes.find((t) => t.value === value) ?? entryTypes[0];
}

function authHeaders(token: string) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

// ─── Main Component ─────────────────────────────────────────────────────────

export default function Journal() {
  const { token } = useStore();
  const { toast } = useToast();

  // ── Data state ────────────────────────────────────────────────────────────
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(false);

  // ── Form state ─────────────────────────────────────────────────────────────
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formMood, setFormMood] = useState('');
  const [formType, setFormType] = useState('');

  // ── UI state ────────────────────────────────────────────────────────────────
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterMood, setFilterMood] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [dailyPrompt, setDailyPrompt] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // ── Data fetching ──────────────────────────────────────────────────────────
  const fetchEntries = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/journal', {
        headers: authHeaders(token),
      });
      if (!res.ok) throw new Error('فشل في تحميل المذكرات');
      const data = await res.json();
      setEntries(data.entries ?? []);
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء تحميل البيانات',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, [token]);

  // ── Random daily prompt ────────────────────────────────────────────────────
  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * reflectionQuestions.length);
    setDailyPrompt(reflectionQuestions[randomIndex]);
  }, []);

  const refreshPrompt = () => {
    const randomIndex = Math.floor(Math.random() * reflectionQuestions.length);
    setDailyPrompt(reflectionQuestions[randomIndex]);
  };

  // ── Form handling ──────────────────────────────────────────────────────────
  const resetForm = () => {
    setFormTitle('');
    setFormContent('');
    setFormMood('');
    setFormType('');
  };

  const handleAddEntry = async () => {
    if (!token || !formTitle.trim() || !formContent.trim() || !formMood || !formType) return;
    try {
      const res = await fetch('/api/journal', {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({
          title: formTitle.trim(),
          content: formContent.trim(),
          mood: formMood,
          type: formType,
        }),
      });
      if (!res.ok) throw new Error('فشل في إضافة المدونة');
      const data = await res.json();
      setEntries((prev) => [data.entry, ...prev]);
      resetForm();
      setDialogOpen(false);
      toast({
        title: 'تم بنجاح',
        description: 'تم إضافة المدونة بنجاح',
      });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء إضافة المدونة',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteEntry = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/journal?id=${id}`, {
        method: 'DELETE',
        headers: authHeaders(token),
      });
      if (!res.ok) throw new Error('فشل في حذف المدونة');
      setEntries((prev) => prev.filter((e) => e.id !== id));
      if (expandedId === id) setExpandedId(null);
      toast({
        title: 'تم بنجاح',
        description: 'تم حذف المدونة',
      });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء الحذف',
        variant: 'destructive',
      });
    }
  };

  // ── Computed values ───────────────────────────────────────────────────────
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const totalEntries = entries.length;
  const entriesThisWeek = entries.filter((e) => new Date(e.createdAt) >= startOfWeek).length;

  const moodCounts = entries.reduce<Record<string, number>>((acc, entry) => {
    acc[entry.mood] = (acc[entry.mood] || 0) + 1;
    return acc;
  }, {});

  const mostCommonMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];
  const mostCommonMoodData = mostCommonMood ? getMoodData(mostCommonMood[0]) : null;

  // ── Filtered entries ─────────────────────────────────────────────────────
  const filteredEntries = entries.filter((entry) => {
    if (filterMood !== 'all' && entry.mood !== filterMood) return false;
    if (filterType !== 'all' && entry.type !== filterType) return false;
    return true;
  });

  // ── Helpers ────────────────────────────────────────────────────────────────
  const formatDateTime = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  const formatDateShort = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('ar-SA', {
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* ── Daily Reflection Prompt ─────────────────────────────────────────── */}
      <Card className="border-indigo-500/20 bg-gradient-to-bl from-indigo-500/5 to-purple-500/5 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-l from-indigo-500 to-purple-500" />
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/15 flex items-center justify-center shrink-0 mt-0.5">
              <Brain className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground mb-1">سؤال التأمل اليومي</p>
              <p className="text-sm font-medium text-foreground">{dailyPrompt}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={refreshPrompt}
              className="w-8 h-8 text-muted-foreground hover:text-indigo-400 shrink-0"
            >
              <Sparkles className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ── Stats Cards ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/15 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-indigo-400" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">إجمالي المذكرات</p>
                  <p className="text-lg font-bold text-indigo-400 tabular-nums">{totalEntries}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">مذكرات هذا الأسبوع</p>
                  <p className="text-lg font-bold text-emerald-400 tabular-nums">{entriesThisWeek}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-amber-400" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">أكثر حالة مزاج</p>
                  {mostCommonMoodData ? (
                    <p className="text-lg font-bold flex items-center gap-1.5">
                      <span>{mostCommonMoodData.emoji}</span>
                      <span className="text-sm text-foreground">{mostCommonMoodData.label}</span>
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground">لا بيانات بعد</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* ── Main Journal Card ───────────────────────────────────────────────── */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-400" />
              المذكرات واليوميات
              <Badge variant="secondary" className="text-xs">
                {filteredEntries.length}
              </Badge>
            </CardTitle>

            <div className="flex items-center gap-2">
              {/* Filter Toggle */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className={cn(
                  'gap-1.5 text-xs',
                  showFilters && 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'
                )}
              >
                <Filter className="w-3.5 h-3.5" />
                تصفية
              </Button>

              {/* Add Entry Dialog */}
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-1.5 bg-indigo-500 hover:bg-indigo-600 border-indigo-500">
                    <Plus className="w-4 h-4" />
                    مدونة جديدة
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md" dir="rtl">
                  <DialogHeader>
                    <DialogTitle className="text-right flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-indigo-400" />
                      إضافة مدونة جديدة
                    </DialogTitle>
                  </DialogHeader>

                  <div className="space-y-4 py-2">
                    {/* Title */}
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-right">العنوان</label>
                      <Input
                        placeholder="عنوان المدونة..."
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        className="text-right"
                      />
                    </div>

                    {/* Mood Selector */}
                    <div>
                      <label className="block text-sm font-medium mb-2 text-right">الحالة المزاجية</label>
                      <div className="flex items-center gap-2">
                        {moods.map((mood) => (
                          <button
                            key={mood.value}
                            type="button"
                            onClick={() => setFormMood(mood.value)}
                            className={cn(
                              'flex flex-col items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium transition-all border min-w-[56px]',
                              formMood === mood.value
                                ? mood.color
                                : 'bg-muted/50 border-border/30 text-muted-foreground hover:bg-muted'
                            )}
                          >
                            <span className="text-xl">{mood.emoji}</span>
                            <span>{mood.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Type Selector (visual cards) */}
                    <div>
                      <label className="block text-sm font-medium mb-2 text-right">نوع المدونة</label>
                      <div className="grid grid-cols-2 gap-2">
                        {entryTypes.map((type) => {
                          const Icon = type.icon;
                          return (
                            <button
                              key={type.value}
                              type="button"
                              onClick={() => setFormType(type.value)}
                              className={cn(
                                'flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition-all border',
                                formType === type.value
                                  ? type.color
                                  : 'bg-muted/50 border-border/30 text-muted-foreground hover:bg-muted'
                              )}
                            >
                              <Icon className="w-4 h-4" />
                              <span>{type.label}</span>
                              <span className="text-base">{type.emoji}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Content */}
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-right">المحتوى</label>
                      <Textarea
                        placeholder="اكتب أفكارك ومذكراتك هنا..."
                        value={formContent}
                        onChange={(e) => setFormContent(e.target.value)}
                        className="text-right min-h-[120px] resize-none"
                      />
                    </div>
                  </div>

                  <DialogFooter className="gap-2 sm:gap-0">
                    <DialogClose asChild>
                      <Button variant="outline">إلغاء</Button>
                    </DialogClose>
                    <Button
                      onClick={handleAddEntry}
                      disabled={!formTitle.trim() || !formContent.trim() || !formMood || !formType}
                      className="bg-indigo-500 hover:bg-indigo-600 border-indigo-500"
                    >
                      حفظ المدونة
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {/* ── Filter Bar ─────────────────────────────────────────────────── */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="pb-4 space-y-3">
                  <Separator />
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <span className="text-xs text-muted-foreground font-medium">الحالة:</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setFilterMood('all')}
                        className={cn(
                          'px-2.5 py-1 rounded-full text-[11px] font-medium transition-all border',
                          filterMood === 'all'
                            ? 'bg-foreground/10 text-foreground border-foreground/20'
                            : 'bg-muted/50 border-border/30 text-muted-foreground hover:bg-muted'
                        )}
                      >
                        الكل
                      </button>
                      {moods.map((mood) => (
                        <button
                          key={mood.value}
                          type="button"
                          onClick={() => setFilterMood(mood.value)}
                          className={cn(
                            'px-2.5 py-1 rounded-full text-[11px] font-medium transition-all border',
                            filterMood === mood.value
                              ? mood.color
                              : 'bg-muted/50 border-border/30 text-muted-foreground hover:bg-muted'
                          )}
                        >
                          {mood.emoji} {mood.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs text-muted-foreground font-medium">النوع:</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setFilterType('all')}
                        className={cn(
                          'px-2.5 py-1 rounded-full text-[11px] font-medium transition-all border',
                          filterType === 'all'
                            ? 'bg-foreground/10 text-foreground border-foreground/20'
                            : 'bg-muted/50 border-border/30 text-muted-foreground hover:bg-muted'
                        )}
                      >
                        الكل
                      </button>
                      {entryTypes.map((type) => (
                        <button
                          key={type.value}
                          type="button"
                          onClick={() => setFilterType(type.value)}
                          className={cn(
                            'px-2.5 py-1 rounded-full text-[11px] font-medium transition-all border',
                            filterType === type.value
                              ? type.color
                              : 'bg-muted/50 border-border/30 text-muted-foreground hover:bg-muted'
                          )}
                        >
                          {type.emoji} {type.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Entries Timeline ────────────────────────────────────────────── */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filteredEntries.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <BookOpen className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                {entries.length === 0
                  ? 'لا توجد مذكرات بعد. ابدأ بكتابة أول مدونة!'
                  : 'لا توجد مذكرات تطابق التصفية المحددة.'}
              </p>
            </motion.div>
          ) : (
            <div className="relative max-h-[700px] overflow-y-auto">
              {/* Timeline line */}
              <div className="absolute top-0 bottom-0 right-[15px] w-px bg-border/50 hidden sm:block" />

              <div className="space-y-4 pr-8 sm:pr-10">
                <AnimatePresence mode="popLayout">
                  {filteredEntries.map((entry) => {
                    const moodData = getMoodData(entry.mood);
                    const typeData = getTypeData(entry.type);
                    const isExpanded = expandedId === entry.id;

                    return (
                      <motion.div
                        key={entry.id}
                        layout
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -20, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="relative group"
                      >
                        {/* Timeline dot */}
                        <div
                          className="absolute right-[-22px] sm:right-[-26px] top-4 w-3 h-3 rounded-full border-2 border-card hidden sm:block"
                          style={{ backgroundColor: moodData.color.includes('emerald') ? '#10b981' : moodData.color.includes('sky') ? '#38bdf8' : moodData.color.includes('amber') ? '#f59e0b' : moodData.color.includes('orange') ? '#f97316' : '#ef4444' }}
                        />

                        {/* Entry card */}
                        <div
                          className={cn(
                            'rounded-xl border transition-all hover:shadow-sm',
                            isExpanded
                              ? 'bg-card border-border/50 p-4'
                              : 'bg-card/80 border-border/30 p-3'
                          )}
                        >
                          {/* Top row: date, mood, type, actions */}
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              {/* Mood */}
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border',
                                  moodData.color
                                )}
                              >
                                {moodData.emoji} {moodData.label}
                              </span>

                              {/* Type badge */}
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border',
                                  typeData.color
                                )}
                              >
                                {typeData.emoji} {typeData.label}
                              </span>

                              {/* Date */}
                              <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {formatDateTime(entry.createdAt)}
                              </span>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                                className="w-7 h-7 text-muted-foreground"
                              >
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteEntry(entry.id)}
                                className="w-7 h-7 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </div>

                          {/* Title */}
                          <h4 className="text-sm font-semibold mb-1">{entry.title}</h4>

                          {/* Content */}
                          <div className="cursor-pointer" onClick={() => setExpandedId(isExpanded ? null : entry.id)}>
                            <p className={cn(
                              'text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap',
                              !isExpanded && 'line-clamp-2'
                            )}>
                              {entry.content}
                            </p>
                            {!isExpanded && entry.content.length > 120 && (
                              <span className="text-[10px] text-indigo-400 mt-1 inline-block">
                                اقرأ المزيد
                              </span>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
