'use client';

import { useStore, type ActiveSection } from '@/store/useStore';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import DashboardSidebar from '@/components/dashboard/Sidebar';
import DashboardHome from '@/components/dashboard/DashboardHome';
import TaskManager from '@/components/dashboard/TaskManager';
import FocusTools from '@/components/dashboard/FocusTools';
import HabitStreaks from '@/components/dashboard/HabitStreaks';
import KnowledgeBase from '@/components/dashboard/KnowledgeBase';
import ContentPlanner from '@/components/dashboard/ContentPlanner';
import FinanceTracker from '@/components/dashboard/FinanceTracker';
import FreelanceHub from '@/components/dashboard/FreelanceHub';
import UniversityHub from '@/components/dashboard/UniversityHub';
import ServerMonitor from '@/components/dashboard/ServerMonitor';
import NotificationCenter from '@/components/dashboard/NotificationCenter';
import FileManager from '@/components/dashboard/FileManager';
import IntegrationsPanel from '@/components/dashboard/IntegrationsPanel';
import LeisureZone from '@/components/dashboard/LeisureZone';
import Journal from '@/components/dashboard/Journal';
import AuthPage from '@/components/dashboard/AuthPage';
// New sections
import SpiritualHub from '@/components/dashboard/SpiritualHub';
import HealthDashboard from '@/components/dashboard/HealthDashboard';
import RadarSchedule from '@/components/dashboard/RadarSchedule';
import AmbientPlayer from '@/components/dashboard/AmbientPlayer';
import PersonalCRM from '@/components/dashboard/PersonalCRM';
import SkillTree from '@/components/dashboard/SkillTree';
import FloatingBell from '@/components/dashboard/FloatingBell';

const sectionComponents: Record<ActiveSection, { component: React.ElementType; title: string }> = {
  home: { component: DashboardHome, title: 'الرئيسية' },
  tasks: { component: TaskManager, title: 'إدارة المهام' },
  focus: { component: FocusTools, title: 'التركيز والتحديات' },
  habits: { component: HabitStreaks, title: 'العادات الإيجابية' },
  knowledge: { component: KnowledgeBase, title: 'مستودع المعرفة' },
  content: { component: ContentPlanner, title: 'تخطيط المحتوى' },
  finance: { component: FinanceTracker, title: 'المالية والميزانية' },
  freelance: { component: FreelanceHub, title: 'العمل الحر' },
  university: { component: UniversityHub, title: 'المساعد الأكاديمي' },
  servers: { component: ServerMonitor, title: 'مراقبة الخوادم' },
  notifications: { component: NotificationCenter, title: 'مركز التنبيهات' },
  files: { component: FileManager, title: 'إدارة الملفات' },
  integrations: { component: IntegrationsPanel, title: 'التكاملات الخارجية' },
  leisure: { component: LeisureZone, title: 'ركن الترفيه' },
  journal: { component: Journal, title: 'اليوميات والذاكرة الثانية' },
  // New sections
  spiritual: { component: SpiritualHub, title: 'الركن الإيماني والروحي' },
  health: { component: HealthDashboard, title: 'الصحة والطاقة' },
  schedule: { component: RadarSchedule, title: 'الرادار والجدول الزمني' },
  ambient: { component: AmbientPlayer, title: 'وضع التركيز العميق' },
  crm: { component: PersonalCRM, title: 'إدارة العلاقات' },
  skills: { component: SkillTree, title: 'شجرة المهارات والأبحاث' },
};

function getSectionDescription(section: ActiveSection): string {
  switch (section) {
    case 'tasks': return 'نظّم مهامك حسب المسارات وأضفها لخطة اليوم';
    case 'focus': return 'مؤقت بومودورو لتقسيم وقت العمل العميق وتتبع التحديات';
    case 'habits': return 'تابع عاداتك الإيجابية وحافظ على سلسلة الإنجازات';
    case 'knowledge': return 'احفظ أكوادك المهمة والروابط في مكان واحد';
    case 'content': return 'خطط لمحتواك وتبع مراحل الإنتاج من الفكرة حتى النشر';
    case 'finance': return 'تتبع دخلك ومصروفاتك وأهداف التوفير';
    case 'freelance': return 'متابعة مشاريع العمل الحر وأهداف التوفير';
    case 'university': return 'عداد الامتحانات ومستودع المراجع الأكاديمية';
    case 'servers': return 'راقب حالة خوادمك وشبكاتك لحظياً';
    case 'notifications': return 'إعداد بوت تليجرام والتنبيهات الآلية';
    case 'files': return 'ارفع وأدر ملفاتك ومرفقاتك';
    case 'integrations': return 'اربط حساباتك مع YouTube و GitHub و Trello';
    case 'leisure': return 'أخبار الكورة ومفكرة الجيمينج';
    case 'journal': return 'اكتب أفكارك وقيّم يومك لتقليل الضغط';
    case 'spiritual': return 'مواقيت الصلاة ومتتبع الأذكار وورد القرآن';
    case 'health': return 'عداد المياه والدايت ومتتبع النوم والتمارين';
    case 'schedule': return 'الجدول الزمني المدمج مع تنبيهات الامتحانات';
    case 'ambient': return 'شغل أصوات مريحة أثناء كتابة الأكواد والمذاكرة';
    case 'crm': return 'تابع تواصلك مع العائلة والأصدقاء والشركاء';
    case 'skills': return 'خريطة الطريق التقنية لمهاراتك وأبحاثك';
    default: return '';
  }
}

export default function LifeOSPage() {
  const { activeSection, user, token } = useStore();
  const verifiedRef = useRef(false);

  // Verify session on mount
  useEffect(() => {
    if (verifiedRef.current || !token) return;
    verifiedRef.current = true;

    fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'verify', token }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (!data.valid) {
          useStore.getState().logout();
        }
      })
      .catch(() => {});
  }, [token]);

  if (!user) {
    return <AuthPage />;
  }

  const SectionComponent = sectionComponents[activeSection].component;

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar />
      {/* Floating Bell - always visible when logged in */}
      <FloatingBell />
      <main className="mr-[72px] p-4 md:p-6 lg:p-8 max-w-6xl mx-auto">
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
        <AnimatePresence mode="wait">
          <SectionComponent key={activeSection} />
        </AnimatePresence>
      </main>
    </div>
  );
}
