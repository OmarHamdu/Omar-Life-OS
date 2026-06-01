'use client';

import { useStore, type ActiveSection } from '@/store/useStore';
import { AnimatePresence, motion } from 'framer-motion';
import DashboardSidebar from '@/components/dashboard/Sidebar';
import DashboardHome from '@/components/dashboard/DashboardHome';
import TaskManager from '@/components/dashboard/TaskManager';
import FocusTools from '@/components/dashboard/FocusTools';
import HabitStreaks from '@/components/dashboard/HabitStreaks';
import KnowledgeBase from '@/components/dashboard/KnowledgeBase';
import ContentPlanner from '@/components/dashboard/ContentPlanner';

const sectionComponents: Record<ActiveSection, { component: React.ElementType; title: string }> = {
  home: { component: DashboardHome, title: 'الرئيسية' },
  tasks: { component: TaskManager, title: 'إدارة المهام' },
  focus: { component: FocusTools, title: 'التركيز والتحديات' },
  habits: { component: HabitStreaks, title: 'العادات الإيجابية' },
  knowledge: { component: KnowledgeBase, title: 'مستودع المعرفة' },
  content: { component: ContentPlanner, title: 'تخطيط المحتوى' },
};

export default function LifeOSPage() {
  const { activeSection } = useStore();
  const SectionComponent = sectionComponents[activeSection].component;

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <DashboardSidebar />

      {/* Main Content */}
      <main className="mr-[72px] p-4 md:p-6 lg:p-8 max-w-6xl mx-auto">
        {/* Page Title */}
        <motion.div
          key={activeSection}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-xl md:text-2xl font-bold">
            {sectionComponents[activeSection].title}
          </h1>
          {activeSection !== 'home' && (
            <p className="text-sm text-muted-foreground mt-1">
              {getSectionDescription(activeSection)}
            </p>
          )}
        </motion.div>

        {/* Section Content */}
        <AnimatePresence mode="wait">
          <SectionComponent key={activeSection} />
        </AnimatePresence>
      </main>
    </div>
  );
}

function getSectionDescription(section: ActiveSection): string {
  switch (section) {
    case 'tasks':
      return 'نظّم مهامك حسب المسارات وأضفها لخطة اليوم';
    case 'focus':
      return 'مؤقت بومودورو لتقسيم وقت العمل العميق وتتبع التحديات';
    case 'habits':
      return 'تابع عاداتك الإيجابية وحافظ على سلسلة الإنجازات';
    case 'knowledge':
      return 'احفظ أكوادك المهمة والروابط في مكان واحد';
    case 'content':
      return 'خطط لمحتواك وتبع مراحل الإنتاج من الفكرة حتى النشر';
    default:
      return '';
  }
}
