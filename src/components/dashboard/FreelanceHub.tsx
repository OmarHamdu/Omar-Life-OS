'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Briefcase,
  DollarSign,
  CheckCircle2,
  Clock,
  XCircle,
  Plus,
  Trash2,
  PiggyBank,
  Target,
  TrendingUp,
  Flame,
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
import { useStore, type SavingGoal } from '@/store/useStore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

// ─── Types ──────────────────────────────────────────────────────────────────

interface Gig {
  id: string;
  title: string;
  client: string;
  amount: number;
  currency: string;
  status: string;
  deadline: string;
  description: string;
  notes: string;
  createdAt: string;
}

type GigStatus = 'active' | 'completed' | 'cancelled';

const currencySymbols: Record<string, string> = {
  USD: '$',
  EGP: 'ج.م',
  EUR: '€',
};

const statusLabels: Record<GigStatus, string> = {
  active: 'نشط',
  completed: 'مكتمل',
  cancelled: 'ملغي',
};

const statusCycle: GigStatus[] = ['active', 'completed', 'cancelled'];

// ─── API helpers ────────────────────────────────────────────────────────────

function authHeaders(token: string) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function FreelanceHub() {
  const { token } = useStore();
  const { toast } = useToast();

  // ── Gigs state ─────────────────────────────────────────────────────────────
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [gigsLoading, setGigsLoading] = useState(false);
  const [gigDialogOpen, setGigDialogOpen] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formClient, setFormClient] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formCurrency, setFormCurrency] = useState('USD');
  const [formDeadline, setFormDeadline] = useState('');
  const [formStatus, setFormStatus] = useState<GigStatus>('active');
  const [formDescription, setFormDescription] = useState('');
  const [formNotes, setFormNotes] = useState('');

  // ── Saving goals state ─────────────────────────────────────────────────────
  const [goals, setGoals] = useState<SavingGoal[]>([]);
  const [goalsLoading, setGoalsLoading] = useState(false);
  const [goalDialogOpen, setGoalDialogOpen] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalEmoji, setGoalEmoji] = useState('🎯');
  const [goalDeadline, setGoalDeadline] = useState('');
  const [addAmountDialogOpen, setAddAmountDialogOpen] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [addAmountValue, setAddAmountValue] = useState('');

  // ── Computed stats ─────────────────────────────────────────────────────────
  const totalGigs = gigs.length;
  const activeGigs = gigs.filter((g) => g.status === 'active').length;
  const completedGigs = gigs.filter((g) => g.status === 'completed').length;
  const totalEarnings = gigs
    .filter((g) => g.status === 'completed')
    .reduce((sum, g) => sum + g.amount, 0);

  // ── Data fetching ──────────────────────────────────────────────────────────
  const fetchGigs = useCallback(async () => {
    if (!token) return;
    setGigsLoading(true);
    try {
      const res = await fetch('/api/gigs', { headers: authHeaders(token) });
      if (!res.ok) throw new Error('فشل في تحميل المشاريع');
      const data = await res.json();
      setGigs(data.gigs ?? []);
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء تحميل المشاريع',
        variant: 'destructive',
      });
    } finally {
      setGigsLoading(false);
    }
  }, [token, toast]);

  const fetchGoals = useCallback(async () => {
    if (!token) return;
    setGoalsLoading(true);
    try {
      const res = await fetch('/api/saving-goals', { headers: authHeaders(token) });
      if (!res.ok) throw new Error('فشل في تحميل أهداف الادخار');
      const data = await res.json();
      setGoals(data.goals ?? []);
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء تحميل الأهداف',
        variant: 'destructive',
      });
    } finally {
      setGoalsLoading(false);
    }
  }, [token, toast]);

  useEffect(() => {
    fetchGigs();
    fetchGoals();
  }, [fetchGigs, fetchGoals]);

  // ── Gig CRUD ───────────────────────────────────────────────────────────────
  const resetGigForm = () => {
    setFormTitle('');
    setFormClient('');
    setFormAmount('');
    setFormCurrency('USD');
    setFormDeadline('');
    setFormStatus('active');
    setFormDescription('');
    setFormNotes('');
  };

  const handleAddGig = async () => {
    if (!token || !formTitle.trim() || !formAmount.trim()) return;
    try {
      const res = await fetch('/api/gigs', {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({
          title: formTitle.trim(),
          client: formClient.trim() || null,
          amount: parseFloat(formAmount),
          currency: formCurrency,
          deadline: formDeadline || null,
          status: formStatus,
          description: formDescription.trim() || null,
          notes: formNotes.trim() || null,
        }),
      });
      if (!res.ok) throw new Error('فشل في إضافة المشروع');
      const data = await res.json();
      setGigs((prev) => [data.gig, ...prev]);
      resetGigForm();
      setGigDialogOpen(false);
      toast({ title: 'تم بنجاح', description: 'تم إضافة المشروع بنجاح' });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء إضافة المشروع',
        variant: 'destructive',
      });
    }
  };

  const handleToggleGigStatus = async (gig: Gig) => {
    if (!token) return;
    const currentIndex = statusCycle.indexOf(gig.status as GigStatus);
    const nextStatus = statusCycle[(currentIndex + 1) % statusCycle.length];
    try {
      const res = await fetch('/api/gigs', {
        method: 'PUT',
        headers: authHeaders(token),
        body: JSON.stringify({ id: gig.id, status: nextStatus }),
      });
      if (!res.ok) throw new Error('فشل في تحديث حالة المشروع');
      setGigs((prev) =>
        prev.map((g) => (g.id === gig.id ? { ...g, status: nextStatus } : g))
      );
      toast({
        title: 'تم بنجاح',
        description: `تم تحديث حالة المشروع إلى "${statusLabels[nextStatus as GigStatus]}"`,
      });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء تحديث الحالة',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteGig = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/gigs?id=${id}`, {
        method: 'DELETE',
        headers: authHeaders(token),
      });
      if (!res.ok) throw new Error('فشل في حذف المشروع');
      setGigs((prev) => prev.filter((g) => g.id !== id));
      toast({ title: 'تم بنجاح', description: 'تم حذف المشروع' });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء حذف المشروع',
        variant: 'destructive',
      });
    }
  };

  // ── Saving Goal CRUD ────────────────────────────────────────────────────────
  const resetGoalForm = () => {
    setGoalTitle('');
    setGoalTarget('');
    setGoalEmoji('🎯');
    setGoalDeadline('');
  };

  const handleAddGoal = async () => {
    if (!token || !goalTitle.trim() || !goalTarget.trim()) return;
    try {
      const res = await fetch('/api/saving-goals', {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({
          title: goalTitle.trim(),
          targetAmount: parseFloat(goalTarget),
          emoji: goalEmoji,
          deadline: goalDeadline || null,
        }),
      });
      if (!res.ok) throw new Error('فشل في إنشاء هدف الادخار');
      const data = await res.json();
      setGoals((prev) => [data.goal, ...prev]);
      resetGoalForm();
      setGoalDialogOpen(false);
      toast({ title: 'تم بنجاح', description: 'تم إنشاء هدف الادخار بنجاح' });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء إنشاء الهدف',
        variant: 'destructive',
      });
    }
  };

  const handleAddAmountToGoal = async () => {
    if (!token || !selectedGoalId || !addAmountValue.trim()) return;
    const amount = parseFloat(addAmountValue);
    if (isNaN(amount) || amount <= 0) return;
    const goal = goals.find((g) => g.id === selectedGoalId);
    if (!goal) return;
    const newAmount = goal.currentAmount + amount;
    try {
      const res = await fetch('/api/saving-goals', {
        method: 'PUT',
        headers: authHeaders(token),
        body: JSON.stringify({ id: selectedGoalId, currentAmount: newAmount }),
      });
      if (!res.ok) throw new Error('فشل في تحديث هدف الادخار');
      setGoals((prev) =>
        prev.map((g) => (g.id === selectedGoalId ? { ...g, currentAmount: newAmount } : g))
      );
      setAddAmountValue('');
      setAddAmountDialogOpen(false);
      setSelectedGoalId(null);
      toast({ title: 'تم بنجاح', description: `تم إضافة المبلغ إلى الهدف` });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء تحديث الهدف',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteGoal = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/saving-goals?id=${id}`, {
        method: 'DELETE',
        headers: authHeaders(token),
      });
      if (!res.ok) throw new Error('فشل في حذف هدف الادخار');
      setGoals((prev) => prev.filter((g) => g.id !== id));
      toast({ title: 'تم بنجاح', description: 'تم حذف هدف الادخار' });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء حذف الهدف',
        variant: 'destructive',
      });
    }
  };

  // ── Helpers ────────────────────────────────────────────────────────────────
  const formatCurrency = (value: number, currency: string) =>
    `${currencySymbols[currency] || currency} ${value.toLocaleString('ar-SA', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

  const getDaysRemaining = (deadline: string): number | null => {
    if (!deadline) return null;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const dl = new Date(deadline);
    dl.setHours(0, 0, 0, 0);
    return Math.ceil((dl.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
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
      {/* ── Summary Stats ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="border-blue-500/20 bg-blue-500/5">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/15 flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-blue-400" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">إجمالي المشاريع</p>
                  <p className="text-lg font-bold text-blue-400">{totalGigs}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-amber-400" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">مشاريع نشطة</p>
                  <p className="text-lg font-bold text-amber-400">{activeGigs}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="border-emerald-500/20 bg-emerald-500/5">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">مشاريع مكتملة</p>
                  <p className="text-lg font-bold text-emerald-400">{completedGigs}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <Card className="border-purple-500/20 bg-purple-500/5">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/15 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-purple-400" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">إجمالي الأرباح</p>
                  <p className="text-lg font-bold text-purple-400">
                    {totalEarnings.toLocaleString('ar-SA')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* ── Gigs Tracker ─────────────────────────────────────────────────── */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-blue-400" />
              متتبع المشاريع الحرّة
              <Badge variant="secondary" className="text-xs">{gigs.length}</Badge>
            </CardTitle>

            <Dialog open={gigDialogOpen} onOpenChange={setGigDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-1.5">
                  <Plus className="w-4 h-4" />
                  مشروع جديد
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg" dir="rtl">
                <DialogHeader>
                  <DialogTitle className="text-right">إضافة مشروع جديد</DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-2 max-h-[65vh] overflow-y-auto">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-right">عنوان المشروع</label>
                      <Input
                        placeholder="مثال: تصميم موقع"
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        className="text-right"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-right">اسم العميل</label>
                      <Input
                        placeholder="اسم العميل"
                        value={formClient}
                        onChange={(e) => setFormClient(e.target.value)}
                        className="text-right"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-right">المبلغ</label>
                      <Input
                        type="number"
                        placeholder="0"
                        value={formAmount}
                        onChange={(e) => setFormAmount(e.target.value)}
                        className="text-left"
                        dir="ltr"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-right">العملة</label>
                      <Select value={formCurrency} onValueChange={setFormCurrency}>
                        <SelectTrigger className="text-right">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="USD">دولار USD</SelectItem>
                          <SelectItem value="EGP">جنيه EGP</SelectItem>
                          <SelectItem value="EUR">يورو EUR</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-right">الموعد النهائي</label>
                      <Input
                        type="date"
                        value={formDeadline}
                        onChange={(e) => setFormDeadline(e.target.value)}
                        className="text-left"
                        dir="ltr"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-right">الحالة</label>
                      <Select value={formStatus} onValueChange={(val) => setFormStatus(val as GigStatus)}>
                        <SelectTrigger className="text-right">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">نشط</SelectItem>
                          <SelectItem value="completed">مكتمل</SelectItem>
                          <SelectItem value="cancelled">ملغي</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div />
                  </div>

                  <Separator />

                  <div>
                    <label className="block text-sm font-medium mb-1.5 text-right">الوصف</label>
                    <Textarea
                      placeholder="وصف المشروع..."
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      className="text-right min-h-[70px] resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1.5 text-right">ملاحظات</label>
                    <Textarea
                      placeholder="أي ملاحظات إضافية..."
                      value={formNotes}
                      onChange={(e) => setFormNotes(e.target.value)}
                      className="text-right min-h-[60px] resize-none"
                    />
                  </div>
                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                  <DialogClose asChild>
                    <Button variant="outline">إلغاء</Button>
                  </DialogClose>
                  <Button onClick={handleAddGig} disabled={!formTitle.trim() || !formAmount.trim()}>
                    إضافة المشروع
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>

        <CardContent>
          {gigsLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : gigs.length === 0 ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sm text-muted-foreground text-center py-12"
            >
              لا توجد مشاريع بعد. أضف أول مشروع!
            </motion.p>
          ) : (
            <div className="space-y-2 max-h-[500px] overflow-y-auto custom-scrollbar">
              <AnimatePresence mode="popLayout">
                {gigs.map((gig) => {
                  const daysRemaining = getDaysRemaining(gig.deadline);
                  const isOverdue = daysRemaining !== null && daysRemaining < 0;
                  const gigStatus = gig.status as GigStatus;

                  return (
                    <motion.div
                      key={gig.id}
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className={cn(
                        'group p-4 rounded-xl border transition-all hover:shadow-sm',
                        gigStatus === 'completed'
                          ? 'bg-emerald-500/5 border-emerald-500/20'
                          : gigStatus === 'cancelled'
                            ? 'bg-red-500/5 border-red-500/20'
                            : 'bg-blue-500/5 border-blue-500/20'
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={cn(
                            'w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
                            gigStatus === 'completed'
                              ? 'bg-emerald-500/15'
                              : gigStatus === 'cancelled'
                                ? 'bg-red-500/15'
                                : 'bg-blue-500/15'
                          )}
                        >
                          {gigStatus === 'completed' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : gigStatus === 'cancelled' ? (
                            <XCircle className="w-4 h-4 text-red-400" />
                          ) : (
                            <Clock className="w-4 h-4 text-blue-400" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium truncate">{gig.title}</span>
                            <Badge
                              className={cn(
                                'text-[10px] shrink-0',
                                gigStatus === 'completed'
                                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20'
                                  : gigStatus === 'cancelled'
                                    ? 'bg-red-500/15 text-red-400 border-red-500/20'
                                    : 'bg-amber-500/15 text-amber-400 border-amber-500/20'
                              )}
                            >
                              {statusLabels[gigStatus]}
                            </Badge>
                            <Badge
                              variant="outline"
                              className="text-[10px] shrink-0 border-blue-500/30 text-blue-400"
                            >
                              {formatCurrency(gig.amount, gig.currency)}
                            </Badge>
                          </div>

                          <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                            {gig.client && <span>العميل: {gig.client}</span>}
                            {gig.deadline && (
                              <span
                                className={cn(
                                  isOverdue && gigStatus === 'active' && 'text-red-400 font-medium'
                                )}
                              >
                                {isOverdue && gigStatus === 'active'
                                  ? 'متأخر'
                                  : daysRemaining !== null
                                    ? `باقي ${daysRemaining} يوم`
                                    : formatDate(gig.deadline)}
                              </span>
                            )}
                          </div>

                          {gig.description && (
                            <p className="text-xs text-muted-foreground line-clamp-2">
                              {gig.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleToggleGigStatus(gig)}
                            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                            title="تبديل الحالة"
                          >
                            <TrendingUp className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteGig(gig.id)}
                            className="w-7 h-7 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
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

      {/* ── Enhanced Saving Goals with Neon Styling ───────────────────────── */}
      <Card className="border-blue-500/20 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-blue-500/5">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <PiggyBank className="w-5 h-5 text-blue-400" />
              أهداف الادخار
              <Badge variant="secondary" className="text-xs">{goals.length}</Badge>
            </CardTitle>

            <Dialog open={goalDialogOpen} onOpenChange={setGoalDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5 border-blue-500/30 text-blue-400 hover:bg-blue-500/10 hover:text-blue-300"
                >
                  <Plus className="w-4 h-4" />
                  هدف جديد
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md" dir="rtl">
                <DialogHeader>
                  <DialogTitle className="text-right">إنشاء هدف ادخار جديد</DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-2">
                  <div className="grid grid-cols-[80px_1fr] gap-3 items-end">
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-right">الرمز</label>
                      <Input
                        placeholder="🎯"
                        value={goalEmoji}
                        onChange={(e) => setGoalEmoji(e.target.value)}
                        className="text-center text-2xl"
                        maxLength={4}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-right">عنوان الهدف</label>
                      <Input
                        placeholder="مثال: شراء لابتوب جديد"
                        value={goalTitle}
                        onChange={(e) => setGoalTitle(e.target.value)}
                        className="text-right"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-right">المبلغ المستهدف</label>
                      <Input
                        type="number"
                        placeholder="0.00"
                        value={goalTarget}
                        onChange={(e) => setGoalTarget(e.target.value)}
                        className="text-left"
                        dir="ltr"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-right">الموعد النهائي (اختياري)</label>
                      <Input
                        type="date"
                        value={goalDeadline}
                        onChange={(e) => setGoalDeadline(e.target.value)}
                        className="text-left"
                        dir="ltr"
                      />
                    </div>
                  </div>
                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                  <DialogClose asChild>
                    <Button variant="outline">إلغاء</Button>
                  </DialogClose>
                  <Button
                    onClick={handleAddGoal}
                    disabled={!goalTitle.trim() || !goalTarget.trim()}
                    className="bg-gradient-to-l from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
                  >
                    إنشاء الهدف
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>

        <CardContent>
          {goalsLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : goals.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
              <Target className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">لا توجد أهداف ادخار بعد. أنشئ أول هدف!</p>
            </motion.div>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto custom-scrollbar">
              <AnimatePresence mode="popLayout">
                {goals.map((goal) => {
                  const progress =
                    goal.targetAmount > 0
                      ? Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)
                      : 0;
                  const remaining = goal.targetAmount - goal.currentAmount;
                  const isComplete = goal.currentAmount >= goal.targetAmount;

                  return (
                    <motion.div
                      key={goal.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className={cn(
                        'p-4 rounded-xl border transition-all',
                        isComplete
                          ? 'bg-emerald-500/5 border-emerald-500/20'
                          : 'bg-card/80 border-blue-500/15'
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-2xl shrink-0 mt-0.5">{goal.emoji}</span>
                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-medium truncate">{goal.title}</h4>
                            {isComplete ? (
                              <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/20 text-[10px]">
                                تم التحقيق!
                              </Badge>
                            ) : (
                              <Badge className="bg-blue-500/15 text-blue-400 border-blue-500/20 text-[10px] flex items-center gap-1">
                                <Flame className="w-3 h-3" />
                                جاري التوفير
                              </Badge>
                            )}
                          </div>

                          {/* Neon Progress Bar */}
                          <div className="space-y-1.5">
                            <div className="w-full h-3 rounded-full bg-muted/50 overflow-hidden relative">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                transition={{ duration: 0.8, ease: 'easeOut' }}
                                className={cn(
                                  'h-full rounded-full relative',
                                  isComplete
                                    ? 'bg-emerald-400'
                                    : 'bg-gradient-to-l from-blue-400 via-purple-400 to-blue-500',
                                  !isComplete &&
                                    'shadow-[0_0_12px_rgba(96,165,250,0.5),0_0_24px_rgba(139,92,246,0.3)]'
                                )}
                              >
                                {/* Inner neon glow highlight */}
                                {!isComplete && (
                                  <div className="absolute inset-0 rounded-full bg-gradient-to-l from-white/20 via-transparent to-transparent" />
                                )}
                              </motion.div>
                            </div>
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                              <span>
                                {goal.currentAmount.toLocaleString('ar-SA')} من{' '}
                                {goal.targetAmount.toLocaleString('ar-SA')}
                              </span>
                              <span className={cn('font-medium tabular-nums', !isComplete && 'text-blue-400')}>
                                {progress.toFixed(1)}%
                              </span>
                            </div>
                          </div>

                          {goal.deadline && (
                            <p className="text-[11px] text-muted-foreground">
                              الموعد النهائي: {formatDate(goal.deadline)}
                              {!isComplete && remaining > 0 && (
                                <span className="mr-2">· المتبقي: {remaining.toLocaleString('ar-SA')}</span>
                              )}
                            </p>
                          )}

                          {/* Action buttons */}
                          <div className="flex items-center gap-2 pt-1">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs gap-1 border-blue-500/30 text-blue-400 hover:bg-blue-500/10 hover:text-blue-300"
                              onClick={() => {
                                setSelectedGoalId(goal.id);
                                setAddAmountDialogOpen(true);
                              }}
                            >
                              <Plus className="w-3 h-3" />
                              إضافة مبلغ
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 text-xs text-muted-foreground hover:text-destructive"
                              onClick={() => handleDeleteGoal(goal.id)}
                            >
                              <Trash2 className="w-3 h-3" />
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

      {/* ── Add Amount to Goal Dialog ─────────────────────────────────────── */}
      <Dialog open={addAmountDialogOpen} onOpenChange={setAddAmountDialogOpen}>
        <DialogContent className="sm:max-w-sm" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right flex items-center gap-2">
              <PiggyBank className="w-5 h-5 text-blue-400" />
              إضافة مبلغ إلى الهدف
            </DialogTitle>
          </DialogHeader>

          <div className="py-2">
            <label className="block text-sm font-medium mb-1.5 text-right">المبلغ المطلوب إضافته</label>
            <Input
              type="number"
              placeholder="0.00"
              value={addAmountValue}
              onChange={(e) => setAddAmountValue(e.target.value)}
              className="text-left"
              dir="ltr"
              autoFocus
            />
            {selectedGoalId && (
              <p className="text-xs text-muted-foreground mt-2">
                الهدف:{' '}
                <span className="font-medium text-foreground">
                  {goals.find((g) => g.id === selectedGoalId)?.title}
                </span>
                {' · '}
                الحالي:{' '}
                <span className="font-medium text-blue-400">
                  {goals.find((g) => g.id === selectedGoalId)?.currentAmount.toLocaleString('ar-SA')}
                </span>
              </p>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <DialogClose asChild>
              <Button variant="outline">إلغاء</Button>
            </DialogClose>
            <Button
              onClick={handleAddAmountToGoal}
              disabled={!addAmountValue.trim() || parseFloat(addAmountValue) <= 0}
              className="bg-gradient-to-l from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
            >
              إضافة المبلغ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
