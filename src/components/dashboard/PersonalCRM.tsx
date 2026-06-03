'use client';

import { useStore } from '@/store/useStore';
import { motion } from 'framer-motion';
import { useState, useMemo, useSyncExternalStore } from 'react';
import {
  Users, Heart, Briefcase, UserPlus, Trash2, Phone, MessageSquare,
  Clock, AlertCircle, CheckCircle2, Edit2, X, Save,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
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

const relationTypes = [
  { value: 'family', label: 'عائلة', icon: Heart, color: 'text-pink-400', bg: 'bg-pink-500/10', border: 'border-pink-500/20' },
  { value: 'professional', label: 'مهني', icon: Briefcase, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
  { value: 'friend', label: 'صديق', icon: Users, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  { value: 'freelance', label: 'عمل حر', icon: Briefcase, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
] as const;

const reminderFreqs = [
  { value: 'weekly', label: 'أسبوعي' },
  { value: 'biweekly', label: 'نصف شهري' },
  { value: 'monthly', label: 'شهري' },
] as const;

export default function PersonalCRM() {
  const { contacts, addContact, updateContact, deleteContact, logContactTouch } = useStore();
  const mounted = useSyncExternalStore(mountedStore.subscribe, mountedStore.getSnapshot, mountedStore.getServerSnapshot);

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [relation, setRelation] = useState<'family' | 'professional' | 'friend' | 'freelance'>('family');
  const [frequency, setFrequency] = useState<'weekly' | 'biweekly' | 'monthly'>('weekly');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const today = new Date();

  // Calculate overdue contacts
  const overdueContacts = useMemo(() => {
    return contacts.filter((c) => {
      const lastDate = new Date(c.lastContact);
      const freqDays = c.reminderFrequency === 'weekly' ? 7 : c.reminderFrequency === 'biweekly' ? 14 : 30;
      const diffDays = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
      return diffDays >= freqDays;
    });
  }, [contacts, today]);

  const filteredContacts = useMemo(() => {
    const base = activeFilter === 'all' ? contacts : contacts.filter((c) => c.relation === activeFilter);
    return base.sort((a, b) => new Date(a.lastContact).getTime() - new Date(b.lastContact).getTime());
  }, [contacts, activeFilter]);

  const getDaysSinceContact = (dateStr: string) => {
    return Math.floor((today.getTime() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24));
  };

  const getFrequencyDays = (freq: string) => {
    return freq === 'weekly' ? 7 : freq === 'biweekly' ? 14 : 30;
  };

  const isOverdue = (contact: typeof contacts[0]) => {
    return getDaysSinceContact(contact.lastContact) >= getFrequencyDays(contact.reminderFrequency);
  };

  const handleAdd = () => {
    if (!name.trim()) return;
    addContact({ name, relation, lastContact: new Date().toISOString(), reminderFrequency: frequency, notes, phone });
    resetForm();
  };

  const handleEdit = (id: string) => {
    const c = contacts.find((ct) => ct.id === id);
    if (!c) return;
    setEditId(id);
    setName(c.name);
    setRelation(c.relation);
    setFrequency(c.reminderFrequency);
    setPhone(c.phone || '');
    setNotes(c.notes || '');
    setShowForm(true);
  };

  const handleSaveEdit = () => {
    if (!editId || !name.trim()) return;
    updateContact(editId, { name, relation, reminderFrequency: frequency, phone, notes });
    resetForm();
  };

  const resetForm = () => {
    setShowForm(false);
    setEditId(null);
    setName('');
    setRelation('family');
    setFrequency('weekly');
    setPhone('');
    setNotes('');
  };

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      {/* Overdue Alerts */}
      {overdueContacts.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-amber-500/20 bg-gradient-to-bl from-amber-500/10 via-card to-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400" />
                تنبيهات المتابعة المستحقة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {overdueContacts.slice(0, 5).map((contact) => {
                  const days = getDaysSinceContact(contact.lastContact);
                  const typeInfo = relationTypes.find((r) => r.value === contact.relation);
                  return (
                    <div
                      key={contact.id}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/10"
                    >
                      <div className="flex items-center gap-2">
                        {typeInfo && <typeInfo.icon className={`w-4 h-4 ${typeInfo.color}`} />}
                        <div>
                          <p className="text-sm font-medium">{contact.name}</p>
                          <p className="text-xs text-muted-foreground">آخر تواصل منذ {days} يوم</p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => logContactTouch(contact.id)} className="h-7 text-[10px] gap-1 border-amber-500/30 text-amber-400">
                        <CheckCircle2 className="w-3 h-3" /> تم التواصل
                      </Button>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Contact Grid */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="w-4 h-4 text-violet-400" />
                شبكة التواصل
              </CardTitle>
              <Button size="sm" onClick={() => { resetForm(); setShowForm(!showForm); }} className="gap-1.5 h-7 text-xs">
                <UserPlus className="w-3.5 h-3.5" /> إضافة
              </Button>
            </div>
            {/* Filter */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              <Button size="sm" variant={activeFilter === 'all' ? 'default' : 'outline'} onClick={() => setActiveFilter('all')} className="h-6 text-[10px] px-2">
                الكل ({contacts.length})
              </Button>
              {relationTypes.map((rt) => {
                const count = contacts.filter((c) => c.relation === rt.value).length;
                return (
                  <Button
                    key={rt.value}
                    size="sm"
                    variant={activeFilter === rt.value ? 'default' : 'outline'}
                    onClick={() => setActiveFilter(rt.value)}
                    className={`h-6 text-[10px] px-2 ${activeFilter !== rt.value ? rt.color : ''}`}
                  >
                    {rt.label} ({count})
                  </Button>
                );
              })}
            </div>
          </CardHeader>
          <CardContent>
            {/* Add/Edit Form */}
            {showForm && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-4">
                <div className="p-3 rounded-xl bg-card border border-border/50 space-y-2">
                  <Input placeholder="الاسم" value={name} onChange={(e) => setName(e.target.value)} className="h-8 text-sm" />
                  <div className="flex gap-2">
                    <Select value={relation} onValueChange={(v) => setRelation(v as typeof relation)}>
                      <SelectTrigger className="flex-1 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {relationTypes.map((rt) => (
                          <SelectItem key={rt.value} value={rt.value}>{rt.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={frequency} onValueChange={(v) => setFrequency(v as typeof frequency)}>
                      <SelectTrigger className="flex-1 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {reminderFreqs.map((rf) => (
                          <SelectItem key={rf.value} value={rf.value}>{rf.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Input placeholder="رقم الهاتف (اختياري)" value={phone} onChange={(e) => setPhone(e.target.value)} className="h-8 text-sm" />
                  <Textarea placeholder="ملاحظات (اختياري)" value={notes} onChange={(e) => setNotes(e.target.value)} className="text-sm min-h-[60px]" />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={editId ? handleSaveEdit : handleAdd} disabled={!name.trim()} className="flex-1 h-8 gap-1.5">
                      <Save className="w-3.5 h-3.5" /> {editId ? 'حفظ التعديلات' : 'إضافة'}
                    </Button>
                    <Button size="sm" variant="outline" onClick={resetForm} className="h-8">
                      <X className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            <Separator className="mb-3" />

            {/* Contact Cards */}
            <div className="space-y-2">
              {filteredContacts.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-6">لا توجد جهات اتصال</p>
              ) : (
                filteredContacts.map((contact, i) => {
                  const typeInfo = relationTypes.find((r) => r.value === contact.relation);
                  const overdue = isOverdue(contact);
                  const daysSince = getDaysSinceContact(contact.lastContact);
                  const Icon = typeInfo?.icon || User;
                  return (
                    <motion.div
                      key={contact.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className={`p-3 rounded-xl border transition-all ${
                        overdue
                          ? 'bg-amber-500/5 border-amber-500/20'
                          : `${typeInfo?.bg || ''} ${typeInfo?.border || 'border-border/50'}`
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${typeInfo?.bg}`}>
                            <Icon className={`w-4 h-4 ${typeInfo?.color}`} />
                          </div>
                          <div>
                            <p className="text-sm font-medium">{contact.name}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <Badge variant="outline" className={`text-[10px] ${typeInfo?.color} ${typeInfo?.border} border`}>
                                {typeInfo?.label}
                              </Badge>
                              <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                                <Clock className="w-2.5 h-2.5" />
                                {daysSince === 0 ? 'اليوم' : `منذ ${daysSince} يوم`}
                              </span>
                            </div>
                            {contact.phone && (
                              <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1">
                                <Phone className="w-2.5 h-2.5" /> {contact.phone}
                              </p>
                            )}
                            {contact.notes && (
                              <p className="text-[10px] text-muted-foreground mt-0.5">{contact.notes}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {overdue && (
                            <Badge className="bg-amber-500/20 text-amber-400 border-0 text-[10px]">
                              مستحق
                            </Badge>
                          )}
                          <Button variant="ghost" size="icon" className="w-7 h-7" onClick={() => logContactTouch(contact.id)}>
                            <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                          </Button>
                          <Button variant="ghost" size="icon" className="w-7 h-7" onClick={() => handleEdit(contact.id)}>
                            <Edit2 className="w-3.5 h-3.5 text-muted-foreground" />
                          </Button>
                          <Button variant="ghost" size="icon" className="w-7 h-7" onClick={() => deleteContact(contact.id)}>
                            <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
