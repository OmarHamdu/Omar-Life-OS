'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Server,
  Plus,
  Trash2,
  Wifi,
  WifiOff,
  Activity,
  RefreshCw,
  Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useStore } from '@/store/useStore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface MonitoredServer {
  id: string;
  name: string;
  host: string;
  port: number;
  protocol: string;
  status: 'online' | 'offline' | 'unknown';
  lastCheck: string | null;
  uptime: number;
}

const protocolConfig: Record<string, { label: string; color: string }> = {
  http: { label: 'HTTP', color: 'bg-sky-500/15 text-sky-400 border-sky-500/25' },
  https: { label: 'HTTPS', color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25' },
  ssh: { label: 'SSH', color: 'bg-purple-500/15 text-purple-400 border-purple-500/25' },
  ping: { label: 'PING', color: 'bg-amber-500/15 text-amber-400 border-amber-500/25' },
};

const statusConfig: Record<string, { label: string; color: string; ringColor: string; icon: React.ElementType }> = {
  online: {
    label: 'متصل',
    color: 'bg-emerald-500',
    ringColor: 'ring-emerald-500/30',
    icon: Wifi,
  },
  offline: {
    label: 'غير متصل',
    color: 'bg-red-500',
    ringColor: 'ring-red-500/30',
    icon: WifiOff,
  },
  unknown: {
    label: 'غير معروف',
    color: 'bg-gray-500',
    ringColor: 'ring-gray-500/30',
    icon: Activity,
  },
};

export default function ServerMonitor() {
  const { token } = useStore();
  const { toast } = useToast();

  const [servers, setServers] = useState<MonitoredServer[]>([]);
  const [loading, setLoading] = useState(true);
  const [pinging, setPinging] = useState<Set<string>>(new Set());
  const [pingingAll, setPingingAll] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  // Add server form state
  const [newName, setNewName] = useState('');
  const [newHost, setNewHost] = useState('');
  const [newPort, setNewPort] = useState('');
  const [newProtocol, setNewProtocol] = useState('http');

  const authHeaders = useCallback(() => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }), [token]);

  // Fetch all servers
  const fetchServers = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/servers', {
        method: 'GET',
        headers: authHeaders(),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.error || `خطأ في جلب البيانات (${res.status})`);
      }
      const data = await res.json();
      setServers(data.servers || []);
    } catch (error) {
      toast({
        title: 'خطأ في جلب الخوادم',
        description: error instanceof Error ? error.message : 'حدث خطأ غير متوقع',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [token, authHeaders, toast]);

  // Ping a single server
  const pingServer = useCallback(async (serverId: string) => {
    if (!token) return;
    setPinging((prev) => new Set(prev).add(serverId));
    try {
      const res = await fetch('/api/servers', {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ id: serverId }),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.error || `خطأ في الفحص (${res.status})`);
      }
      const data = await res.json();

      // Update the server in state with the ping result
      setServers((prev) =>
        prev.map((s) =>
          s.id === serverId
            ? {
                ...s,
                status: data.server.status,
                lastCheck: data.server.lastCheck,
                uptime: data.responseTime || data.server.uptime,
              }
            : s
        )
      );
    } catch (error) {
      toast({
        title: 'فشل فحص الخادم',
        description: error instanceof Error ? error.message : 'حدث خطأ غير متوقع',
        variant: 'destructive',
      });
    } finally {
      setPinging((prev) => {
        const next = new Set(prev);
        next.delete(serverId);
        return next;
      });
    }
  }, [token, authHeaders, toast]);

  // Ping all servers
  const pingAllServers = useCallback(async () => {
    if (!token || servers.length === 0) return;
    setPingingAll(true);
    try {
      await Promise.all(
        servers.map((server) => pingServer(server.id))
      );
      toast({
        title: 'تم فحص جميع الخوادم',
        description: `تم فحص ${servers.length} خادم بنجاح`,
      });
    } catch {
      // Individual errors are handled in pingServer
    } finally {
      setPingingAll(false);
    }
  }, [token, servers, pingServer, toast]);

  // Add a new server
  const addServer = useCallback(async () => {
    if (!token) return;

    const trimmedName = newName.trim();
    const trimmedHost = newHost.trim();
    const portNumber = parseInt(newPort.trim(), 10);

    if (!trimmedName || !trimmedHost) {
      toast({
        title: 'حقول مطلوبة',
        description: 'يرجى إدخال اسم الخادم والعنوان',
        variant: 'destructive',
      });
      return;
    }

    if (isNaN(portNumber) || portNumber < 1 || portNumber > 65535) {
      toast({
        title: 'منفذ غير صالح',
        description: 'يرجى إدخال رقم منفذ صالح (1-65535)',
        variant: 'destructive',
      });
      return;
    }

    try {
      const res = await fetch('/api/servers', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          name: trimmedName,
          host: trimmedHost,
          port: portNumber,
          protocol: newProtocol,
        }),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.error || `خطأ في إضافة الخادم (${res.status})`);
      }
      const data = await res.json();

      setServers((prev) => [data.server, ...prev]);
      setIsAddDialogOpen(false);
      resetForm();
      toast({
        title: 'تمت إضافة الخادم',
        description: `تمت إضافة "${trimmedName}" بنجاح`,
      });
    } catch (error) {
      toast({
        title: 'فشل إضافة الخادم',
        description: error instanceof Error ? error.message : 'حدث خطأ غير متوقع',
        variant: 'destructive',
      });
    }
  }, [token, newName, newHost, newPort, newProtocol, authHeaders, toast]);

  // Delete a server
  const deleteServer = useCallback(async (serverId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/servers?id=${serverId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.error || `خطأ في حذف الخادم (${res.status})`);
      }
      setServers((prev) => prev.filter((s) => s.id !== serverId));
      toast({
        title: 'تم حذف الخادم',
        description: 'تم حذف الخادم من القائمة',
      });
    } catch (error) {
      toast({
        title: 'فشل حذف الخادم',
        description: error instanceof Error ? error.message : 'حدث خطأ غير متوقع',
        variant: 'destructive',
      });
    }
  }, [token, authHeaders, toast]);

  const resetForm = () => {
    setNewName('');
    setNewHost('');
    setNewPort('');
    setNewProtocol('http');
  };

  // Load servers on mount
  useEffect(() => {
    fetchServers();
  }, [fetchServers]);

  // Format last check time
  const formatLastCheck = (lastCheck: string | null): string => {
    if (!lastCheck) return 'لم يتم الفحص بعد';
    const date = new Date(lastCheck);
    return date.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const onlineCount = servers.filter((s) => s.status === 'online').length;
  const offlineCount = servers.filter((s) => s.status === 'offline').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header Card */}
      <Card className="border-border/50 backdrop-blur-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <CardTitle className="text-lg flex items-center gap-3">
              <div className="p-2 rounded-xl bg-sky-500/10">
                <Server className="w-5 h-5 text-sky-400" />
              </div>
              <div>
                <span className="text-foreground">مراقبة الخوادم</span>
                <p className="text-xs text-muted-foreground font-normal mt-0.5">
                  فحص حالة الخوادم والاتصال بها
                </p>
              </div>
            </CardTitle>
            <div className="flex items-center gap-2">
              {/* Quick Stats */}
              {servers.length > 0 && (
                <div className="hidden sm:flex items-center gap-3 mr-4">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span className="text-xs text-muted-foreground">
                      {onlineCount} متصل
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                    <span className="text-xs text-muted-foreground">
                      {offlineCount} غير متصل
                    </span>
                  </div>
                </div>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={pingAllServers}
                disabled={servers.length === 0 || pingingAll}
                className="gap-2"
              >
                <RefreshCw
                  className={cn('w-4 h-4', pingingAll && 'animate-spin')}
                />
                <span className="hidden sm:inline">فحص الكل</span>
              </Button>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-2">
                    <Plus className="w-4 h-4" />
                    <span className="hidden sm:inline">إضافة خادم</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Globe className="w-5 h-5 text-sky-400" />
                      إضافة خادم جديد
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">
                        اسم الخادم
                      </label>
                      <Input
                        placeholder="مثال: خادم الإنتاج"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addServer()}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">
                        عنوان المضيف
                      </label>
                      <Input
                        placeholder="مثال: example.com أو 192.168.1.1"
                        value={newHost}
                        onChange={(e) => setNewHost(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addServer()}
                        dir="ltr"
                        className="text-left"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">
                          رقم المنفذ
                        </label>
                        <Input
                          type="number"
                          placeholder="80"
                          value={newPort}
                          onChange={(e) => setNewPort(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && addServer()}
                          dir="ltr"
                          className="text-left"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">
                          البروتوكول
                        </label>
                        <Select value={newProtocol} onValueChange={setNewProtocol}>
                          <SelectTrigger className="w-full" dir="rtl">
                            <SelectValue placeholder="اختر البروتوكول" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="http">HTTP</SelectItem>
                            <SelectItem value="https">HTTPS</SelectItem>
                            <SelectItem value="ssh">SSH</SelectItem>
                            <SelectItem value="ping">PING</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                  <DialogFooter className="gap-2 sm:gap-0">
                    <DialogClose asChild>
                      <Button variant="outline">إلغاء</Button>
                    </DialogClose>
                    <Button onClick={addServer} className="gap-2">
                      <Plus className="w-4 h-4" />
                      إضافة الخادم
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Loading State */}
      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-16"
        >
          <RefreshCw className="w-8 h-8 text-sky-400 animate-spin mb-4" />
          <p className="text-sm text-muted-foreground">جارٍ تحميل الخوادم...</p>
        </motion.div>
      )}

      {/* Empty State */}
      {!loading && servers.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="border-dashed border-2 border-border/40">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="p-4 rounded-2xl bg-muted/50 mb-4">
                <Server className="w-10 h-10 text-muted-foreground/50" />
              </div>
              <p className="text-lg font-medium text-muted-foreground mb-2">
                لا توجد خوادم مضافة
              </p>
              <p className="text-sm text-muted-foreground/70 mb-6 text-center max-w-sm">
                أضف خوادمك لبدء مراقبة حالتها واستجابتها في الوقت الفعلي
              </p>
              <Button
                onClick={() => setIsAddDialogOpen(true)}
                className="gap-2"
              >
                <Plus className="w-4 h-4" />
                إضافة أول خادم
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Servers Grid */}
      {!loading && servers.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {servers.map((server, index) => {
              const proto = protocolConfig[server.protocol] || protocolConfig.http;
              const status = statusConfig[server.status] || statusConfig.unknown;
              const StatusIcon = status.icon;
              const isPinging = pinging.has(server.id);

              return (
                <motion.div
                  key={server.id}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <Card
                    className={cn(
                      'group relative border backdrop-blur-sm transition-all hover:shadow-md',
                      server.status === 'online'
                        ? 'border-emerald-500/20 bg-emerald-500/[0.02]'
                        : server.status === 'offline'
                          ? 'border-red-500/20 bg-red-500/[0.02]'
                          : 'border-border/50'
                    )}
                  >
                    {/* Status indicator bar */}
                    <div
                      className={cn(
                        'absolute top-0 start-0 end-0 h-0.5 rounded-t-xl',
                        server.status === 'online'
                          ? 'bg-emerald-500'
                          : server.status === 'offline'
                            ? 'bg-red-500'
                            : 'bg-gray-500'
                      )}
                    />

                    <CardContent className="p-5">
                      {/* Server Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          {/* Status dot with pulse animation */}
                          <div className="relative shrink-0">
                            <span
                              className={cn(
                                'block w-3 h-3 rounded-full',
                                status.color,
                                server.status === 'online' && 'animate-pulse'
                              )}
                            />
                            <span
                              className={cn(
                                'absolute inset-0 w-3 h-3 rounded-full animate-ping opacity-20',
                                status.color
                              )}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="text-sm font-semibold text-foreground truncate">
                              {server.name}
                            </h3>
                            <p
                              className="text-xs text-muted-foreground truncate font-mono mt-0.5"
                              dir="ltr"
                            >
                              {server.host}:{server.port}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className={cn(
                            'shrink-0 text-[10px] font-medium px-2 py-0 h-5 border',
                            proto.color
                          )}
                        >
                          {proto.label}
                        </Badge>
                      </div>

                      {/* Server Details */}
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="space-y-1">
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                            الحالة
                          </p>
                          <div className="flex items-center gap-1.5">
                            <StatusIcon
                              className={cn(
                                'w-3.5 h-3.5',
                                server.status === 'online'
                                  ? 'text-emerald-400'
                                  : server.status === 'offline'
                                    ? 'text-red-400'
                                    : 'text-gray-400'
                              )}
                            />
                            <span
                              className={cn(
                                'text-xs font-medium',
                                server.status === 'online'
                                  ? 'text-emerald-400'
                                  : server.status === 'offline'
                                    ? 'text-red-400'
                                    : 'text-gray-400'
                              )}
                            >
                              {status.label}
                            </span>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                            زمن الاستجابة
                          </p>
                          <div className="flex items-center gap-1.5">
                            <Activity
                              className={cn(
                                'w-3.5 h-3.5',
                                server.uptime < 200
                                  ? 'text-emerald-400'
                                  : server.uptime < 500
                                    ? 'text-amber-400'
                                    : server.uptime > 0
                                      ? 'text-red-400'
                                      : 'text-gray-400'
                              )}
                            />
                            <span
                              className={cn(
                                'text-xs font-medium font-mono',
                                server.uptime < 200
                                  ? 'text-emerald-400'
                                  : server.uptime < 500
                                    ? 'text-amber-400'
                                    : server.uptime > 0
                                      ? 'text-red-400'
                                      : 'text-gray-400'
                              )}
                            >
                              {server.uptime > 0 ? `${server.uptime}ms` : '—'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Last Check */}
                      <div className="mb-4 pb-4 border-b border-border/30">
                        <p className="text-[10px] text-muted-foreground mb-1">
                          آخر فحص
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatLastCheck(server.lastCheck)}
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => pingServer(server.id)}
                          disabled={isPinging}
                          className={cn(
                            'flex-1 gap-2 text-xs',
                            server.status === 'online' &&
                              'border-emerald-500/25 text-emerald-400 hover:bg-emerald-500/10',
                            server.status === 'offline' &&
                              'border-red-500/25 text-red-400 hover:bg-red-500/10'
                          )}
                        >
                          <RefreshCw
                            className={cn(
                              'w-3.5 h-3.5',
                              isPinging && 'animate-spin'
                            )}
                          />
                          فحص
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteServer(server.id)}
                          className="text-muted-foreground hover:text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
