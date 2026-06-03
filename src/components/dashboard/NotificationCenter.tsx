'use client';

import { useStore } from '@/store/useStore';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  Send,
  Save,
  TestTube,
  CheckCircle2,
  XCircle,
  Webhook,
  Bot,
  MessageSquare,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface NotificationConfigItem {
  id: string;
  type: string;
  enabled: boolean;
  config: string;
}

export default function NotificationCenter() {
  const { token } = useStore();
  const { toast } = useToast();

  // Telegram state
  const [telegramBotToken, setTelegramBotToken] = useState('');
  const [telegramChatId, setTelegramChatId] = useState('');
  const [telegramEnabled, setTelegramEnabled] = useState(false);
  const [telegramSaving, setTelegramSaving] = useState(false);
  const [telegramTesting, setTelegramTesting] = useState(false);

  // Webhook state
  const [webhookUrl, setWebhookUrl] = useState('');
  const [webhookEnabled, setWebhookEnabled] = useState(false);
  const [webhookSaving, setWebhookSaving] = useState(false);
  const [webhookTesting, setWebhookTesting] = useState(false);

  // Quick send state
  const [messageText, setMessageText] = useState('');
  const [sendChannel, setSendChannel] = useState('telegram');
  const [sending, setSending] = useState(false);

  // Loaded configs
  const [configs, setConfigs] = useState<NotificationConfigItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchConfigs = useCallback(async () => {
    try {
      const res = await fetch('/api/notifications', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('فشل تحميل الإعدادات');
      const data = await res.json();
      const configsList: NotificationConfigItem[] = data.configs || [];
      setConfigs(configsList);

      // Populate form fields from saved configs
      const tgConfig = configsList.find((c) => c.type === 'telegram');
      if (tgConfig) {
        try {
          const parsed = JSON.parse(tgConfig.config);
          setTelegramBotToken(parsed.botToken || '');
          setTelegramChatId(parsed.chatId || '');
          setTelegramEnabled(tgConfig.enabled);
        } catch {
          /* ignore parse errors */
        }
      }

      const whConfig = configsList.find((c) => c.type === 'webhook');
      if (whConfig) {
        try {
          const parsed = JSON.parse(whConfig.config);
          setWebhookUrl(parsed.url || '');
          setWebhookEnabled(whConfig.enabled);
        } catch {
          /* ignore parse errors */
        }
      }
    } catch {
      toast({ title: 'فشل تحميل إعدادات الإشعارات', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [token, toast]);

  useEffect(() => {
    fetchConfigs();
  }, [fetchConfigs]);

  // Save Telegram config
  const saveTelegram = async () => {
    setTelegramSaving(true);
    try {
      const res = await fetch('/api/notifications', {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'telegram',
          config: { botToken: telegramBotToken, chatId: telegramChatId },
          enabled: telegramEnabled,
        }),
      });
      if (!res.ok) throw new Error('فشل حفظ إعدادات تيليجرام');
      toast({ title: 'تم حفظ إعدادات تيليجرام بنجاح' });
      fetchConfigs();
    } catch {
      toast({ title: 'فشل حفظ إعدادات تيليجرام', variant: 'destructive' });
    } finally {
      setTelegramSaving(false);
    }
  };

  // Test Telegram
  const testTelegram = async () => {
    setTelegramTesting(true);
    try {
      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'telegram',
          message: '🔔 اختبار إشعار من نظام Life OS\nتم إرسال هذه الرسلة بنجاح!',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'فشل إرسال رسالة الاختبار');
      toast({ title: 'تم إرسال رسالة الاختبار بنجاح!' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'فشل إرسال رسالة الاختبار';
      toast({ title: msg, variant: 'destructive' });
    } finally {
      setTelegramTesting(false);
    }
  };

  // Save Webhook config
  const saveWebhook = async () => {
    setWebhookSaving(true);
    try {
      const res = await fetch('/api/notifications', {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'webhook',
          config: { url: webhookUrl },
          enabled: webhookEnabled,
        }),
      });
      if (!res.ok) throw new Error('فشل حفظ إعدادات الويب هوك');
      toast({ title: 'تم حفظ إعدادات الويب هوك بنجاح' });
      fetchConfigs();
    } catch {
      toast({ title: 'فشل حفظ إعدادات الويب هوك', variant: 'destructive' });
    } finally {
      setWebhookSaving(false);
    }
  };

  // Test Webhook
  const testWebhook = async () => {
    setWebhookTesting(true);
    try {
      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'webhook',
          message: '🔔 اختبار ويب هوك من نظام Life OS',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'فشل إرسال اختبار الويب هوك');
      toast({ title: 'تم إرسال اختبار الويب هوك بنجاح!' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'فشل إرسال اختبار الويب هوك';
      toast({ title: msg, variant: 'destructive' });
    } finally {
      setWebhookTesting(false);
    }
  };

  // Quick send
  const handleSend = async () => {
    if (!messageText.trim()) return;
    setSending(true);
    try {
      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: sendChannel,
          message: messageText.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'فشل إرسال الإشعار');
      toast({ title: 'تم إرسال الإشعار بنجاح!' });
      setMessageText('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'فشل إرسال الإشعار';
      toast({ title: msg, variant: 'destructive' });
    } finally {
      setSending(false);
    }
  };

  // Channel status
  const telegramConfigured = configs.some(
    (c) => c.type === 'telegram' && c.enabled && c.config
  );
  const webhookConfigured = configs.some(
    (c) => c.type === 'webhook' && c.enabled && c.config
  );
  const anyChannelConfigured = telegramConfigured || webhookConfigured;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="grid md:grid-cols-2 gap-6"
    >
      {/* Left Column: Configurations */}
      <div className="space-y-6">
        {/* Status Overview */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Bell className="w-5 h-5 text-amber-400" />
              مركز الإشعارات
              <Badge
                variant="secondary"
                className={cn(
                  'text-xs',
                  anyChannelConfigured
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    : 'bg-red-500/10 text-red-400 border-red-500/20'
                )}
              >
                {anyChannelConfigured ? 'متصل' : 'غير متصل'}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {/* Telegram Status */}
              <div
                className={cn(
                  'flex items-center gap-2 p-3 rounded-lg border',
                  telegramConfigured
                    ? 'bg-emerald-500/5 border-emerald-500/20'
                    : 'bg-muted/30 border-border/30'
                )}
              >
                {telegramConfigured ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-muted-foreground shrink-0" />
                )}
                <div>
                  <p className="text-xs font-medium">تيليجرام</p>
                  <p className="text-[10px] text-muted-foreground">
                    {telegramConfigured ? 'متصل' : 'غير مُعد'}
                  </p>
                </div>
              </div>

              {/* Webhook Status */}
              <div
                className={cn(
                  'flex items-center gap-2 p-3 rounded-lg border',
                  webhookConfigured
                    ? 'bg-emerald-500/5 border-emerald-500/20'
                    : 'bg-muted/30 border-border/30'
                )}
              >
                {webhookConfigured ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-muted-foreground shrink-0" />
                )}
                <div>
                  <p className="text-xs font-medium">ويب هوك</p>
                  <p className="text-[10px] text-muted-foreground">
                    {webhookConfigured ? 'متصل' : 'غير مُعد'}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Telegram Bot Setup */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Bot className="w-5 h-5 text-sky-400" />
              إعداد بوت تيليجرام
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AnimatePresence>
              {loading ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center justify-center py-8"
                >
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4"
                >
                  {/* Enable Toggle */}
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">تفعيل تيليجرام</Label>
                    <Switch
                      checked={telegramEnabled}
                      onCheckedChange={setTelegramEnabled}
                    />
                  </div>

                  {/* Bot Token */}
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">
                      رمز البوت (Bot Token)
                    </Label>
                    <Input
                      placeholder="123456:ABC-DEF..."
                      value={telegramBotToken}
                      onChange={(e) => setTelegramBotToken(e.target.value)}
                      dir="ltr"
                      type="password"
                    />
                  </div>

                  {/* Chat ID */}
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">
                      معرّف المحادثة (Chat ID)
                    </Label>
                    <Input
                      placeholder="-1001234567890"
                      value={telegramChatId}
                      onChange={(e) => setTelegramChatId(e.target.value)}
                      dir="ltr"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      onClick={saveTelegram}
                      disabled={telegramSaving || (!telegramBotToken && !telegramChatId)}
                    >
                      {telegramSaving ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin ml-1" />
                      ) : (
                        <Save className="w-3.5 h-3.5 ml-1" />
                      )}
                      حفظ
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={testTelegram}
                      disabled={telegramTesting || !telegramConfigured}
                    >
                      {telegramTesting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin ml-1" />
                      ) : (
                        <TestTube className="w-3.5 h-3.5 ml-1" />
                      )}
                      اختبار
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        {/* Webhook Setup */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Webhook className="w-5 h-5 text-purple-400" />
              إعداد الويب هوك
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Enable Toggle */}
              <div className="flex items-center justify-between">
                <Label className="text-sm">تفعيل الويب هوك</Label>
                <Switch
                  checked={webhookEnabled}
                  onCheckedChange={setWebhookEnabled}
                />
              </div>

              {/* Webhook URL */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  رابط الويب هوك
                </Label>
                <Input
                  placeholder="https://hooks.example.com/..."
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  dir="ltr"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={saveWebhook}
                  disabled={webhookSaving || !webhookUrl}
                >
                  {webhookSaving ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin ml-1" />
                  ) : (
                    <Save className="w-3.5 h-3.5 ml-1" />
                  )}
                  حفظ
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={testWebhook}
                  disabled={webhookTesting || !webhookConfigured}
                >
                  {webhookTesting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin ml-1" />
                  ) : (
                    <TestTube className="w-3.5 h-3.5 ml-1" />
                  )}
                  اختبار
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right Column: Quick Send */}
      <div className="space-y-6">
        <Card className="border-border/50 h-fit">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-emerald-400" />
              إرسال سريع
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Channel Select */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  قناة الإرسال
                </Label>
                <Select value={sendChannel} onValueChange={setSendChannel}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر القناة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="telegram">
                      <div className="flex items-center gap-2">
                        <Bot className="w-3.5 h-3.5" />
                        تيليجرام
                      </div>
                    </SelectItem>
                    <SelectItem value="webhook">
                      <div className="flex items-center gap-2">
                        <Webhook className="w-3.5 h-3.5" />
                        ويب هوك
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Message */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">الرسالة</Label>
                <Textarea
                  placeholder="اكتب رسالتك هنا..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  className="min-h-[160px] resize-none"
                />
              </div>

              {/* Send Button */}
              <Button
                className="w-full"
                onClick={handleSend}
                disabled={sending || !messageText.trim()}
              >
                {sending ? (
                  <Loader2 className="w-4 h-4 animate-spin ml-2" />
                ) : (
                  <Send className="w-4 h-4 ml-2" />
                )}
                إرسال الإشعار
              </Button>

              {/* Quick Messages */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  رسائل سريعة
                </Label>
                <div className="flex flex-wrap gap-2">
                  {[
                    '⏰ تم إنجاز المهمة',
                    '🎯 تم إكمال الهدف',
                    '📊 تقرير يومي',
                    '💡 فكرة جديدة',
                  ].map((quickMsg) => (
                    <button
                      key={quickMsg}
                      onClick={() => setMessageText(quickMsg)}
                      className={cn(
                        'px-3 py-1.5 rounded-lg text-xs border transition-all',
                        'bg-muted/50 border-border/30 text-muted-foreground',
                        'hover:bg-muted hover:text-foreground'
                      )}
                    >
                      {quickMsg}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
