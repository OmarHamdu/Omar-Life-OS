'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy,
  Gamepad2,
  Plus,
  Trash2,
  Star,
  Swords,
  MapPin,
  Calendar,
  PenLine,
  LayoutGrid,
  User,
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useStore } from '@/store/useStore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

// ─── Types ──────────────────────────────────────────────────────────────────

interface GameNote {
  id: string;
  category: string;
  title: string;
  content: string;
  gameName?: string;
  formation?: string;
  rating?: number;
  createdAt: string;
  updatedAt?: string;
}

interface MatchData {
  team1: string;
  team1Score: number;
  team2: string;
  team2Score: number;
  competition: string;
  matchDate: string;
}

// ─── Constants ─────────────────────────────────────────────────────────────

const AHLY_RED = '#C8102E';

const competitionPresets = [
  { value: 'الدوري المصري', label: 'الدوري المصري', color: 'bg-amber-500/15 text-amber-400 border-amber-500/20' },
  { value: 'دوري أبطال أفريقيا', label: 'دوري أبطال أفريقيا', color: 'bg-blue-500/15 text-blue-400 border-blue-500/20' },
  { value: 'دوري أبطال أوروبا', label: 'دوري أبطال أوروبا', color: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/20' },
  { value: 'الدوري الإنجليزي', label: 'الدوري الإنجليزي', color: 'bg-purple-500/15 text-purple-400 border-purple-500/20' },
  { value: 'الدوري الإسباني', label: 'الدوري الإسباني', color: 'bg-orange-500/15 text-orange-400 border-orange-500/20' },
];

const gameCategories = [
  { value: 'tactic', label: 'تكتيك', color: 'bg-sky-500/15 text-sky-400 border-sky-500/20' },
  { value: 'formation', label: 'خطاطة', color: 'bg-violet-500/15 text-violet-400 border-violet-500/20' },
  { value: 'player', label: 'لاعب', color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' },
  { value: 'match_report', label: 'تقرير مباراة', color: 'bg-red-500/15 text-red-400 border-red-500/20' },
  { value: 'general', label: 'عام', color: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/20' },
];

const reflectionPrompts = [
  'ما أبرز إنجاز اليوم؟',
  'ما الذي تعلمته اليوم؟',
  'ما الذي تشكر الله عليه اليوم؟',
  'ما الذي تريد تحسينه غداً؟',
  'كيف كان يومك من 1 إلى 10؟',
];

function getCompetitionStyle(competition: string) {
  return competitionPresets.find((c) => c.value === competition)?.color ?? 'bg-muted/50 text-muted-foreground border-border/30';
}

function getCategoryStyle(category: string) {
  return gameCategories.find((c) => c.value === category)?.color ?? 'bg-muted/50 text-muted-foreground border-border/30';
}

function authHeaders(token: string) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

// ─── Formation Diagram ──────────────────────────────────────────────────────

function FormationDiagram({ formation }: { formation: string }) {
  const positions = parseFormation(formation);
  const lineCounts = parseFormationNumbers(formation);

  return (
    <div className="mt-2 rounded-lg overflow-hidden border border-border/30 bg-muted/30 p-3">
      {/* Pitch background */}
      <div className="relative rounded-md overflow-hidden" style={{ minHeight: 140 }}>
        {/* Field markings */}
        <div className="absolute inset-0 border-2 border-emerald-700/20 rounded-md">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[40%] h-1/3 border-b-2 border-x-2 border-emerald-700/20 rounded-b-lg" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[40%] h-1/3 border-t-2 border-x-2 border-emerald-700/20 rounded-t-lg" />
          <div className="absolute top-1/2 left-0 right-0 h-px bg-emerald-700/20" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-2 border-emerald-700/20" />
        </div>

        {/* Player positions */}
        <div className="relative z-10 flex flex-col items-center justify-between py-4 gap-2" style={{ minHeight: 130 }}>
          {/* GK */}
          <div className="flex justify-center w-full">
            <PlayerDot label="حارس" />
          </div>
          {/* Lines */}
          {lineCounts.map((count, lineIdx) => (
            <div key={lineIdx} className="flex justify-center w-full gap-2 px-6">
              {Array.from({ length: count }).map((_, i) => (
                <PlayerDot key={i} label={positions[lineIdx]?.[i] ?? ''} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PlayerDot({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <div
        className="w-6 h-6 rounded-full flex items-center justify-center text-[8px] font-bold text-white shadow-sm"
        style={{ backgroundColor: AHLY_RED }}
      >
        {label ? label.charAt(0) : '·'}
      </div>
      {label && (
        <span className="text-[8px] text-muted-foreground leading-tight max-w-[40px] truncate">
          {label}
        </span>
      )}
    </div>
  );
}

function getLinePositions(lineCount: number, isBack: boolean): string[] {
  if (isBack) {
    switch (lineCount) {
      case 2: return ['م. أيمن', 'م. أيسر'];
      case 3: return ['م. أيمن', 'قلب', 'م. أيسر'];
      case 4: return ['يمين', 'قلب1', 'قلب2', 'يسار'];
      case 5: return ['يمين', 'ق. يمين', 'ق. يسار', 'يسار', 'سوابر'];
      default: return Array.from({ length: lineCount }, () => '');
    }
  }
  switch (lineCount) {
    case 1: return ['محور'];
    case 2: return ['يمين', 'يسار'];
    case 3: return ['يمين', 'محور', 'يسار'];
    case 4: return ['ر. أيمن', 'ر. أيسر', 'م. أيمن', 'م. أيسر'];
    case 5: return ['ر. أيمن', 'ر. أيسر', 'مهاجم', 'م. أيمن', 'م. أيسر'];
    default: return Array.from({ length: lineCount }, () => '');
  }
}

function parseFormation(formation: string): string[][] {
  const lines = parseFormationNumbers(formation);
  const totalLines = lines.length;
  return lines.map((count, idx) => {
    const isBack = idx < Math.floor(totalLines / 2);
    return getLinePositions(count, isBack);
  });
}

function parseFormationNumbers(formation: string): number[] {
  const parts = formation.split('-').map(Number);
  if (parts.some(isNaN)) return [4, 4, 2];
  return parts;
}

// ─── Star Rating ─────────────────────────────────────────────────────────────

function StarRating({ rating, onRate, size = 'sm' }: { rating: number; onRate?: (v: number) => void; size?: 'sm' | 'md' }) {
  const sizeClass = size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5';
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!onRate}
          onClick={() => onRate?.(star)}
          className={cn(
            'transition-colors',
            onRate ? 'cursor-pointer hover:scale-110' : 'cursor-default'
          )}
        >
          <Star
            className={cn(
              sizeClass,
              star <= rating
                ? 'fill-amber-400 text-amber-400'
                : 'text-muted-foreground/30'
            )}
          />
        </button>
      ))}
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────────────────────

export default function LeisureZone() {
  const { token } = useStore();
  const { toast } = useToast();

  // ── Shared state ──────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState('football');
  const [loading, setLoading] = useState(false);

  // ── Football (match reports) state ─────────────────────────────────────────
  const [matches, setMatches] = useState<GameNote[]>([]);
  const [matchDialogOpen, setMatchDialogOpen] = useState(false);
  const [matchTeam1, setMatchTeam1] = useState('');
  const [matchTeam1Score, setMatchTeam1Score] = useState('');
  const [matchTeam2, setMatchTeam2] = useState('');
  const [matchTeam2Score, setMatchTeam2Score] = useState('');
  const [matchDate, setMatchDate] = useState('');
  const [matchCompetition, setMatchCompetition] = useState('');

  // ── Gaming notebook state ───────────────────────────────────────────────────
  const [notes, setNotes] = useState<GameNote[]>([]);
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteGameName, setNoteGameName] = useState('eFootball');
  const [noteCategory, setNoteCategory] = useState('general');
  const [noteFormation, setNoteFormation] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteRating, setNoteRating] = useState(0);
  const [expandedNoteId, setExpandedNoteId] = useState<string | null>(null);

  // ── Data fetching ──────────────────────────────────────────────────────────
  const fetchGameNotes = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/game-notes', {
        headers: authHeaders(token),
      });
      if (!res.ok) throw new Error('فشل في تحميل البيانات');
      const data = await res.json();
      const allNotes: GameNote[] = data.notes ?? [];
      setMatches(allNotes.filter((n) => n.category === 'match_report'));
      setNotes(allNotes.filter((n) => n.category !== 'match_report'));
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
    fetchGameNotes();
  }, [token]);

  // ── Match CRUD ─────────────────────────────────────────────────────────────
  const resetMatchForm = () => {
    setMatchTeam1('');
    setMatchTeam1Score('');
    setMatchTeam2('');
    setMatchTeam2Score('');
    setMatchDate('');
    setMatchCompetition('');
  };

  const handleAddMatch = async () => {
    if (!token || !matchTeam1.trim() || !matchTeam2.trim()) return;
    try {
      const matchData: MatchData = {
        team1: matchTeam1.trim(),
        team1Score: parseInt(matchTeam1Score) || 0,
        team2: matchTeam2.trim(),
        team2Score: parseInt(matchTeam2Score) || 0,
        competition: matchCompetition || 'أخرى',
        matchDate: matchDate || new Date().toISOString().split('T')[0],
      };

      const res = await fetch('/api/game-notes', {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({
          category: 'match_report',
          title: `${matchData.team1} vs ${matchData.team2}`,
          content: JSON.stringify(matchData),
        }),
      });
      if (!res.ok) throw new Error('فشل في إضافة نتيجة المباراة');
      const data = await res.json();
      setMatches((prev) => [data.note, ...prev]);
      resetMatchForm();
      setMatchDialogOpen(false);
      toast({
        title: 'تم بنجاح',
        description: 'تم إضافة نتيجة المباراة',
      });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء إضافة النتيجة',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteMatch = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/game-notes?id=${id}`, {
        method: 'DELETE',
        headers: authHeaders(token),
      });
      if (!res.ok) throw new Error('فشل في حذف المباراة');
      setMatches((prev) => prev.filter((m) => m.id !== id));
      toast({
        title: 'تم بنجاح',
        description: 'تم حذف نتيجة المباراة',
      });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء الحذف',
        variant: 'destructive',
      });
    }
  };

  // ── Gaming Note CRUD ─────────────────────────────────────────────────────
  const resetNoteForm = () => {
    setNoteTitle('');
    setNoteGameName('eFootball');
    setNoteCategory('general');
    setNoteFormation('');
    setNoteContent('');
    setNoteRating(0);
  };

  const handleAddNote = async () => {
    if (!token || !noteTitle.trim()) return;
    try {
      const res = await fetch('/api/game-notes', {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({
          category: noteCategory,
          title: noteTitle.trim(),
          content: noteContent.trim(),
          gameName: noteGameName.trim(),
          formation: noteCategory === 'formation' ? noteFormation.trim() : undefined,
          rating: noteRating > 0 ? noteRating : undefined,
        }),
      });
      if (!res.ok) throw new Error('فشل في إضافة الملاحظة');
      const data = await res.json();
      setNotes((prev) => [data.note, ...prev]);
      resetNoteForm();
      setNoteDialogOpen(false);
      toast({
        title: 'تم بنجاح',
        description: 'تم إضافة الملاحظة بنجاح',
      });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء إضافة الملاحظة',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteNote = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/game-notes?id=${id}`, {
        method: 'DELETE',
        headers: authHeaders(token),
      });
      if (!res.ok) throw new Error('فشل في حذف الملاحظة');
      setNotes((prev) => prev.filter((n) => n.id !== id));
      if (expandedNoteId === id) setExpandedNoteId(null);
      toast({
        title: 'تم بنجاح',
        description: 'تم حذف الملاحظة',
      });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء الحذف',
        variant: 'destructive',
      });
    }
  };

  // ── Helpers ────────────────────────────────────────────────────────────────
  const parseMatchContent = (content: string): MatchData | null => {
    try {
      return JSON.parse(content) as MatchData;
    } catch {
      return null;
    }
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

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <Card className="border-border/50 overflow-hidden">
        <div
          className="h-1"
          style={{
            background: `linear-gradient(to left, ${AHLY_RED}, ${AHLY_RED}88, transparent)`,
          }}
        />
        <CardHeader className="pb-3">
          <CardTitle className="text-xl flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${AHLY_RED}20` }}
            >
              <Trophy className="w-4 h-4" style={{ color: AHLY_RED }} />
            </div>
            منطقة الترفيه
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full">
              <TabsTrigger value="football" className="flex-1 gap-1.5">
                <Swords className="w-3.5 h-3.5" />
                شريط أخبار الكورة
              </TabsTrigger>
              <TabsTrigger value="gaming" className="flex-1 gap-1.5">
                <Gamepad2 className="w-3.5 h-3.5" />
                مفكرة الجيمينج
              </TabsTrigger>
            </TabsList>

            {/* ═══════════════════════════════════════════════════════════════ */}
            {/* Tab 1: Football News                                          */}
            {/* ═══════════════════════════════════════════════════════════════ */}
            <TabsContent value="football" className="mt-4 space-y-4">
              {/* Action Bar */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Swords className="w-4 h-4" style={{ color: AHLY_RED }} />
                  <span className="text-sm font-medium">
                    النتائج والمباريات
                  </span>
                  <Badge variant="secondary" className="text-[10px]">
                    {matches.length}
                  </Badge>
                </div>

                <Dialog open={matchDialogOpen} onOpenChange={setMatchDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      size="sm"
                      className="gap-1.5"
                      style={{
                        backgroundColor: AHLY_RED,
                        borderColor: AHLY_RED,
                      }}
                    >
                      <Plus className="w-4 h-4" />
                      إضافة نتيجة
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md" dir="rtl">
                    <DialogHeader>
                      <DialogTitle className="text-right flex items-center gap-2">
                        <Swords className="w-5 h-5" style={{ color: AHLY_RED }} />
                        إضافة نتيجة مباراة
                      </DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4 py-2">
                      {/* Competition Quick Select */}
                      <div>
                        <Label className="block text-sm font-medium mb-2 text-right">
                          البطولة
                        </Label>
                        <div className="flex flex-wrap gap-2">
                          {competitionPresets.map((comp) => (
                            <button
                              key={comp.value}
                              type="button"
                              onClick={() => setMatchCompetition(comp.value)}
                              className={cn(
                                'px-3 py-1 rounded-full text-xs font-medium transition-all border',
                                matchCompetition === comp.value
                                  ? comp.color
                                  : 'bg-muted/50 border-border/30 text-muted-foreground hover:bg-muted'
                              )}
                            >
                              {comp.label}
                            </button>
                          ))}
                        </div>
                        <Input
                          placeholder="أو اكتب اسم البطولة..."
                          value={matchCompetition}
                          onChange={(e) => setMatchCompetition(e.target.value)}
                          className="mt-2 text-right"
                        />
                      </div>

                      {/* Teams & Scores */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="flex-1">
                            <Label className="block text-sm font-medium mb-1 text-right">
                              الفريق الأول
                            </Label>
                            <Input
                              placeholder="مثال: الأهلي"
                              value={matchTeam1}
                              onChange={(e) => setMatchTeam1(e.target.value)}
                              className="text-right"
                            />
                          </div>
                          <div className="w-16 pt-5">
                            <Input
                              type="number"
                              placeholder="0"
                              value={matchTeam1Score}
                              onChange={(e) => setMatchTeam1Score(e.target.value)}
                              className="text-center text-lg font-bold"
                              dir="ltr"
                            />
                          </div>
                        </div>

                        <div className="text-center text-sm font-bold text-muted-foreground">
                          VS
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="flex-1">
                            <Label className="block text-sm font-medium mb-1 text-right">
                              الفريق الثاني
                            </Label>
                            <Input
                              placeholder="مثال: الزمالك"
                              value={matchTeam2}
                              onChange={(e) => setMatchTeam2(e.target.value)}
                              className="text-right"
                            />
                          </div>
                          <div className="w-16 pt-5">
                            <Input
                              type="number"
                              placeholder="0"
                              value={matchTeam2Score}
                              onChange={(e) => setMatchTeam2Score(e.target.value)}
                              className="text-center text-lg font-bold"
                              dir="ltr"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Match Date */}
                      <div>
                        <Label className="block text-sm font-medium mb-1 text-right">
                          تاريخ المباراة
                        </Label>
                        <Input
                          type="date"
                          value={matchDate}
                          onChange={(e) => setMatchDate(e.target.value)}
                          className="text-left"
                          dir="ltr"
                        />
                      </div>
                    </div>

                    <DialogFooter className="gap-2 sm:gap-0">
                      <DialogClose asChild>
                        <Button variant="outline">إلغاء</Button>
                      </DialogClose>
                      <Button
                        onClick={handleAddMatch}
                        disabled={!matchTeam1.trim() || !matchTeam2.trim()}
                        style={{
                          backgroundColor: AHLY_RED,
                          borderColor: AHLY_RED,
                        }}
                      >
                        إضافة النتيجة
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              {/* Matches List (Sports Ticker) */}
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div
                    className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin"
                    style={{ borderColor: AHLY_RED, borderTopColor: 'transparent' }}
                  />
                </div>
              ) : matches.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12"
                >
                  <Trophy
                    className="w-10 h-10 mx-auto mb-3"
                    style={{ color: `${AHLY_RED}40` }}
                  />
                  <p className="text-sm text-muted-foreground">
                    لا توجد نتائج مباريات بعد. أضف أول نتيجة!
                  </p>
                </motion.div>
              ) : (
                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                  <AnimatePresence mode="popLayout">
                    {matches.map((match) => {
                      const matchData = parseMatchContent(match.content);
                      if (!matchData) return null;

                      return (
                        <motion.div
                          key={match.id}
                          layout
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          className="group relative rounded-xl border border-border/50 bg-card p-4 hover:shadow-sm transition-all"
                        >
                          {/* Red accent line */}
                          <div
                            className="absolute top-0 right-0 w-1 h-full rounded-r-xl"
                            style={{ backgroundColor: AHLY_RED }}
                          />

                          <div className="flex items-center gap-3 pr-2">
                            {/* Competition badge */}
                            <div className="shrink-0">
                              <span
                                className={cn(
                                  'inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border',
                                  getCompetitionStyle(matchData.competition)
                                )}
                              >
                                <MapPin className="w-2.5 h-2.5 ml-1" />
                                {matchData.competition}
                              </span>
                            </div>

                            {/* Match Score */}
                            <div className="flex-1 flex items-center justify-center gap-3">
                              <span className="text-sm font-semibold text-right flex-1 truncate">
                                {matchData.team1}
                              </span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span
                                  className="w-8 h-8 rounded-lg flex items-center justify-center text-lg font-bold"
                                  style={{ backgroundColor: `${AHLY_RED}15`, color: AHLY_RED }}
                                >
                                  {matchData.team1Score}
                                </span>
                                <span className="text-xs text-muted-foreground font-medium">-</span>
                                <span
                                  className="w-8 h-8 rounded-lg flex items-center justify-center text-lg font-bold"
                                  style={{ backgroundColor: `${AHLY_RED}15`, color: AHLY_RED }}
                                >
                                  {matchData.team2Score}
                                </span>
                              </div>
                              <span className="text-sm font-semibold text-left flex-1 truncate">
                                {matchData.team2}
                              </span>
                            </div>

                            {/* Date & Delete */}
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {formatDate(matchData.matchDate)}
                              </span>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteMatch(match.id)}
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
            </TabsContent>

            {/* ═══════════════════════════════════════════════════════════════ */}
            {/* Tab 2: Gaming Notebook                                        */}
            {/* ═══════════════════════════════════════════════════════════════ */}
            <TabsContent value="gaming" className="mt-4 space-y-4">
              {/* Action Bar */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Gamepad2 className="w-4 h-4 text-violet-400" />
                  <span className="text-sm font-medium">
                    ملاحظات الجيمينج
                  </span>
                  <Badge variant="secondary" className="text-[10px]">
                    {notes.length}
                  </Badge>
                </div>

                <Dialog open={noteDialogOpen} onOpenChange={setNoteDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="gap-1.5 bg-violet-500 hover:bg-violet-600 border-violet-500">
                      <Plus className="w-4 h-4" />
                      ملاحظة جديدة
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md" dir="rtl">
                    <DialogHeader>
                      <DialogTitle className="text-right flex items-center gap-2">
                        <PenLine className="w-5 h-5 text-violet-400" />
                        إضافة ملاحظة جيمينج
                      </DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4 py-2">
                      {/* Title */}
                      <div>
                        <Label className="block text-sm font-medium mb-1.5 text-right">
                          العنوان
                        </Label>
                        <Input
                          placeholder="عنوان الملاحظة..."
                          value={noteTitle}
                          onChange={(e) => setNoteTitle(e.target.value)}
                          className="text-right"
                        />
                      </div>

                      {/* Game Name */}
                      <div>
                        <Label className="block text-sm font-medium mb-1.5 text-right">
                          اسم اللعبة
                        </Label>
                        <Input
                          placeholder="eFootball"
                          value={noteGameName}
                          onChange={(e) => setNoteGameName(e.target.value)}
                          className="text-right"
                        />
                      </div>

                      {/* Category */}
                      <div>
                        <Label className="block text-sm font-medium mb-2 text-right">
                          الفئة
                        </Label>
                        <div className="flex flex-wrap gap-2">
                          {gameCategories.map((cat) => (
                            <button
                              key={cat.value}
                              type="button"
                              onClick={() => setNoteCategory(cat.value)}
                              className={cn(
                                'flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border',
                                noteCategory === cat.value
                                  ? cat.color
                                  : 'bg-muted/50 border-border/30 text-muted-foreground hover:bg-muted'
                              )}
                            >
                              {cat.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Formation (only for formation category) */}
                      {noteCategory === 'formation' && (
                        <div>
                          <Label className="block text-sm font-medium mb-1.5 text-right">
                            <LayoutGrid className="w-3.5 h-3.5 inline ml-1" />
                            الخطة (مثال: 4-2-2-2)
                          </Label>
                          <Input
                            placeholder="4-2-2-2"
                            value={noteFormation}
                            onChange={(e) => setNoteFormation(e.target.value)}
                            className="text-center"
                            dir="ltr"
                          />
                        </div>
                      )}

                      {/* Rating */}
                      <div>
                        <Label className="block text-sm font-medium mb-1.5 text-right">
                          التقييم
                        </Label>
                        <StarRating rating={noteRating} onRate={setNoteRating} size="md" />
                      </div>

                      {/* Content */}
                      <div>
                        <Label className="block text-sm font-medium mb-1.5 text-right">
                          المحتوى
                        </Label>
                        <Textarea
                          placeholder="اكتب ملاحظاتك هنا..."
                          value={noteContent}
                          onChange={(e) => setNoteContent(e.target.value)}
                          className="text-right min-h-[100px] resize-none"
                        />
                      </div>
                    </div>

                    <DialogFooter className="gap-2 sm:gap-0">
                      <DialogClose asChild>
                        <Button variant="outline">إلغاء</Button>
                      </DialogClose>
                      <Button
                        onClick={handleAddNote}
                        disabled={!noteTitle.trim()}
                        className="bg-violet-500 hover:bg-violet-600 border-violet-500"
                      >
                        إضافة الملاحظة
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              {/* Notes Grid */}
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-6 h-6 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : notes.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12"
                >
                  <Gamepad2 className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">
                    لا توجد ملاحظات جيمينج بعد. أضف أول ملاحظة!
                  </p>
                </motion.div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[600px] overflow-y-auto">
                  <AnimatePresence mode="popLayout">
                    {notes.map((note) => {
                      const isExpanded = expandedNoteId === note.id;
                      const categoryStyle = getCategoryStyle(note.category);
                      const categoryLabel = gameCategories.find((c) => c.value === note.category)?.label ?? note.category;

                      return (
                        <motion.div
                          key={note.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          className="group rounded-xl border border-border/50 bg-card p-4 hover:shadow-sm transition-all"
                        >
                          {/* Header */}
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <h4 className="text-sm font-semibold truncate flex-1">{note.title}</h4>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteNote(note.id)}
                              className="w-7 h-7 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>

                          {/* Badges */}
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <Badge
                              variant="outline"
                              className="text-[10px] bg-violet-500/10 text-violet-400 border-violet-500/20"
                            >
                              <Gamepad2 className="w-2.5 h-2.5 ml-1" />
                              {note.gameName || 'eFootball'}
                            </Badge>
                            <span
                              className={cn(
                                'inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border',
                                categoryStyle
                              )}
                            >
                              {categoryLabel}
                            </span>
                            {note.formation && (
                              <Badge
                                variant="outline"
                                className="text-[10px] bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                              >
                                <LayoutGrid className="w-2.5 h-2.5 ml-1" />
                                {note.formation}
                              </Badge>
                            )}
                          </div>

                          {/* Rating */}
                          {note.rating && note.rating > 0 && (
                            <div className="mb-2">
                              <StarRating rating={note.rating} size="sm" />
                            </div>
                          )}

                          {/* Content Preview */}
                          <p
                            className="text-xs text-muted-foreground cursor-pointer"
                            onClick={() => setExpandedNoteId(isExpanded ? null : note.id)}
                          >
                            {isExpanded ? note.content : (note.content.length > 100 ? note.content.slice(0, 100) + '...' : note.content)}
                          </p>

                          {/* Formation Diagram */}
                          {note.category === 'formation' && note.formation && (
                            <FormationDiagram formation={note.formation} />
                          )}

                          {/* Date */}
                          <p className="text-[10px] text-muted-foreground/60 mt-2">
                            {formatDateTime(note.createdAt)}
                          </p>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </motion.div>
  );
}
