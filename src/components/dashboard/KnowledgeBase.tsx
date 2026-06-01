'use client';

import { useStore } from '@/store/useStore';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Code2,
  Link2,
  Plus,
  Trash2,
  Copy,
  ExternalLink,
  Search,
  FileText,
  BookOpen,
  Wrench,
  Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const codeLanguages = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#',
  'Go', 'Rust', 'PHP', 'Ruby', 'Swift', 'Kotlin', 'SQL',
  'HTML', 'CSS', 'Bash', 'Other',
];

const linkCategories = [
  { value: 'docs', label: 'توثيق', icon: BookOpen },
  { value: 'article', label: 'مقال', icon: FileText },
  { value: 'tool', label: 'أداة', icon: Wrench },
  { value: 'website', label: 'موقع', icon: Globe },
  { value: 'other', label: 'أخرى', icon: Link2 },
];

// Code Snippets Component
function CodeSnippetsPanel() {
  const { snippets, addSnippet, deleteSnippet } = useStore();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('JavaScript');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { toast } = useToast();

  const handleAdd = () => {
    if (title.trim() && code.trim()) {
      addSnippet(title.trim(), code.trim(), language);
      setTitle('');
      setCode('');
      setLanguage('JavaScript');
      setOpen(false);
      toast({ title: 'تم حفظ الكود بنجاح' });
    }
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({ title: 'تم نسخ الكود' });
  };

  const filteredSnippets = snippets.filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Code2 className="w-5 h-5 text-emerald-400" />
            مستودع الأكواد
            <Badge variant="secondary" className="text-xs">
              {snippets.length}
            </Badge>
          </CardTitle>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="text-xs">
                <Plus className="w-3.5 h-3.5 ml-1" />
                كود جديد
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>حفظ كود جديد</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <Input
                  placeholder="عنوان الكود (مثال: دالة التحقق من البريد)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر اللغة" />
                  </SelectTrigger>
                  <SelectContent>
                    {codeLanguages.map((lang) => (
                      <SelectItem key={lang} value={lang}>
                        {lang}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Textarea
                  placeholder="الصق الكود هنا..."
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="min-h-[200px] font-mono text-xs"
                  dir="ltr"
                />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">إلغاء</Button>
                </DialogClose>
                <Button onClick={handleAdd}>حفظ</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {/* Search */}
        {snippets.length > 0 && (
          <div className="relative mb-4">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="ابحث في الأكواد..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-9"
            />
          </div>
        )}

        {/* Snippets List */}
        <div className="space-y-3 max-h-[500px] overflow-y-auto custom-scrollbar">
          <AnimatePresence mode="popLayout">
            {filteredSnippets.map((snippet) => (
              <motion.div
                key={snippet.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group rounded-xl border border-border/50 bg-muted/20 overflow-hidden"
              >
                {/* Header */}
                <div
                  className="flex items-center justify-between p-3 cursor-pointer hover:bg-muted/30 transition-colors"
                  onClick={() => setExpandedId(expandedId === snippet.id ? null : snippet.id)}
                >
                  <div className="flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-sm font-medium">{snippet.title}</span>
                    <Badge variant="outline" className="text-[10px]">
                      {snippet.language}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="w-7 h-7"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(snippet.code);
                      }}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="w-7 h-7"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSnippet(snippet.id);
                      }}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>

                {/* Code Preview */}
                <AnimatePresence>
                  {expandedId === snippet.id && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      className="overflow-hidden"
                    >
                      <pre className="p-3 bg-background/50 text-xs font-mono overflow-x-auto leading-relaxed" dir="ltr">
                        <code>{snippet.code}</code>
                      </pre>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
          {filteredSnippets.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">
              {snippets.length === 0
                ? 'لم تُضف أي كود بعد. احفظ أكوادك المهمة هنا'
                : 'لا توجد نتائج للبحث'}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Links Panel Component
function LinksPanel() {
  const { links, addLink, deleteLink } = useStore();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState('docs');
  const [searchQuery, setSearchQuery] = useState('');
  const { toast } = useToast();

  const handleAdd = () => {
    if (title.trim() && url.trim()) {
      addLink(title.trim(), url.trim(), category);
      setTitle('');
      setUrl('');
      setCategory('docs');
      setOpen(false);
      toast({ title: 'تم حفظ الرابط بنجاح' });
    }
  };

  const filteredLinks = links.filter(
    (l) =>
      l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.url.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCategoryIcon = (cat: string) => {
    const found = linkCategories.find((c) => c.value === cat);
    return found ? found.icon : Link2;
  };

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Link2 className="w-5 h-5 text-sky-400" />
            الروابط المهمة
            <Badge variant="secondary" className="text-xs">
              {links.length}
            </Badge>
          </CardTitle>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="text-xs">
                <Plus className="w-3.5 h-3.5 ml-1" />
                رابط جديد
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>حفظ رابط جديد</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <Input
                  placeholder="عنوان الرابط"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
                <Input
                  placeholder="https://..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  dir="ltr"
                />
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر التصنيف" />
                  </SelectTrigger>
                  <SelectContent>
                    {linkCategories.map((cat) => {
                      const Icon = cat.icon;
                      return (
                        <SelectItem key={cat.value} value={cat.value}>
                          <div className="flex items-center gap-2">
                            <Icon className="w-3.5 h-3.5" />
                            {cat.label}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">إلغاء</Button>
                </DialogClose>
                <Button onClick={handleAdd}>حفظ</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {/* Search */}
        {links.length > 0 && (
          <div className="relative mb-4">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="ابحث في الروابط..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-9"
            />
          </div>
        )}

        {/* Links List */}
        <div className="space-y-2 max-h-[500px] overflow-y-auto custom-scrollbar">
          <AnimatePresence mode="popLayout">
            {filteredLinks.map((link) => {
              const Icon = getCategoryIcon(link.category);
              const catLabel = linkCategories.find((c) => c.value === link.category)?.label || 'أخرى';
              return (
                <motion.div
                  key={link.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="group flex items-center gap-3 p-3 rounded-xl border border-border/50 bg-muted/20 hover:bg-muted/30 transition-colors"
                >
                  <div className="p-2 rounded-lg bg-sky-500/10">
                    <Icon className="w-4 h-4 text-sky-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{link.title}</p>
                    <p className="text-[10px] text-muted-foreground truncate" dir="ltr">
                      {link.url}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-[10px] shrink-0">
                    {catLabel}
                  </Badge>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="w-7 h-7"
                      onClick={() => window.open(link.url, '_blank')}
                    >
                      <ExternalLink className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="w-7 h-7"
                      onClick={() => deleteLink(link.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {filteredLinks.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">
              {links.length === 0
                ? 'لم تُضف أي رابط بعد. احفظ روابطك المهمة هنا'
                : 'لا توجد نتائج للبحث'}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Main Knowledge Base
export default function KnowledgeBase() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="grid md:grid-cols-2 gap-6"
    >
      <CodeSnippetsPanel />
      <LinksPanel />
    </motion.div>
  );
}
