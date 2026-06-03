'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap,
  BookOpen,
  Plus,
  Trash2,
  Clock,
  MapPin,
  CalendarDays,
  AlertTriangle,
  ExternalLink,
  FileText,
  Link as LinkIcon,
  StickyNote,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { useStore } from '@/store/useStore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

// ─── Types ──────────────────────────────────────────────────────────────────

interface Exam {
  id: string;
  courseName: string;
  examType: string;
  examDate: string;
  examTime: string;
  location: string;
  notes: string;
  color: string;
  createdAt: string;
}

interface AcademicRef {
  id: string;
  title: string;
  type: string;
  url: string;
  content: string;
  courseName: string;
  createdAt: string;
}

type ExamType = 'midterm' | 'final' | 'quiz' | 'lab';
type RefType = 'link' | 'note' | 'file';

const examTypeLabels: Record<ExamType, string> = {
  midterm: 'نصفي',
  final: 'نهائي',
  quiz: 'اختبار قصير',
  lab: 'معمل',
};

const refTypeLabels: Record<RefType, string> = {
  link: 'رابط',
  note: 'ملاحظة',
  file: 'ملف',
};

const colorOptions = [
  { value: '#f59e0b', label: 'أصفر' },
  { value: '#3b82f6', label: 'أزرق' },
  { value: '#10b981', label: 'أخضر' },
  { value: '#ef4444', label: 'أحمر' },
  { value: '#8b5cf6', label: 'بنفسجي' },
  { value: '#ec4899', label: 'وردي' },
  { value: '#06b6d4', label: 'سماوي' },
  { value: '#f97316', label: 'برتقالي' },
];

// ─── API helpers ────────────────────────────────────────────────────────────

