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
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { useRef, useSyncExternalStore } from 'react';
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
];

export default function DashboardSidebar() {
  const { activeSection, setActiveSection } = useStore();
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
        className="fixed right-0 top-0 h-screen w-[72px] bg-card/80 backdrop-blur-xl border-l border-border flex flex-col items-center py-6 z-50"
      >
        {/* Logo */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="mb-6"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/25">
            <Zap className="w-5 h-5 text-white" />
          </div>
        </motion.div>

        <Separator className="w-8 mb-4 opacity-30" />

        {/* Navigation */}
        <nav className="flex flex-col items-center gap-2 flex-1">
          {navItems.map((item, i) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <motion.div
                key={item.id}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.1 * i, duration: 0.3 }}
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setActiveSection(item.id)}
                      className={cn(
                        'relative w-11 h-11 rounded-xl transition-all duration-300 group',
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
                      <Icon className="w-5 h-5 relative z-10" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="left" className="font-medium">
                    {item.label}
                  </TooltipContent>
                </Tooltip>
              </motion.div>
            );
          })}
        </nav>

        <Separator className="w-8 mb-4 opacity-30" />

        {/* Theme Toggle */}
        {mounted && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className="w-11 h-11 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent transition-all"
                >
                  {theme === 'dark' ? (
                    <Sun className="w-5 h-5" />
                  ) : (
                    <Moon className="w-5 h-5" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="left" className="font-medium">
                {theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
              </TooltipContent>
            </Tooltip>
          </motion.div>
        )}
      </motion.aside>
    </TooltipProvider>
  );
}
