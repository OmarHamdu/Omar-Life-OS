'use client';

import { useStore } from '@/store/useStore';
import { motion } from 'framer-motion';
import { useState, useSyncExternalStore } from 'react';
import {
  TreePine, Plus, Trash2, Edit2, X, Save, Code2, Server,
  Globe, Shield, Search, Cpu,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';

const mountedStore = {
  subscribe: (cb: () => void) => { cb(); return () => {}; },
  getSnapshot: () => true,
  getServerSnapshot: () => false,
};

const categories = [
  { value: 'web', label: 'تطوير الويب', icon: Code2, color: 'text-sky-400', gradient: 'from-sky-400 to-blue-500' },
  { value: 'networking', label: 'الشبكات', icon: Globe, color: 'text-emerald-400', gradient: 'from-emerald-400 to-green-500' },
  { value: 'server', label: 'الخوادم', icon: Server, color: 'text-amber-400', gradient: 'from-amber-400 to-orange-500' },
  { value: 'tools', label: 'الأدوات', icon: Cpu, color: 'text-purple-400', gradient: 'from-purple-400 to-violet-500' },
  { value: 'research', label: 'الأبحاث', icon: Search, color: 'text-pink-400', gradient: 'from-pink-400 to-rose-500' },
] as const;

// Predefined skill suggestions
const skillSuggestions = [
  { name: 'React / Next.js', category: 'web' as const, icon: '⚛️' },
  { name: 'TypeScript', category: 'web' as const, icon: '📘' },
  { name: 'Tailwind CSS', category: 'web' as const, icon: '🎨' },
  { name: 'Node.js', category: 'server' as const, icon: '🟢' },
  { name: 'Docker', category: 'server' as const, icon: '🐳' },
  { name: 'Linux Administration', category: 'server' as const, icon: '🐧' },
  { name: 'Tunneling / VPN', category: 'networking' as const, icon: '🔒' },
  { name: 'Network Engineering', category: 'networking' as const, icon: '🌐' },
  { name: 'Server Configs', category: 'server' as const, icon: '⚙️' },
  { name: 'Git & GitHub', category: 'tools' as const, icon: '📦' },
  { name: 'Network Research', category: 'research' as const, icon: '🔬' },
  { name: 'Python', category: 'tools' as const, icon: '🐍' },
];

export default function SkillTree() {
  const { skills, addSkill, updateSkill, deleteSkill } = useStore();
  const mounted = useSyncExternalStore(mountedStore.subscribe, mountedStore.getSnapshot, mountedStore.getServerSnapshot);

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'web' | 'networking' | 'server' | 'tools' | 'research'>('web');
  const [level, setLevel] = useState(0);
  const [targetLevel, setTargetLevel] = useState(100);
  const [notes, setNotes] = useState('');
  const [icon, setIcon] = useState('📘');

  // Group skills by category
  const skillsByCategory = categories.map((cat) => ({
    ...cat,
    skills: skills.filter((s) => s.category === cat.value),
    avgProgress: skills.filter((s) => s.category === cat.value).length > 0
      ? Math.round(skills.filter((s) => s.category === cat.value).reduce((sum, s) => sum + s.level, 0) / skills.filter((s) => s.category === cat.value).length)
      : 0,
  }));

  const handleAdd = () => {
    if (!name.trim()) return;
    addSkill({ name, category, level, targetLevel, notes, icon });
    resetForm();
  };

  const handleEdit = (id: string) => {
    const s = skills.find((sk) => sk.id === id);
    if (!s) return;
    setEditId(id);
    setName(s.name);
    setCategory(s.category);
    setLevel(s.level);
    setTargetLevel(s.targetLevel);
    setNotes(s.notes || '');
    setIcon(s.icon || '📘');
    setShowForm(true);
  };

  const handleSaveEdit = () => {
    if (!editId || !name.trim()) return;
    updateSkill(editId, { name, category, level, targetLevel, notes, icon });
    resetForm();
  };

  const handleQuickAdd = (suggestion: typeof skillSuggestions[0]) => {
    if (skills.some((s) => s.name === suggestion.name)) return;
    addSkill({
      name: suggestion.name,
      category: suggestion.category,
      level: 0,
      targetLevel: 100,
      notes: '',
      icon: suggestion.icon,
    });
  };

  const resetForm = () => {
    setShowForm(false);
    setEditId(null);
    setName('');
    setCategory('web');
    setLevel(0);
    setTargetLevel(100);
    setNotes('');
    setIcon('📘');
  };

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      {/* Overview */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="border-violet-500/20 bg-gradient-to-bl from-violet-500/10 via-card to-card">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-violet-500/20">
                <TreePine className="w-6 h-6 text-violet-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold">خريطة الطريق التقنية</h2>
                <p className="text-xs text-muted-foreground">تتبع مستواك في التقنيات والأبحاث</p>
              </div>
            </div>
            <div className="grid grid-cols-5 gap-3 mt-4">
              {skillsByCategory.map((cat) => {
                const CatIcon = cat.icon;
                return (
                  <div key={cat.value} className="text-center">
                    <div className={`p-2 rounded-lg ${cat.color === 'text-sky-400' ? 'bg-sky-500/10' : cat.color === 'text-emerald-400' ? 'bg-emerald-500/10' : cat.color === 'text-amber-400' ? 'bg-amber-500/10' : cat.color === 'text-purple-400' ? 'bg-purple-500/10' : 'bg-pink-500/10'}`}>
                      <CatIcon className={`w-4 h-4 mx-auto ${cat.color}`} />
                    </div>
                    <p className="text-[10px] mt-1 text-muted-foreground">{cat.label}</p>
                    <p className={`text-xs font-bold ${cat.color}`}>{cat.avgProgress}%</p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Add Suggestions */}
      {skills.length === 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Plus className="w-3.5 h-3.5" />
                أضف مهاراتك السريعاً
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {skillSuggestions.map((s) => (
                  <Button
                    key={s.name}
                    size="sm"
                    variant="outline"
                    onClick={() => handleQuickAdd(s)}
                    className="h-7 text-[10px] gap-1 hover:bg-violet-500/10"
                  >
                    {s.icon} {s.name}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Skill Categories */}
      <div className="space-y-4">
        {skillsByCategory.map((catGroup, gi) => {
          if (catGroup.skills.length === 0) return null;
          const CatIcon = catGroup.icon;
          return (
            <motion.div
              key={catGroup.value}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + gi * 0.05 }}
            >
              <Card className={`${catGroup.color === 'text-sky-400' ? 'border-sky-500/20' : catGroup.color === 'text-emerald-400' ? 'border-emerald-500/20' : catGroup.color === 'text-amber-400' ? 'border-amber-500/20' : catGroup.color === 'text-purple-400' ? 'border-purple-500/20' : 'border-pink-500/20'}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <CatIcon className={`w-4 h-4 ${catGroup.color}`} />
                      {catGroup.label}
                    </CardTitle>
                    <Badge variant="outline" className={`text-[10px] ${catGroup.color}`}>
                      {catGroup.skills.length} مهارة — متوسط {catGroup.avgProgress}%
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {catGroup.skills.map((skill) => {
                    const progress = Math.min(100, (skill.level / skill.targetLevel) * 100);
                    const isComplete = progress >= 100;
                    return (
                      <div key={skill.id} className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm">{skill.icon}</span>
                            <span className="text-sm font-medium">{skill.name}</span>
                            {isComplete && <Badge className="bg-emerald-500/20 text-emerald-400 border-0 text-[10px]">✓</Badge>}
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-mono text-muted-foreground">{skill.level}/{skill.targetLevel}</span>
                            <Button variant="ghost" size="icon" className="w-6 h-6" onClick={() => handleEdit(skill.id)}>
                              <Edit2 className="w-3 h-3 text-muted-foreground" />
                            </Button>
                            <Button variant="ghost" size="icon" className="w-6 h-6" onClick={() => deleteSkill(skill.id)}>
                              <Trash2 className="w-3 h-3 text-muted-foreground" />
                            </Button>
                          </div>
                        </div>
                        <div className="relative">
                          <Progress
                            value={progress}
                            className={`h-2.5 ${
                              isComplete
                                ? '[&>div]:bg-emerald-400'
                                : `[&>div]:bg-gradient-to-r [&>div]:from-${catGroup.gradient}`
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Add Custom Skill */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <Card className="border-border/50">
          <CardContent className="p-4">
            {!showForm ? (
              <Button variant="outline" onClick={() => setShowForm(true)} className="w-full gap-1.5 text-sm h-10 dashed-border">
                <Plus className="w-4 h-4" /> إضافة مهارة مخصصة
              </Button>
            ) : (
              <div className="space-y-2">
                <Input placeholder="اسم المهارة" value={name} onChange={(e) => setName(e.target.value)} className="h-8 text-sm" />
                <div className="flex gap-2">
                  <Select value={category} onValueChange={(v) => setCategory(v as typeof category)}>
                    <SelectTrigger className="flex-1 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input placeholder="أيقونة" value={icon} onChange={(e) => setIcon(e.target.value)} className="w-20 h-8 text-sm text-center" />
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="text-[10px] text-muted-foreground">المستوى الحالي</label>
                    <Input type="number" min={0} max={100} value={level} onChange={(e) => setLevel(parseInt(e.target.value) || 0)} className="h-8 text-sm" />
                  </div>
                  <div className="flex-1">
                    <label className="text-[10px] text-muted-foreground">المستوى المستهدف</label>
                    <Input type="number" min={0} max={100} value={targetLevel} onChange={(e) => setTargetLevel(parseInt(e.target.value) || 0)} className="h-8 text-sm" />
                  </div>
                </div>
                <Textarea placeholder="ملاحظات" value={notes} onChange={(e) => setNotes(e.target.value)} className="text-sm min-h-[50px]" />
                <div className="flex gap-2">
                  <Button size="sm" onClick={editId ? handleSaveEdit : handleAdd} disabled={!name.trim()} className="flex-1 h-8 gap-1.5">
                    <Save className="w-3.5 h-3.5" /> {editId ? 'حفظ التعديلات' : 'إضافة المهارة'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={resetForm} className="h-8">
                    <X className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
