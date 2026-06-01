'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Plus,
  Trash2,
  Target,
  DollarSign,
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
import { useStore, type FinanceRecord, type SavingGoal } from '@/store/useStore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

// ─── Constants ───────────────────────────────────────────────────────────────

const categoryLabels: Record<string, string> = {
  freelance: 'عمل حر',
  salary: 'راتب',
  course: 'دورة تعليمية',
  hardware: 'أجهزة ومعدات',
  travel: 'سفر',
  other: 'أخرى',
};

const categoryOptions = Object.keys(categoryLabels);

// ─── API helpers ────────────────────────────────────────────────────────────

function authHeaders(token: string) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

// ─── Component ──────────────────────────────────────────────────────────────

export default function FinanceTracker() {
  const { token } = useStore();
  const { toast } = useToast();

  // ── Finance state ──────────────────────────────────────────────────────────
  const [records, setRecords] = useState<FinanceRecord[]>([]);
  const [financeLoading, setFinanceLoading] = useState(false);

  // ── Saving goals state ─────────────────────────────────────────────────────
  const [goals, setGoals] = useState<SavingGoal[]>([]);
  const [goalsLoading, setGoalsLoading] = useState(false);

  // ── Add record form ────────────────────────────────────────────────────────
  const [recordDialogOpen, setRecordDialogOpen] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formType, setFormType] = useState<'income' | 'expense'>('income');
  const [formCategory, setFormCategory] = useState('other');
  const [formDate, setFormDate] = useState('');
  const [formDescription, setFormDescription] = useState('');

  // ── Add goal form ─────────────────────────────────────────────────────────
  const [goalDialogOpen, setGoalDialogOpen] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalEmoji, setGoalEmoji] = useState('🎯');
  const [goalDeadline, setGoalDeadline] = useState('');

  // ── Add amount to goal dialog ────────────────────────────────────────────
  const [addAmountDialogOpen, setAddAmountDialogOpen] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [addAmountValue, setAddAmountValue] = useState('');

  // ── Computed values ────────────────────────────────────────────────────────
  const totalIncome = records
    .filter((r) => r.type === 'income')
    .reduce((sum, r) => sum + r.amount, 0);

  const totalExpenses = records
    .filter((r) => r.type === 'expense')
    .reduce((sum, r) => sum + r.amount, 0);

  const netBalance = totalIncome - totalExpenses;

  // ── Data fetching ──────────────────────────────────────────────────────────
  const fetchRecords = async () => {
    if (!token) return;
    setFinanceLoading(true);
    try {
      const res = await fetch('/api/finance', {
        headers: authHeaders(token),
      });
      if (!res.ok) throw new Error('فشل في تحميل السجلات المالية');
      const data = await res.json();
      setRecords(data.records ?? []);
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء تحميل البيانات',
        variant: 'destructive',
      });
    } finally {
      setFinanceLoading(false);
    }
  };

  const fetchGoals = async () => {
    if (!token) return;
    setGoalsLoading(true);
    try {
      const res = await fetch('/api/saving-goals', {
        headers: authHeaders(token),
      });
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
  };

  useEffect(() => {
    fetchRecords();
    fetchGoals();
  }, [token]);

  // ── Record CRUD ───────────────────────────────────────────────────────────
  const resetRecordForm = () => {
    setFormTitle('');
    setFormAmount('');
    setFormType('income');
    setFormCategory('other');
    setFormDate('');
    setFormDescription('');
  };

  const handleAddRecord = async () => {
    if (!token || !formTitle.trim() || !formAmount.trim()) return;
    try {
      const res = await fetch('/api/finance', {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({
          title: formTitle.trim(),
          amount: parseFloat(formAmount),
          type: formType,
          category: formCategory,
          date: formDate || new Date().toISOString().split('T')[0],
          description: formDescription.trim(),
        }),
      });
      if (!res.ok) throw new Error('فشل في إضافة السجل المالي');
      const data = await res.json();
      setRecords((prev) => [data.record, ...prev]);
      resetRecordForm();
      setRecordDialogOpen(false);
      toast({
        title: 'تم بنجاح',
        description: 'تم إضافة السجل المالي بنجاح',
      });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء إضافة السجل',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteRecord = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/finance?id=${id}`, {
        method: 'DELETE',
        headers: authHeaders(token),
      });
      if (!res.ok) throw new Error('فشل في حذف السجل المالي');
      setRecords((prev) => prev.filter((r) => r.id !== id));
      toast({
        title: 'تم بنجاح',
        description: 'تم حذف السجل المالي',
      });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء حذف السجل',
        variant: 'destructive',
      });
    }
  };

  // ── Saving Goal CRUD ──────────────────────────────────────────────────────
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
      toast({
        title: 'تم بنجاح',
        description: 'تم إنشاء هدف الادخار بنجاح',
      });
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
        prev.map((g) =>
          g.id === selectedGoalId ? { ...g, currentAmount: newAmount } : g
        )
      );
      setAddAmountValue('');
      setAddAmountDialogOpen(false);
      setSelectedGoalId(null);
      toast({
        title: 'تم بنجاح',
        description: `تم إضافة ${amount.toLocaleString('ar-SA')} إلى الهدف`,
      });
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
      toast({
        title: 'تم بنجاح',
        description: 'تم حذف هدف الادخار',
      });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء حذف الهدف',
        variant: 'destructive',
      });
    }
  };

  // ── Format helpers ────────────────────────────────────────────────────────
  const formatCurrency = (value: number) =>
    value.toLocaleString('ar-SA', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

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

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* ── Summary Cards ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Income */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-emerald-500/20 bg-emerald-500/5">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">إجمالي الدخل</p>
                  <p className="text-lg font-bold text-emerald-400">
                    {formatCurrency(totalIncome)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Total Expenses */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/15 flex items-center justify-center">
                  <TrendingDown className="w-5 h-5 text-red-400" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">إجمالي المصروفات</p>
                  <p className="text-lg font-bold text-red-400">
                    {formatCurrency(totalExpenses)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Net Balance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card
            className={cn(
              'border-amber-500/20 bg-amber-500/5',
              netBalance < 0 && 'border-red-500/20 bg-red-500/5'
            )}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center',
                    netBalance >= 0
                      ? 'bg-amber-500/15'
                      : 'bg-red-500/15'
                  )}
                >
                  <Wallet
                    className={cn(
                      'w-5 h-5',
                      netBalance >= 0 ? 'text-amber-400' : 'text-red-400'
                    )}
                  />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">صافي الرصيد</p>
                  <p
                    className={cn(
                      'text-lg font-bold',
                      netBalance >= 0 ? 'text-amber-400' : 'text-red-400'
                    )}
                  >
                    {formatCurrency(netBalance)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* ── Transactions Section ────────────────────────────────────────────── */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-foreground" />
              السجلات المالية
              <Badge variant="secondary" className="text-xs">
                {records.length}
              </Badge>
            </CardTitle>

            {/* Add Record Dialog */}
            <Dialog open={recordDialogOpen} onOpenChange={setRecordDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-1.5">
                  <Plus className="w-4 h-4" />
                  إضافة سجل
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md" dir="rtl">
                <DialogHeader>
                  <DialogTitle className="text-right">إضافة سجل مالي جديد</DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-2">
                  <div>
                    <label className="block text-sm font-medium mb-1.5 text-right">العنوان</label>
                    <Input
                      placeholder="مثال: راتب شهر يناير"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      className="text-right"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-right">المبلغ</label>
                      <Input
                        type="number"
                        placeholder="0.00"
                        value={formAmount}
                        onChange={(e) => setFormAmount(e.target.value)}
                        className="text-left"
                        dir="ltr"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-right">النوع</label>
                      <Select
                        value={formType}
                        onValueChange={(val) => setFormType(val as 'income' | 'expense')}
                      >
                        <SelectTrigger className="text-right">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="income">دخل</SelectItem>
                          <SelectItem value="expense">مصروف</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-right">الفئة</label>
                      <Select value={formCategory} onValueChange={setFormCategory}>
                        <SelectTrigger className="text-right">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {categoryOptions.map((cat) => (
                            <SelectItem key={cat} value={cat}>
                              {categoryLabels[cat]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-right">التاريخ</label>
                      <Input
                        type="date"
                        value={formDate}
                        onChange={(e) => setFormDate(e.target.value)}
                        className="text-left"
                        dir="ltr"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1.5 text-right">الوصف (اختياري)</label>
                    <Textarea
                      placeholder="أضف وصفاً للسجل..."
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      className="text-right min-h-[80px] resize-none"
                    />
                  </div>
                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                  <DialogClose asChild>
                    <Button variant="outline">إلغاء</Button>
                  </DialogClose>
                  <Button
                    onClick={handleAddRecord}
                    disabled={!formTitle.trim() || !formAmount.trim()}
                  >
                    إضافة السجل
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>

        <CardContent>
          {financeLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : records.length === 0 ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sm text-muted-foreground text-center py-12"
            >
              لا توجد سجلات مالية بعد. أضف أول سجل!
            </motion.p>
          ) : (
            <div className="space-y-2 max-h-[420px] overflow-y-auto custom-scrollbar">
              <AnimatePresence mode="popLayout">
                {records.map((record) => (
                  <motion.div
                    key={record.id}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className={cn(
                      'group flex items-center gap-3 p-3 rounded-xl border transition-all hover:shadow-sm',
                      record.type === 'income'
                        ? 'bg-emerald-500/5 border-emerald-500/20'
                        : 'bg-red-500/5 border-red-500/20'
                    )}
                  >
                    <div
                      className={cn(
                        'w-9 h-9 rounded-lg flex items-center justify-center shrink-0',
                        record.type === 'income'
                          ? 'bg-emerald-500/15'
                          : 'bg-red-500/15'
                      )}
                    >
                      {record.type === 'income' ? (
                        <TrendingUp className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-400" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium truncate">
                          {record.title}
                        </span>
                        <Badge
                          variant="secondary"
                          className="text-[10px] shrink-0"
                        >
                          {categoryLabels[record.category] || record.category}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {formatDate(record.date)}
                        {record.description && ` · ${record.description}`}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={cn(
                          'text-sm font-bold tabular-nums',
                          record.type === 'income'
                            ? 'text-emerald-400'
                            : 'text-red-400'
                        )}
                      >
                        {record.type === 'income' ? '+' : '-'}
                        {formatCurrency(record.amount)}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteRecord(record.id)}
                        className="w-7 h-7 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Saving Goals Section ────────────────────────────────────────────── */}
      <Card className="border-amber-500/20 bg-amber-500/5">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <PiggyBank className="w-5 h-5 text-amber-400" />
              أهداف الادخار
              <Badge variant="secondary" className="text-xs">
                {goals.length}
              </Badge>
            </CardTitle>

            {/* Add Goal Dialog */}
            <Dialog open={goalDialogOpen} onOpenChange={setGoalDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="gap-1.5 border-amber-500/30 text-amber-400 hover:bg-amber-500/10 hover:text-amber-300">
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
                    className="bg-amber-500 hover:bg-amber-600 text-white"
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
              <div className="w-6 h-6 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : goals.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <Target className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                لا توجد أهداف ادخار بعد. أنشئ أول هدف!
              </p>
            </motion.div>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto custom-scrollbar">
              <AnimatePresence mode="popLayout">
                {goals.map((goal) => {
                  const progress =
                    goal.targetAmount > 0
                      ? Math.min(
                          (goal.currentAmount / goal.targetAmount) * 100,
                          100
                        )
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
                          : 'bg-card border-border/50'
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-2xl shrink-0 mt-0.5">
                          {goal.emoji}
                        </span>
                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-medium truncate">
                              {goal.title}
                            </h4>
                            {isComplete && (
                              <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/20 text-[10px]">
                                تم التحقيق!
                              </Badge>
                            )}
                          </div>

                          {/* Progress Bar */}
                          <div className="space-y-1">
                            <div className="w-full h-2.5 rounded-full bg-muted/50 overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                transition={{ duration: 0.6, ease: 'easeOut' }}
                                className={cn(
                                  'h-full rounded-full',
                                  isComplete
                                    ? 'bg-emerald-400'
                                    : 'bg-amber-400'
                                )}
                              />
                            </div>
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                              <span>
                                {formatCurrency(goal.currentAmount)} من{' '}
                                {formatCurrency(goal.targetAmount)}
                              </span>
                              <span className="font-medium tabular-nums">
                                {progress.toFixed(1)}%
                              </span>
                            </div>
                          </div>

                          {goal.deadline && (
                            <p className="text-[11px] text-muted-foreground">
                              الموعد النهائي: {formatDate(goal.deadline)}
                              {!isComplete && (
                                <span className="mr-2">
                                  · المتبقي: {formatCurrency(remaining > 0 ? remaining : 0)}
                                </span>
                              )}
                            </p>
                          )}

                          {/* Action buttons */}
                          <div className="flex items-center gap-2 pt-1">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs gap-1 border-amber-500/30 text-amber-400 hover:bg-amber-500/10 hover:text-amber-300"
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
              <PiggyBank className="w-5 h-5 text-amber-400" />
              إضافة مبلغ إلى الهدف
            </DialogTitle>
          </DialogHeader>

          <div className="py-2">
            <label className="block text-sm font-medium mb-1.5 text-right">
              المبلغ المطلوب إضافته
            </label>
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
                <span className="font-medium text-amber-400">
                  {formatCurrency(goals.find((g) => g.id === selectedGoalId)?.currentAmount ?? 0)}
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
              className="bg-amber-500 hover:bg-amber-600 text-white"
            >
              إضافة المبلغ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