function authHeaders(token: string) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function UniversityHub() {
  const { token } = useStore();
  const { toast } = useToast();

  // ── Exams state ───────────────────────────────────────────────────────────
  const [exams, setExams] = useState<Exam[]>([]);
  const [examsLoading, setExamsLoading] = useState(false);
  const [examDialogOpen, setExamDialogOpen] = useState(false);
  const [formCourseName, setFormCourseName] = useState('');
  const [formExamType, setFormExamType] = useState<ExamType>('final');
  const [formExamDate, setFormExamDate] = useState('');
  const [formExamTime, setFormExamTime] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formExamNotes, setFormExamNotes] = useState('');
  const [formExamColor, setFormExamColor] = useState('#f59e0b');

  // ── References state ──────────────────────────────────────────────────────
  const [refs, setRefs] = useState<AcademicRef[]>([]);
  const [refsLoading, setRefsLoading] = useState(false);
  const [refDialogOpen, setRefDialogOpen] = useState(false);
  const [formRefTitle, setFormRefTitle] = useState('');
  const [formRefType, setFormRefType] = useState<RefType>('link');
  const [formRefUrl, setFormRefUrl] = useState('');
  const [formRefContent, setFormRefContent] = useState('');
  const [formRefCourse, setFormRefCourse] = useState('');
  const [courseFilter, setCourseFilter] = useState<string>('all');

  // ── Data fetching ──────────────────────────────────────────────────────────
  const fetchExams = useCallback(async () => {
    if (!token) return;
    setExamsLoading(true);
    try {
      const res = await fetch('/api/exams', { headers: authHeaders(token) });
      if (!res.ok) throw new Error('فشل في تحميل الامتحانات');
      const data = await res.json();
      setExams(data.exams ?? []);
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء تحميل الامتحانات',
        variant: 'destructive',
      });
    } finally {
      setExamsLoading(false);
    }
  }, [token, toast]);

  const fetchRefs = useCallback(async () => {
    if (!token) return;
    setRefsLoading(true);
    try {
      const res = await fetch('/api/academic-refs', { headers: authHeaders(token) });
      if (!res.ok) throw new Error('فشل في تحميل المراجع');
      const data = await res.json();
      setRefs(data.refs ?? []);
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء تحميل المراجع',
        variant: 'destructive',
      });
    } finally {
      setRefsLoading(false);
    }
  }, [token, toast]);

  useEffect(() => {
    fetchExams();
    fetchRefs();
  }, [fetchExams, fetchRefs]);

  // ── Exam CRUD ─────────────────────────────────────────────────────────────
  const resetExamForm = () => {
    setFormCourseName('');
    setFormExamType('final');
    setFormExamDate('');
    setFormExamTime('');
    setFormLocation('');
    setFormExamNotes('');
    setFormExamColor('#f59e0b');
  };

  const handleAddExam = async () => {
    if (!token || !formCourseName.trim() || !formExamDate) return;
    try {
      const res = await fetch('/api/exams', {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({
          courseName: formCourseName.trim(),
          examType: formExamType,
          examDate: formExamDate,
          examTime: formExamTime || null,
          location: formLocation || null,
          notes: formExamNotes.trim() || null,
          color: formExamColor,
        }),
      });
      if (!res.ok) throw new Error('فشل في إضافة الامتحان');
      const data = await res.json();
      setExams((prev) => [data.exam, ...prev]);
      resetExamForm();
      setExamDialogOpen(false);
      toast({ title: 'تم بنجاح', description: 'تم إضافة الامتحان بنجاح' });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء إضافة الامتحان',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteExam = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/exams?id=${id}`, {
        method: 'DELETE',
        headers: authHeaders(token),
      });
      if (!res.ok) throw new Error('فشل في حذف الامتحان');
      setExams((prev) => prev.filter((e) => e.id !== id));
      toast({ title: 'تم بنجاح', description: 'تم حذف الامتحان' });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء حذف الامتحان',
        variant: 'destructive',
      });
    }
  };

  // ── Reference CRUD ─────────────────────────────────────────────────────────
  const resetRefForm = () => {
    setFormRefTitle('');
    setFormRefType('link');
    setFormRefUrl('');
    setFormRefContent('');
    setFormRefCourse('');
  };

  const handleAddRef = async () => {
    if (!token || !formRefTitle.trim()) return;
    try {
      const res = await fetch('/api/academic-refs', {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({
          title: formRefTitle.trim(),
          type: formRefType,
          url: formRefType === 'link' ? formRefUrl.trim() : null,
          content: formRefType === 'note' ? formRefContent.trim() : null,
          courseName: formRefCourse.trim() || null,
        }),
      });
      if (!res.ok) throw new Error('فشل في إضافة المرجع');
      const data = await res.json();
      setRefs((prev) => [data.ref, ...prev]);
      resetRefForm();
      setRefDialogOpen(false);
      toast({ title: 'تم بنجاح', description: 'تم إضافة المرجع بنجاح' });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء إضافة المرجع',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteRef = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/academic-refs?id=${id}`, {
        method: 'DELETE',
        headers: authHeaders(token),
      });
      if (!res.ok) throw new Error('فشل في حذف المرجع');
      setRefs((prev) => prev.filter((r) => r.id !== id));
      toast({ title: 'تم بنجاح', description: 'تم حذف المرجع' });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء حذف المرجع',
        variant: 'destructive',
      });
    }
  };

  // ── Computed & helpers ────────────────────────────────────────────────────
  const sortedExams = useMemo(
    () => [...exams].sort((a, b) => new Date(a.examDate).getTime() - new Date(b.examDate).getTime()),
    [exams]
  );

  const uniqueCourses = useMemo(() => {
    const courses = new Set<string>();
    refs.forEach((r) => {
      if (r.courseName) courses.add(r.courseName);
    });
    return Array.from(courses).sort();
  }, [refs]);

  const filteredRefs = useMemo(
    () => (courseFilter === 'all' ? refs : refs.filter((r) => r.courseName === courseFilter)),
    [refs, courseFilter]
  );

  const getExamCountdown = (examDate: string, examTime?: string) => {
    const now = new Date();
    const target = new Date(examDate);
    if (examTime) {
      const [hours, minutes] = examTime.split(':').map(Number);
      target.setHours(hours, minutes, 0, 0);
    } else {
      target.setHours(23, 59, 59, 0);
    }

    const diffMs = target.getTime() - now.getTime();
    if (diffMs < 0) return { overdue: true, days: 0, hours: 0, text: 'انتهى' };

    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    let text = '';
    if (days > 0) {
      text = `${days} يوم و ${hours} ساعة`;
    } else if (hours > 0) {
      text = `${hours} ساعة`;
    } else {
      const minutes = Math.floor(diffMs / (1000 * 60));
      text = `${minutes} دقيقة`;
    }

    return { overdue: false, days, hours, text };
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* ── Exam Countdown Widget ──────────────────────────────────────────── */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-amber-400" />
              عداد الامتحانات
              <Badge variant="secondary" className="text-xs">{exams.length}</Badge>
            </CardTitle>

            <Dialog open={examDialogOpen} onOpenChange={setExamDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-1.5">
                  <Plus className="w-4 h-4" />
                  امتحان جديد
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg" dir="rtl">
                <DialogHeader>
                  <DialogTitle className="text-right">إضافة امتحان جديد</DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-2 max-h-[65vh] overflow-y-auto">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block text-right">اسم المادة</Label>
                      <Input
                        placeholder="مثال: برمجة الشبكات"
                        value={formCourseName}
                        onChange={(e) => setFormCourseName(e.target.value)}
                        className="text-right"
                      />
                    </div>
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block text-right">نوع الامتحان</Label>
                      <Select value={formExamType} onValueChange={(val) => setFormExamType(val as ExamType)}>
                        <SelectTrigger className="text-right">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="midterm">نصفي</SelectItem>
                          <SelectItem value="final">نهائي</SelectItem>
                          <SelectItem value="quiz">اختبار قصير</SelectItem>
                          <SelectItem value="lab">معمل</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block text-right">تاريخ الامتحان</Label>
                      <Input
                        type="date"
                        value={formExamDate}
                        onChange={(e) => setFormExamDate(e.target.value)}
                        className="text-left"
                        dir="ltr"
                      />
                    </div>
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block text-right">وقت الامتحان</Label>
                      <Input
                        type="time"
                        value={formExamTime}
                        onChange={(e) => setFormExamTime(e.target.value)}
                        className="text-left"
                        dir="ltr"
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm font-medium mb-1.5 block text-right">مكان الامتحان (اختياري)</Label>
                    <Input
                      placeholder="مثال: قاعة A201"
                      value={formLocation}
                      onChange={(e) => setFormLocation(e.target.value)}
                      className="text-right"
                    />
                  </div>

                  <div>
                    <Label className="text-sm font-medium mb-1.5 block text-right">ملاحظات (اختياري)</Label>
                    <Textarea
                      placeholder="أي ملاحظات إضافية..."
                      value={formExamNotes}
                      onChange={(e) => setFormExamNotes(e.target.value)}
                      className="text-right min-h-[60px] resize-none"
                    />
                  </div>

                  <Separator />

                  <div>
                    <Label className="text-sm font-medium mb-2 block text-right">لون البطاقة</Label>
                    <div className="flex items-center gap-2 flex-wrap">
                      {colorOptions.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          onClick={() => setFormExamColor(c.value)}
                          className={cn(
                            'w-8 h-8 rounded-full transition-all border-2',
                            formExamColor === c.value
                              ? 'border-foreground scale-110 shadow-md'
                              : 'border-transparent hover:scale-105'
                          )}
                          style={{ backgroundColor: c.value }}
                          title={c.label}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                  <DialogClose asChild>
                    <Button variant="outline">إلغاء</Button>
                  </DialogClose>
                  <Button
                    onClick={handleAddExam}
                    disabled={!formCourseName.trim() || !formExamDate}
                  >
                    إضافة الامتحان
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>

        <CardContent>
          {examsLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : sortedExams.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
              <CalendarDays className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">لا توجد امتحانات قادمة. أضف امتحانك الأول!</p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <AnimatePresence mode="popLayout">
                {sortedExams.map((exam) => {
                  const countdown = getExamCountdown(exam.examDate, exam.examTime);
                  const isUrgent = !countdown.overdue && countdown.days <= 3 && countdown.days >= 0;

                  return (
                    <motion.div
                      key={exam.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2 }}
                      className="group relative"
                    >
                      <div
                        className={cn(
                          'rounded-xl border p-4 transition-all hover:shadow-sm',
                          countdown.overdue
                            ? 'bg-red-500/5 border-red-500/20'
                            : 'bg-card border-border/50'
                        )}
                      >
                        {/* Color-coded left border */}
                        <div
                          className="absolute top-3 bottom-3 start-3 w-1 rounded-full"
                          style={{ backgroundColor: countdown.overdue ? '#ef4444' : exam.color }}
                        />

                        {/* Urgent pulsing indicator */}
                        {isUrgent && (
                          <motion.div
                            className="absolute top-3 end-3"
                            animate={{ scale: [1, 1.3, 1], opacity: [1, 0.5, 1] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                          >
                            <AlertTriangle className="w-4 h-4 text-red-400" />
                          </motion.div>
                        )}

                        <div className="ps-4 space-y-2">
                          {/* Course name + badge */}
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium truncate">{exam.courseName}</span>
                            <Badge
                              variant="secondary"
                              className={cn(
                                'text-[10px] shrink-0',
                                exam.examType === 'final' && 'bg-amber-500/15 text-amber-400 border-amber-500/20',
                                exam.examType === 'midterm' && 'bg-blue-500/15 text-blue-400 border-blue-500/20',
                                exam.examType === 'quiz' && 'bg-green-500/15 text-green-400 border-green-500/20',
                                exam.examType === 'lab' && 'bg-purple-500/15 text-purple-400 border-purple-500/20'
                              )}
                            >
                              {examTypeLabels[exam.examType as ExamType]}
                            </Badge>
                          </div>

                          {/* Countdown */}
                          <div
                            className={cn(
                              'flex items-center gap-1.5 text-sm font-medium',
                              countdown.overdue ? 'text-red-400' : isUrgent ? 'text-amber-400' : 'text-foreground'
                            )}
                          >
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span>{countdown.text}</span>
                          </div>

                          {/* Date and time */}
                          <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                            <span className="flex items-center gap-1">
                              <CalendarDays className="w-3 h-3" />
                              {formatDate(exam.examDate)}
                            </span>
                            {exam.examTime && (
                              <span className="flex items-center gap-1" dir="ltr">
                                <Clock className="w-3 h-3" />
                                {exam.examTime}
                              </span>
                            )}
                          </div>

                          {/* Location */}
                          {exam.location && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span>{exam.location}</span>
                            </div>
                          )}

                          {/* Notes */}
                          {exam.notes && (
                            <p className="text-[11px] text-muted-foreground line-clamp-2">{exam.notes}</p>
                          )}

                          {/* Delete button */}
                          <div className="flex justify-end pt-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteExam(exam.id)}
                              className="w-7 h-7 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Reference Repository ──────────────────────────────────────────── */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-400" />
              مستودع المراجع
              <Badge variant="secondary" className="text-xs">{refs.length}</Badge>
            </CardTitle>

            <div className="flex items-center gap-2">
              {/* Course Filter */}
              {uniqueCourses.length > 0 && (
                <Select value={courseFilter} onValueChange={setCourseFilter}>
                  <SelectTrigger className="h-8 w-auto text-xs gap-1">
                    <Filter className="w-3 h-3" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">كل المواد</SelectItem>
                    {uniqueCourses.map((course) => (
                      <SelectItem key={course} value={course}>
                        {course}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              <Dialog open={refDialogOpen} onOpenChange={setRefDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline" className="gap-1.5 border-blue-500/30 text-blue-400 hover:bg-blue-500/10 hover:text-blue-300">
                    <Plus className="w-4 h-4" />
                    مرجع جديد
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg" dir="rtl">
                  <DialogHeader>
                    <DialogTitle className="text-right">إضافة مرجع جديد</DialogTitle>
                  </DialogHeader>

                  <div className="space-y-4 py-2 max-h-[65vh] overflow-y-auto">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-sm font-medium mb-1.5 block text-right">العنوان</Label>
                        <Input
                          placeholder="عنوان المرجع"
                          value={formRefTitle}
                          onChange={(e) => setFormRefTitle(e.target.value)}
                          className="text-right"
                        />
                      </div>
                      <div>
                        <Label className="text-sm font-medium mb-1.5 block text-right">النوع</Label>
                        <Select value={formRefType} onValueChange={(val) => setFormRefType(val as RefType)}>
                          <SelectTrigger className="text-right">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="link">رابط</SelectItem>
                            <SelectItem value="note">ملاحظة</SelectItem>
                            <SelectItem value="file">ملف</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {formRefType === 'link' && (
                      <div>
                        <Label className="text-sm font-medium mb-1.5 block text-right">الرابط</Label>
                        <Input
                          placeholder="https://example.com"
                          value={formRefUrl}
                          onChange={(e) => setFormRefUrl(e.target.value)}
                          className="text-left"
                          dir="ltr"
                        />
                      </div>
                    )}

                    {formRefType === 'note' && (
                      <div>
                        <Label className="text-sm font-medium mb-1.5 block text-right">المحتوى</Label>
                        <Textarea
                          placeholder="اكتب ملاحظاتك هنا..."
                          value={formRefContent}
                          onChange={(e) => setFormRefContent(e.target.value)}
                          className="text-right min-h-[100px] resize-none"
                        />
                      </div>
                    )}

                    <div>
                      <Label className="text-sm font-medium mb-1.5 block text-right">اسم المادة (اختياري)</Label>
                      <Input
                        placeholder="مثال: هياكل بيانات"
                        value={formRefCourse}
                        onChange={(e) => setFormRefCourse(e.target.value)}
                        className="text-right"
                      />
                    </div>
                  </div>

                  <DialogFooter className="gap-2 sm:gap-0">
                    <DialogClose asChild>
                      <Button variant="outline">إلغاء</Button>
                    </DialogClose>
                    <Button
                      onClick={handleAddRef}
                      disabled={!formRefTitle.trim() || (formRefType === 'link' && !formRefUrl.trim()) || (formRefType === 'note' && !formRefContent.trim())}
                    >
                      إضافة المرجع
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {refsLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filteredRefs.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
              <BookOpen className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                {courseFilter !== 'all'
                  ? `لا توجد مراجع لمادة "${courseFilter}".`
                  : 'لا توجد مراجع بعد. أضف أول مرجع!'}
              </p>
            </motion.div>
          ) : (
            <div className="space-y-2 max-h-[500px] overflow-y-auto custom-scrollbar">
              <AnimatePresence mode="popLayout">
                {filteredRefs.map((ref) => {
                  const refType = ref.type as RefType;
                  return (
                    <motion.div
                      key={ref.id}
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="group flex items-start gap-3 p-4 rounded-xl border bg-card border-border/50 transition-all hover:shadow-sm"
                    >
                      {/* Icon */}
                      <div
                        className={cn(
                          'w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
                          refType === 'link' && 'bg-blue-500/15',
                          refType === 'note' && 'bg-amber-500/15',
                          refType === 'file' && 'bg-purple-500/15'
                        )}
                      >
                        {refType === 'link' ? (
                          <LinkIcon className="w-4 h-4 text-blue-400" />
                        ) : refType === 'note' ? (
                          <StickyNote className="w-4 h-4 text-amber-400" />
                        ) : (
                          <FileText className="w-4 h-4 text-purple-400" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium truncate">{ref.title}</span>
                          <Badge
                            variant="secondary"
                            className={cn(
                              'text-[10px] shrink-0',
                              refType === 'link' && 'bg-blue-500/15 text-blue-400 border-blue-500/20',
                              refType === 'note' && 'bg-amber-500/15 text-amber-400 border-amber-500/20',
                              refType === 'file' && 'bg-purple-500/15 text-purple-400 border-purple-500/20'
                            )}
                          >
                            {refTypeLabels[refType]}
                          </Badge>
                          {ref.courseName && (
                            <Badge variant="outline" className="text-[10px] shrink-0">
                              {ref.courseName}
                            </Badge>
                          )}
                        </div>

                        {/* Content preview based on type */}
                        {refType === 'link' && ref.url && (
                          <a
                            href={ref.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 hover:underline truncate max-w-full"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span className="truncate">{ref.url}</span>
                          </a>
                        )}

                        {refType === 'note' && ref.content && (
                          <p className="text-xs text-muted-foreground line-clamp-2">{ref.content}</p>
                        )}

                        {refType === 'file' && ref.url && (
                          <a
                            href={ref.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 hover:underline"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>فتح الملف</span>
                          </a>
                        )}

                        <p className="text-[10px] text-muted-foreground">
                          {formatDate(ref.createdAt)}
                        </p>
                      </div>

                      {/* Delete button */}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteRef(ref.id)}
                        className="w-7 h-7 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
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
