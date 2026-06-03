'use client';

import { useStore } from '@/store/useStore';
import { motion } from 'framer-motion';
import SmartGreeting from './SmartGreeting';
import StatsCards from './StatsCards';
import {
  CheckCircle2, Circle, ListChecks, Flame, Timer, Code2, Clapperboard,
  Wallet, Server, Bell, FileUp, Plug, Briefcase, GraduationCap, Trophy,
  BookOpen, Sparkles, Droplets, Calendar, Headphones, Users, TreePine,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { ActiveSection } from '@/store/useStore';

const sectionCards: { id: ActiveSection; label: string; icon: React.ElementType; color: string; bg: string }[] = [
  { id: 'tasks', label: 'إدارة المهام', icon: ListChecks, color: 'text-sky-400', bg: 'bg-sky-500/10' },
  { id: 'focus', label: 'التركيز والتحديات', icon: Timer, color: 'text-orange-400', bg: 'bg-orange-500/10' },
  { id: 'habits', label: 'العادات الإيجابية', icon: Flame, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  { id: 'knowledge', label: 'مستودع المعرفة', icon: Code2, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { id: 'content', label: 'تخطيط المحتوى', icon: Clapperboard, color: 'text-purple-400', bg: 'bg-purple-500/10' },
  { id: 'finance', label: 'المالية والميزانية', icon: Wallet, color: 'text-green-400', bg: 'bg-green-500/10' },
  { id: 'freelance', label: 'العمل الحر', icon: Briefcase, color: 'text-teal-400', bg: 'bg-teal-500/10' },
  { id: 'university', label: 'المساعد الأكاديمي', icon: GraduationCap, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { id: 'servers', label: 'مراقبة الخوادم', icon: Server, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  { id: 'notifications', label: 'التنبيهات الآلية', icon: Bell, color: 'text-rose-400', bg: 'bg-rose-500/10' },
  { id: 'files', label: 'إدارة الملفات', icon: FileUp, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
  { id: 'integrations', label: 'التكاملات الخارجية', icon: Plug, color: 'text-violet-400', bg: 'bg-violet-500/10' },
  { id: 'leisure', label: 'ركن الترفيه', icon: Trophy, color: 'text-red-400', bg: 'bg-red-500/10' },
  { id: 'journal', label: 'اليوميات', icon: BookOpen, color: 'text-pink-400', bg: 'bg-pink-500/10' },
  // New sections
  { id: 'spiritual', label: 'الركن الإيماني', icon: Sparkles, color: 'text-emerald-300', bg: 'bg-emerald-500/10' },
  { id: 'health', label: 'الصحة والطاقة', icon: Droplets, color: 'text-sky-300', bg: 'bg-sky-500/10' },
  { id: 'schedule', label: 'الجدول الزمني', icon: Calendar, color: 'text-violet-300', bg: 'bg-violet-500/10' },
  { id: 'ambient', label: 'أصوات التركيز', icon: Headphones, color: 'text-purple-300', bg: 'bg-purple-500/10' },
  { id: 'crm', label: 'إدارة العلاقات', icon: Users, color: 'text-pink-300', bg: 'bg-pink-500/10' },
  { id: 'skills', label: 'شجرة المهارات', icon: TreePine, color: 'text-lime-400', bg: 'bg-lime-500/10' },
];

export default function DashboardHome() {
  const { tasks, habits, user, setActiveSection } = useStore();
  const dailyPlanTasks = tasks.filter((t) => t.isDailyPlan);
  const positiveHabits = habits.filter((h) => h.type === 'positive');
  const breakerHabits = habits.filter((h) => h.type === 'breaker');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Greeting with user name */}
      <SmartGreeting />

      {/* Stats */}
      <StatsCards />

      {/* Quick Access - Daily Plan */}
      {dailyPlanTasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <ListChecks className="w-4 h-4 text-amber-400" />
                  خطة اليوم السريعة
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setActiveSection('tasks')} className="text-xs text-amber-400">
                  عرض الكل ←
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {dailyPlanTasks.slice(0, 5).map((task) => (
                  <div key={task.id} className="flex items-center gap-2 text-sm">
                    {task.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-muted-foreground shrink-0" />
                    )}
                    <span className={task.completed ? 'line-through text-muted-foreground' : ''}>
                      {task.title}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Quick Access - Active Challenges */}
      {breakerHabits.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border-red-500/20 bg-red-500/5">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Flame className="w-4 h-4 text-red-400" />
                  التحديات النشطة
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setActiveSection('focus')} className="text-xs text-red-400">
                  عرض الكل ←
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {breakerHabits.map((h) => (
                  <Badge key={h.id} variant="outline" className="border-red-500/30 text-red-400 text-xs">
                    {h.emoji} {h.name} — {h.streak > 0 ? `${h.streak} يوم` : 'بدأ للتو'}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Section Quick Access Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <h2 className="text-base font-semibold mb-3">الأقسام</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-3">
          {sectionCards.map((section, i) => {
            const Icon = section.icon;
            return (
              <motion.div
                key={section.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + i * 0.04 }}
              >
                <Card
                  className="border-border/50 cursor-pointer hover:shadow-md transition-all hover:-translate-y-0.5"
                  onClick={() => setActiveSection(section.id)}
                >
                  <CardContent className="p-3 flex flex-col items-center text-center gap-2">
                    <div className={`p-2.5 rounded-xl ${section.bg}`}>
                      <Icon className={`w-4 h-4 ${section.color}`} />
                    </div>
                    <span className="text-xs font-medium">{section.label}</span>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
