'use client';

import { useStore, type ContentStage } from '@/store/useStore';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clapperboard,
  Plus,
  Trash2,
  Lightbulb,
  PenLine,
  Camera,
  Film,
  Send,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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

const stages: { id: ContentStage; label: string; icon: React.ElementType; color: string; bg: string; border: string }[] = [
  { id: 'idea', label: 'فكرة', icon: Lightbulb, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
  { id: 'script', label: 'كتابة نص', icon: PenLine, color: 'text-sky-400', bg: 'bg-sky-500/10', border: 'border-sky-500/20' },
  { id: 'filming', label: 'تصوير', icon: Camera, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
  { id: 'editing', label: 'مونتاج', icon: Film, color: 'text-pink-400', bg: 'bg-pink-500/10', border: 'border-pink-500/20' },
  { id: 'published', label: 'منشور', icon: Send, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
];

function getNextStage(current: ContentStage): ContentStage | null {
  const idx = stages.findIndex((s) => s.id === current);
  return idx < stages.length - 1 ? stages[idx + 1].id : null;
}

function getPrevStage(current: ContentStage): ContentStage | null {
  const idx = stages.findIndex((s) => s.id === current);
  return idx > 0 ? stages[idx - 1].id : null;
}

export default function ContentPlanner() {
  const { contentItems, addContentItem, updateContentStage, deleteContentItem } = useStore();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [stage, setStage] = useState<ContentStage>('idea');

  const handleAdd = () => {
    if (title.trim()) {
      addContentItem(title.trim(), description.trim(), stage);
      setTitle('');
      setDescription('');
      setStage('idea');
      setOpen(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Clapperboard className="w-5 h-5 text-purple-400" />
              تخطيط المحتوى
              <Badge variant="secondary" className="text-xs">
                {contentItems.length} عنصر
              </Badge>
            </CardTitle>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="text-xs">
                  <Plus className="w-3.5 h-3.5 ml-1" />
                  عنصر جديد
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>إضافة عنصر محتوى جديد</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Input
                    placeholder="عنوان الفيديو / الفكرة"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                  />
                  <Textarea
                    placeholder="وصف مختصر..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="min-h-[80px]"
                  />
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">المرحلة:</p>
                    <div className="flex flex-wrap gap-2">
                      {stages.map((s) => {
                        const Icon = s.icon;
                        return (
                          <button
                            key={s.id}
                            onClick={() => setStage(s.id)}
                            className={cn(
                              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border',
                              stage === s.id
                                ? `${s.bg} ${s.border} ${s.color}`
                                : 'bg-muted/50 border-border/30 text-muted-foreground hover:bg-muted'
                            )}
                          >
                            <Icon className="w-3 h-3" />
                            {s.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">إلغاء</Button>
                  </DialogClose>
                  <Button onClick={handleAdd}>إضافة</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {/* Kanban Board */}
          <div className="overflow-x-auto pb-4">
            <div className="flex gap-4 min-w-max">
              {stages.map((stageConfig) => {
                const Icon = stageConfig.icon;
                const stageItems = contentItems.filter((c) => c.stage === stageConfig.id);
                const next = getNextStage(stageConfig.id);
                const prev = getPrevStage(stageConfig.id);

                return (
                  <div
                    key={stageConfig.id}
                    className={cn(
                      'w-72 shrink-0 rounded-xl border p-3',
                      stageConfig.border,
                      stageConfig.bg
                    )}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Icon className={cn('w-4 h-4', stageConfig.color)} />
                      <span className="text-sm font-medium">{stageConfig.label}</span>
                      <Badge variant="secondary" className="text-[10px] mr-auto">
                        {stageItems.length}
                      </Badge>
                    </div>

                    <div className="space-y-2 min-h-[120px]">
                      <AnimatePresence mode="popLayout">
                        {stageItems.map((item) => (
                          <motion.div
                            key={item.id}
                            layout
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="group p-3 rounded-lg bg-card border border-border/50 hover:shadow-sm transition-shadow"
                          >
                            <h4 className="text-sm font-medium mb-1">{item.title}</h4>
                            {item.description && (
                              <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                                {item.description}
                              </p>
                            )}

                            {/* Stage Navigation */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1">
                                {prev && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="w-6 h-6"
                                    onClick={() => updateContentStage(item.id, prev)}
                                    title={`نقل إلى ${stages.find((s) => s.id === prev)?.label}`}
                                  >
                                    <ChevronRight className="w-3 h-3" />
                                  </Button>
                                )}
                                {next && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="w-6 h-6"
                                    onClick={() => updateContentStage(item.id, next)}
                                    title={`نقل إلى ${stages.find((s) => s.id === next)?.label}`}
                                  >
                                    <ChevronLeft className="w-3 h-3" />
                                  </Button>
                                )}
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                                onClick={() => deleteContentItem(item.id)}
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                      {stageItems.length === 0 && (
                        <p className="text-[10px] text-muted-foreground/50 text-center py-4">
                          لا توجد عناصر
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
