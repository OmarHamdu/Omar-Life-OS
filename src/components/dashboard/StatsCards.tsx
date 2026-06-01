'use client';

import { useStore } from '@/store/useStore';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Circle,
  TrendingUp,
  Target,
  ListTodo,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function StatsCards() {
  const { tasks } = useStore();
  const totalTasks = tasks.filter((t) => !t.isDailyPlan).length;
  const completedTasks = tasks.filter((t) => t.completed && !t.isDailyPlan).length;
  const remainingTasks = totalTasks - completedTasks;
  const dailyPlanTasks = tasks.filter((t) => t.isDailyPlan).length;
  const dailyCompleted = tasks.filter((t) => t.isDailyPlan && t.completed).length;
  const dailyPercentage = dailyPlanTasks > 0 ? Math.round((dailyCompleted / dailyPlanTasks) * 100) : 0;

  const overallPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const stats = [
    {
      label: 'المهام المتبقية',
      value: remainingTasks,
      icon: Circle,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/20',
    },
    {
      label: 'المهام المنجزة',
      value: completedTasks,
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/20',
    },
    {
      label: 'خطة اليوم',
      value: `${dailyCompleted}/${dailyPlanTasks}`,
      icon: ListTodo,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10',
      borderColor: 'border-amber-500/20',
    },
    {
      label: 'نسبة الإنجاز اليومية',
      value: `${dailyPercentage}%`,
      icon: TrendingUp,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/20',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="grid grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 * i, duration: 0.3 }}
          >
            <Card className={`border ${stat.borderColor} ${stat.bgColor} backdrop-blur-sm`}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                </div>
                <p className="text-2xl font-bold mb-1">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}

      {/* Overall Progress Ring */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, duration: 0.3 }}
        className="col-span-2 lg:col-span-4"
      >
        <Card className="border border-border/50 bg-card/50 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-orange-500/10">
                  <Target className="w-4 h-4 text-orange-400" />
                </div>
                <div>
                  <p className="text-sm font-medium">التقدم العام</p>
                  <p className="text-xs text-muted-foreground">
                    {completedTasks} من {totalTasks} مهمة مكتملة
                  </p>
                </div>
              </div>
              <div className="relative w-16 h-16">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    className="text-muted"
                    strokeWidth="3"
                  />
                  <motion.path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="url(#progressGradient)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray={`${overallPercentage}, 100`}
                    initial={{ strokeDasharray: '0, 100' }}
                    animate={{ strokeDasharray: `${overallPercentage}, 100` }}
                    transition={{ duration: 1, delay: 0.5 }}
                  />
                  <defs>
                    <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="#f97316" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-sm font-bold">{overallPercentage}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
