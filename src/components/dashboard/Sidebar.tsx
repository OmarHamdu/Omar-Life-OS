'use client';

import { useStore, type ActiveSection } from '@/store/useStore';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  ListChecks,
  Timer,
  Flame,
  Code2,
  Clapperboard,
  Moon,
  Sun,
  Zap,
  Wallet,
  Server,
  Bell,
  FileUp,
  Plug,
  LogOut,
  Briefcase,
  GraduationCap,
  Trophy,
  BookOpen,
  Sparkles,
  Heart,
  Droplets,
  Calendar,
  Headphones,
  Users,
  TreePine,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';

interface NavItem {
  id: ActiveSection;
  label: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { id: 'home', label: 'الرئيسية', icon: LayoutDashboard },
  { id: 'tasks', label: 'المهام', icon: ListChecks },
  { id: 'focus', label: 'التركيز', icon: Timer },
  { id: 'habits', label: 'العادات', icon: Flame },
  { id: 'knowledge', label: 'المعرفة', icon: Code2 },
  { id: 'content', label: 'المحتوى', icon: Clapperboard },
  { id: 'finance', label: 'المالية', icon: Wallet },
  { id: 'freelance', label: 'العمل الحر', icon: Briefcase },
  { id: 'university', label: 'الجامعة', icon: GraduationCap },
  { id: 'servers', label: 'الخوادم', icon: Server },
  { id: 'notifications', label: 'التنبيهات', icon: Bell },
  { id: 'files', label: 'الملفات', icon: FileUp },
  { id: 'integrations', label: 'التكاملات', icon: Plug },
  { id: 'leisure', label: 'الترفيه', icon: Trophy },
  { id: 'journal', label: 'اليوميات', icon: BookOpen },
  // New sections
  { id: 'spiritual', label: 'الركن الإيماني', icon: Sparkles },
  { id: 'health', label: 'الصحة والطاقة', icon: Droplets },
  { id: 'schedule', label: 'الجدول الزمني', icon: Calendar },
  { id: 'ambient', label: 'أصوات التركيز', icon: Headphones },
  { id: 'crm', label: 'إدارة العلاقات', icon: Users },
  { id: 'skills', label: 'شجرة المهارات', icon: TreePine },
];

export default function DashboardSidebar() {
  const { activeSection, setActiveSection, user, logout } = useStore();
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    (cb) => { cb(); return () => {}; },
    () => true,
    () => false
  );

  if (!mounted) return null;

  return (
    <TooltipProvider delayDuration={0}>
      <motion.aside
        initial={{ x: 100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="fixed right-0 top-0 h-screen w-[72px] bg-card/80 backdrop-blur-xl border-l border-border flex flex-col items-center py-4 z-50"
      >
        {/* Logo */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="mb-3"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/25">
            <Zap className="w-5 h-5 text-white" />
          </div>
        </motion.div>

        <Separator className="w-8 mb-3 opacity-30" />

        {/* Navigation */}
        <nav className="flex flex-col items-center gap-1 flex-1 overflow-y-auto custom-scrollbar py-1">
          {navItems.map((item, i) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <motion.div
                key={item.id}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.03 * i, duration: 0.3 }}
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setActiveSection(item.id)}
                      className={cn(
                        'relative w-10 h-10 rounded-xl transition-all duration-300 group',
                        isActive
                          ? 'bg-primary text-primary-foreground shadow-md'
                          : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                      )}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="activeNav"
                          className="absolute inset-0 rounded-xl bg-primary"
                          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                        />
                      )}
                      <Icon className="w-4 h-4 relative z-10" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="left" className="font-medium text-xs">
                    {item.label}
                  </TooltipContent>
                </Tooltip>
              </motion.div>
            );
          })}
        </nav>

        <Separator className="w-8 mb-3 opacity-30" />

        {/* Bottom Actions */}
        <div className="flex flex-col items-center gap-2">
          {user && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={logout}
                  className="w-10 h-10 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="left" className="font-medium text-xs">
                تسجيل الخروج
              </TooltipContent>
            </Tooltip>
          )}

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="w-10 h-10 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent transition-all"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="left" className="font-medium text-xs">
              {theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
            </TooltipContent>
          </Tooltip>
        </div>
      </motion.aside>
    </TooltipProvider>
  );
}
