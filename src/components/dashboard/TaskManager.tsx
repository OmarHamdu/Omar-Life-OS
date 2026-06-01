'use client';

import { useStore, type TaskPath } from '@/store/useStore';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Trash2,
  Check,
  Star,
  Server,
  Palette,
  Monitor,
  GraduationCap,
  CalendarCheck,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

const pathConfig: Record<TaskPath, { label: string; icon: React.ElementType; color: string; bg: string; border: string }> = {
  backend: {
    label: 'تطوير خلفي',
    icon: Server,
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
  },
  frontend: {
    label: 'تطوير واجهات',
    icon: Monitor,
    color: 'text-sky-400',
    bg: 'bg-sky-500/10',
    border: 'border-sky-500/20',
  },
  design: {
    label: 'تصميم ومونتاج',
    icon: Palette,
    color: 'text-pink-400',
    bg: 'bg-pink-500/10',
    border: 'border-pink-500/20',
  },
  study: {
    label: 'دراسة وجامعة',
    icon: GraduationCap,
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
  },
};

export default function TaskManager() {
  const { tasks, addTask, toggleTask, deleteTask, addToDailyPlan, removeFromDailyPlan } = useStore();
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [selectedPath, setSelectedPath] = useState<TaskPath>('backend');
  const [showDailyPlan, setShowDailyPlan] = useState(false);

  const dailyPlanTasks = tasks.filter((t) => t.isDailyPlan);
  const pathTasks = tasks.filter((t) => t.path === selectedPath && !t.isDailyPlan);

  const handleAddTask = () => {
    if (newTaskTitle.trim()) {
      addTask(newTaskTitle.trim(), selectedPath);
      setNewTaskTitle('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddTask();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Daily Plan Section */}
      <Card className="border-amber-500/20 bg-amber-500/5 mb-6">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-amber-400" />
              خطة اليوم
              <Badge variant="secondary" className="text-xs">
                {dailyPlanTasks.filter((t) => t.completed).length}/{dailyPlanTasks.length}
              </Badge>
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDailyPlan(!showDailyPlan)}
              className="text-muted-foreground"
            >
              {showDailyPlan ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>
        </CardHeader>
        <AnimatePresence>
          {showDailyPlan && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <CardContent>
                {dailyPlanTasks.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    لم تُضف أي مهمة لخطة اليوم بعد
                  </p>
                ) : (
                  <div className="space-y-2">
                    {dailyPlanTasks.map((task) => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        onToggle={toggleTask}
                        onDelete={deleteTask}
                        onRemoveFromPlan={removeFromDailyPlan}
                        isDailyPlan
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Task Path Tabs */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <span className="text-foreground">إدارة المهام</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedPath} onValueChange={(v) => setSelectedPath(v as TaskPath)}>
            <TabsList className="w-full h-auto p-1 grid grid-cols-2 md:grid-cols-4 gap-1 bg-muted/50">
              {Object.entries(pathConfig).map(([key, config]) => {
                const Icon = config.icon;
                return (
                  <TabsTrigger
                    key={key}
                    value={key}
                    className={cn(
                      'text-xs py-2 data-[state=active]:shadow-sm transition-all',
                      `data-[state=active]:${config.bg}`
                    )}
                  >
                    <Icon className="w-3.5 h-3.5 ml-1" />
                    {config.label}
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {Object.entries(pathConfig).map(([key, config]) => (
              <TabsContent key={key} value={key} className="mt-4">
                {/* Add Task Input */}
                <div className="flex gap-2 mb-4">
                  <Input
                    placeholder={`أضف مهمة جديدة لـ ${config.label}...`}
                    value={key === selectedPath ? newTaskTitle : ''}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="flex-1"
                  />
                  <Button size="icon" onClick={handleAddTask} className="shrink-0">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                {/* Task List */}
                <div className="space-y-2 max-h-96 overflow-y-auto custom-scrollbar">
                  <AnimatePresence mode="popLayout">
                    {pathTasks.map((task) => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        onToggle={toggleTask}
                        onDelete={deleteTask}
                        onAddToPlan={addToDailyPlan}
                        pathConfig={config}
                      />
                    ))}
                  </AnimatePresence>
                  {pathTasks.length === 0 && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-sm text-muted-foreground text-center py-8"
                    >
                      لا توجد مهام في هذا المسار بعد
                    </motion.p>
                  )}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </motion.div>
  );
}

interface TaskItemProps {
  task: {
    id: string;
    title: string;
    completed: boolean;
    isDailyPlan: boolean;
  };
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAddToPlan?: (id: string) => void;
  onRemoveFromPlan?: (id: string) => void;
  isDailyPlan?: boolean;
  pathConfig?: { color: string; bg: string; border: string };
}

function TaskItem({
  task,
  onToggle,
  onDelete,
  onAddToPlan,
  onRemoveFromPlan,
  isDailyPlan,
  pathConfig,
}: TaskItemProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'group flex items-center gap-3 p-3 rounded-xl border transition-all hover:shadow-sm',
        task.completed ? 'bg-muted/30 border-border/30' : pathConfig ? `${pathConfig.bg} ${pathConfig.border}` : 'bg-card border-border/50'
      )}
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onToggle(task.id)}
        className={cn(
          'shrink-0 w-8 h-8 rounded-full transition-all',
          task.completed
            ? 'bg-emerald-500/20 text-emerald-500 hover:bg-emerald-500/30'
            : pathConfig
              ? `${pathConfig.bg} ${pathConfig.color}`
              : 'bg-muted text-muted-foreground'
        )}
      >
        {task.completed && <Check className="w-4 h-4" />}
      </Button>

      <span
        className={cn(
          'flex-1 text-sm transition-all',
          task.completed && 'line-through text-muted-foreground'
        )}
      >
        {task.title}
      </span>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {!isDailyPlan && onAddToPlan && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onAddToPlan(task.id)}
            className="w-8 h-8 text-amber-400 hover:text-amber-500 hover:bg-amber-500/10"
            title="أضف لخطة اليوم"
          >
            <Star className="w-3.5 h-3.5" />
          </Button>
        )}
        {isDailyPlan && onRemoveFromPlan && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onRemoveFromPlan(task.id)}
            className="w-8 h-8 text-muted-foreground hover:text-destructive"
            title="أزل من الخطة"
          >
            <Star className="w-3.5 h-3.5 fill-current" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onDelete(task.id)}
          className="w-8 h-8 text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>
    </motion.div>
  );
}
