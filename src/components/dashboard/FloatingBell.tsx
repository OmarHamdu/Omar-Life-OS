'use client';

import { useStore } from '@/store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useMemo, useEffect, useSyncExternalStore } from 'react';
import {
  Bell, AlertTriangle, X, Clock, BookOpen, Calendar, Briefcase,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

const mountedStore = {
  subscribe: (cb: () => void) => { cb(); return () => {}; },
  getSnapshot: () => true,
  getServerSnapshot: () => false,
};

interface PreAlert {
  id: string;
  message: string;
  type: 'exam' | 'deadline' | 'event' | 'reminder';
  urgency: 'critical' | 'warning' | 'info';
  timeLeft: string;
  actionLabel?: string;
  actionSection?: string;
}

export default function FloatingBell() {
  const { scheduleEvents, activeSection, setActiveSection, contacts } = useStore();
  const mounted = useSyncExternalStore(mountedStore.subscribe, mountedStore.getSnapshot, mountedStore.getServerSnapshot);

  const [isOpen, setIsOpen] = useState(false);
  const [alerts, setAlerts] = useState<PreAlert[]>([]);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  const today = useMemo(() => new Date().toISOString().split('T')[0], []);

  // Calculate pre-alerts
  useEffect(() => {
    const newAlerts: PreAlert[] = [];

    // Check exams within 48 hours
    scheduleEvents.forEach((event) => {
      if (event.type === 'exam' && event.date >= today) {
        const diffDays = Math.ceil(
          (new Date(event.date).getTime() - new Date(today).getTime()) / (1000 * 60 * 60 * 24)
        );

        if (diffDays <= 2 && diffDays >= 0) {
          newAlerts.push({
            id: `exam-${event.id}`,
            message: `كويز/امتحان: ${event.title}`,
            type: 'exam',
            urgency: diffDays === 0 ? 'critical' : 'warning',
            timeLeft: diffDays === 0 ? 'اليوم' : `بعد ${diffDays} يوم`,
            actionLabel: 'عرض الجدول',
            actionSection: 'schedule',
          });
        }
      }

      // Check deadlines within 24 hours
      if (event.type === 'work' || event.type === 'academic') {
        const diffDays = Math.ceil(
          (new Date(event.date).getTime() - new Date(today).getTime()) / (1000 * 60 * 60 * 24)
        );
        if (diffDays === 0) {
          newAlerts.push({
            id: `deadline-${event.id}`,
            message: `موعد: ${event.title}`,
            type: 'deadline',
            urgency: 'warning',
            timeLeft: 'اليوم',
            actionSection: 'schedule',
          });
        }
      }
    });

    // Check overdue CRM contacts
    contacts.forEach((contact) => {
      const lastDate = new Date(contact.lastContact);
      const freqDays = contact.reminderFrequency === 'weekly' ? 7 : contact.reminderFrequency === 'biweekly' ? 14 : 30;
      const diffDays = Math.floor((Date.now() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays >= freqDays) {
        newAlerts.push({
          id: `crm-${contact.id}`,
          message: `حان وقت التواصل مع ${contact.name}`,
          type: 'reminder',
          urgency: 'info',
          timeLeft: `منذ ${diffDays - freqDays} يوم`,
          actionLabel: 'عرض الشبكة',
          actionSection: 'crm',
        });
      }
    });

    setAlerts(newAlerts);
  }, [scheduleEvents, contacts, today]);

  const visibleAlerts = alerts.filter((a) => !dismissed.has(a.id));
  const alertCount = visibleAlerts.length;

  if (!mounted) return null;

  return (
    <>
      {/* Floating Bell Button - positioned in header area */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1, type: 'spring', stiffness: 200 }}
        className="fixed top-4 left-[88px] z-50"
      >
        <Button
          variant="outline"
          size="icon"
          onClick={() => setIsOpen(!isOpen)}
          className={`relative w-10 h-10 rounded-full border-border/50 bg-card/80 backdrop-blur-xl shadow-lg transition-all hover:shadow-xl ${
            isOpen ? 'bg-primary text-primary-foreground' : ''
          }`}
        >
          <Bell className="w-4 h-4" />
          {alertCount > 0 && (
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center shadow-lg shadow-red-500/30"
            >
              {alertCount}
            </motion.div>
          )}
        </Button>
      </motion.div>

      {/* Notification Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />

            {/* Dropdown */}
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="fixed top-16 left-[88px] z-50 w-80"
            >
              <Card className="border-border/50 shadow-2xl bg-card/95 backdrop-blur-xl">
                <CardContent className="p-0">
                  {/* Header */}
                  <div className="flex items-center justify-between p-3 border-b border-border/50">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-amber-400" />
                      <span className="text-sm font-semibold">التنبيهات الاستباقية</span>
                    </div>
                    {alertCount > 0 && (
                      <Badge className="bg-red-500/20 text-red-400 border-0 text-[10px]">
                        {alertCount} تنبيه
                      </Badge>
                    )}
                  </div>

                  {/* Alerts list */}
                  <div className="max-h-80 overflow-y-auto">
                    {visibleAlerts.length === 0 ? (
                      <div className="p-6 text-center">
                        <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-2">
                          <Bell className="w-6 h-6 text-emerald-400" />
                        </div>
                        <p className="text-sm text-muted-foreground">لا توجد تنبيهات حالياً</p>
                        <p className="text-xs text-muted-foreground mt-1">كل شيء على ما يرام!</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-border/30">
                        {visibleAlerts.map((alert) => (
                          <motion.div
                            key={alert.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="p-3"
                          >
                            <div className="flex items-start gap-2.5">
                              <div className={`shrink-0 mt-0.5 p-1.5 rounded-lg ${
                                alert.urgency === 'critical' ? 'bg-red-500/15' :
                                alert.urgency === 'warning' ? 'bg-amber-500/15' : 'bg-sky-500/15'
                              }`}>
                                {alert.type === 'exam' ? (
                                  <BookOpen className={`w-3.5 h-3.5 ${alert.urgency === 'critical' ? 'text-red-400' : 'text-amber-400'}`} />
                                ) : alert.type === 'deadline' ? (
                                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                                ) : (
                                  <AlertTriangle className="w-3.5 h-3.5 text-sky-400" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  {alert.urgency === 'critical' && (
                                    <span className="text-[10px]">⚠️</span>
                                  )}
                                  <p className="text-sm font-medium">{alert.message}</p>
                                </div>
                                <p className="text-[10px] text-muted-foreground mt-0.5">{alert.timeLeft}</p>
                                <div className="flex items-center gap-2 mt-1.5">
                                  {alert.actionLabel && alert.actionSection && (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="h-6 text-[10px] px-2"
                                      onClick={() => {
                                        setActiveSection(alert.actionSection as any);
                                        setIsOpen(false);
                                      }}
                                    >
                                      {alert.actionLabel}
                                    </Button>
                                  )}
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-6 text-[10px] px-2 text-muted-foreground"
                                    onClick={() => setDismissed(prev => new Set(prev).add(alert.id))}
                                  >
                                    <X className="w-3 h-3" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
