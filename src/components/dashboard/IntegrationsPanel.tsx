'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Youtube,
  Github,
  Trello,
  Save,
  RefreshCw,
  Users,
  Eye,
  Video,
  Star,
  Code2,
  FileText,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Settings,
  ExternalLink,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';

/* -------------------------------------------------------------------------- */
/*  Types                                                                      */
/* -------------------------------------------------------------------------- */

interface SavedConfig {
  id: string;
  platform: string;
  enabled: boolean;
  config: string;
}

interface YouTubeStats {
  subscriberCount?: string;
  viewCount?: string;
  videoCount?: string;
  title?: string;
  description?: string;
  thumbnails?: { default?: { url: string } };
}

interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  private: boolean;
}

interface TrelloCard {
  id: string;
  name: string;
  desc: string;
  idBoard: string;
  idList: string;
  url: string;
  labels: { id: string; name: string; color: string }[];
  due: string | null;
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const formatNumber = (num?: string): string => {
  if (!num) return '—';
  const n = parseInt(num, 10);
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString('ar-EG');
};

const languageColor: Record<string, string> = {
  TypeScript: 'text-blue-400',
  JavaScript: 'text-yellow-400',
  Python: 'text-green-400',
  Rust: 'text-orange-400',
  Go: 'text-cyan-400',
  Java: 'text-red-400',
  'C++': 'text-pink-400',
  C: 'text-gray-400',
  Ruby: 'text-red-500',
  PHP: 'text-purple-400',
  Swift: 'text-orange-500',
  Kotlin: 'text-violet-400',
  Dart: 'text-sky-400',
  Shell: 'text-lime-400',
  HTML: 'text-orange-600',
  CSS: 'text-blue-500',
};

/* -------------------------------------------------------------------------- */
/*  YouTube Panel                                                              */
/* -------------------------------------------------------------------------- */

function YouTubePanel() {
  const { token } = useStore();
  const [apiKey, setApiKey] = useState('');
  const [channelName, setChannelName] = useState('');
  const [channelId, setChannelId] = useState('');
  const [saving, setSaving] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [stats, setStats] = useState<YouTubeStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const headers = useCallback(
    () => ({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }),
    [token]
  );

  const handleSave = async () => {
    if (!apiKey.trim()) return;
    setSaving(true);
    setSaveSuccess(false);
    setError(null);
    try {
      const res = await fetch('/api/integrations', {
        method: 'PUT',
        headers: headers(),
        body: JSON.stringify({
          platform: 'youtube',
          config: {
            apiKey: apiKey.trim(),
            channelName: channelName.trim(),
            channelId: channelId.trim(),
          },
          enabled: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'فشل في حفظ الإعدادات');
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'حدث خطأ غير متوقع';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleFetch = async () => {
    setFetching(true);
    setError(null);
    setStats(null);
    try {
      const res = await fetch('/api/integrations', {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ platform: 'youtube', action: 'search' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'فشل في جلب البيانات');
      const channel = data.data?.items?.[0];
      if (channel) {
        setStats({
          subscriberCount: channel.statistics?.subscriberCount,
          viewCount: channel.statistics?.viewCount,
          videoCount: channel.statistics?.videoCount,
          title: channel.snippet?.title,
          description: channel.snippet?.description,
          thumbnails: channel.snippet?.thumbnails,
        });
      } else {
        setError('لم يتم العثور على قناة. تحقق من الإعدادات.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'حدث خطأ غير متوقع';
      setError(msg);
    } finally {
      setFetching(false);
    }
  };

  const loadSaved = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/integrations?platform=youtube', {
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });
      const data = await res.json();
      const configs: SavedConfig[] = data.integrations ?? [];
      if (configs.length > 0) {
        const parsed = JSON.parse(configs[0].config);
        if (parsed.apiKey) setApiKey(parsed.apiKey);
        if (parsed.channelName) setChannelName(parsed.channelName);
        if (parsed.channelId) setChannelId(parsed.channelId);
      }
    } catch {
      /* ignore */
    }
  }, [token]);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  return (
    <div className="space-y-6">
      {/* Config Section */}
      <Card className="border-border/50 bg-gradient-to-br from-red-500/5 to-pink-500/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Youtube className="w-5 h-5 text-red-400" />
            إعدادات يوتيوب
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="yt-api-key">مفتاح API</Label>
            <Input
              id="yt-api-key"
              type="password"
              placeholder="أدخل مفتاح YouTube API"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              dir="ltr"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="yt-channel-name">اسم القناة (للبحث)</Label>
              <Input
                id="yt-channel-name"
                placeholder="مثال: MrBeast"
                value={channelName}
                onChange={(e) => setChannelName(e.target.value)}
                dir="ltr"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="yt-channel-id">معرّف القناة</Label>
              <Input
                id="yt-channel-id"
                placeholder="UCK8sQm0R5d-2lE8sSlEBmVQ"
                value={channelId}
                onChange={(e) => setChannelId(e.target.value)}
                dir="ltr"
              />
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 rounded-lg p-3"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </motion.div>
          )}

          <div className="flex items-center gap-3">
            <Button onClick={handleSave} disabled={saving || !apiKey.trim()}>
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : saveSuccess ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {saving ? 'جارٍ الحفظ...' : saveSuccess ? 'تم الحفظ!' : 'حفظ الإعدادات'}
            </Button>
            <Button
              variant="outline"
              onClick={handleFetch}
              disabled={fetching || !apiKey.trim()}
            >
              {fetching ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              {fetching ? 'جارٍ الجلب...' : 'جلب الإحصائيات'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats Section */}
      <AnimatePresence mode="wait">
        {stats && (
          <motion.div
            key="yt-stats"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            {stats.title && (
              <div className="mb-4 flex items-center gap-3">
                {stats.thumbnails?.default?.url && (
                  <img
                    src={stats.thumbnails.default.url}
                    alt=""
                    className="w-10 h-10 rounded-full"
                  />
                )}
                <div>
                  <p className="font-semibold text-sm">{stats.title}</p>
                  <p className="text-xs text-muted-foreground line-clamp-1 max-w-md">
                    {stats.description || ''}
                  </p>
                </div>
              </div>
            )}
            <div className="grid grid-cols-3 gap-4">
              {[
                {
                  label: 'المشتركين',
                  value: formatNumber(stats.subscriberCount),
                  icon: Users,
                  color: 'text-red-400',
                  bg: 'bg-red-500/10',
                  border: 'border-red-500/20',
                },
                {
                  label: 'إجمالي المشاهدات',
                  value: formatNumber(stats.viewCount),
                  icon: Eye,
                  color: 'text-pink-400',
                  bg: 'bg-pink-500/10',
                  border: 'border-pink-500/20',
                },
                {
                  label: 'عدد الفيديوهات',
                  value: formatNumber(stats.videoCount),
                  icon: Video,
                  color: 'text-rose-400',
                  bg: 'bg-rose-500/10',
                  border: 'border-rose-500/20',
                },
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.1, duration: 0.3 }}
                  >
                    <Card className={cn('border', item.border, item.bg)}>
                      <CardContent className="p-4">
                        <div className={cn('p-2 rounded-lg w-fit mb-3', item.bg)}>
                          <Icon className={cn('w-4 h-4', item.color)} />
                        </div>
                        <p className="text-xl font-bold mb-1">{item.value}</p>
                        <p className="text-xs text-muted-foreground">{item.label}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  GitHub Panel                                                               */
/* -------------------------------------------------------------------------- */

function GitHubPanel() {
  const { token } = useStore();
  const [accessToken, setAccessToken] = useState('');
  const [username, setUsername] = useState('');
  const [saving, setSaving] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const headers = useCallback(
    () => ({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }),
    [token]
  );

  const handleSave = async () => {
    if (!accessToken.trim() || !username.trim()) return;
    setSaving(true);
    setSaveSuccess(false);
    setError(null);
    try {
      const res = await fetch('/api/integrations', {
        method: 'PUT',
        headers: headers(),
        body: JSON.stringify({
          platform: 'github',
          config: {
            token: accessToken.trim(),
            username: username.trim(),
          },
          enabled: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'فشل في حفظ الإعدادات');
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'حدث خطأ غير متوقع';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleFetch = async () => {
    setFetching(true);
    setError(null);
    setRepos([]);
    try {
      const res = await fetch('/api/integrations', {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ platform: 'github' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'فشل في جلب المستودعات');
      setRepos(Array.isArray(data.data) ? data.data : []);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'حدث خطأ غير متوقع';
      setError(msg);
    } finally {
      setFetching(false);
    }
  };

  const loadSaved = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/integrations?platform=github', {
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });
      const data = await res.json();
      const configs: SavedConfig[] = data.integrations ?? [];
      if (configs.length > 0) {
        const parsed = JSON.parse(configs[0].config);
        if (parsed.token) setAccessToken(parsed.token);
        if (parsed.username) setUsername(parsed.username);
      }
    } catch {
      /* ignore */
    }
  }, [token]);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  return (
    <div className="space-y-6">
      {/* Config Section */}
      <Card className="border-border/50 bg-gradient-to-br from-violet-500/5 to-purple-500/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Github className="w-5 h-5 text-violet-400" />
            إعدادات جيت‌هاب
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="gh-token">رمز الوصول الشخصي (PAT)</Label>
            <Input
              id="gh-token"
              type="password"
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              dir="ltr"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="gh-username">اسم المستخدم</Label>
            <Input
              id="gh-username"
              placeholder="octocat"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              dir="ltr"
            />
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 rounded-lg p-3"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </motion.div>
          )}

          <div className="flex items-center gap-3">
            <Button
              onClick={handleSave}
              disabled={saving || !accessToken.trim() || !username.trim()}
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : saveSuccess ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {saving ? 'جارٍ الحفظ...' : saveSuccess ? 'تم الحفظ!' : 'حفظ الإعدادات'}
            </Button>
            <Button
              variant="outline"
              onClick={handleFetch}
              disabled={fetching || !accessToken.trim() || !username.trim()}
            >
              {fetching ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              {fetching ? 'جارٍ الجلب...' : 'جلب المستودعات'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Repos Section */}
      <AnimatePresence mode="wait">
        {repos.length > 0 && (
          <motion.div
            key="gh-repos"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="space-y-3"
          >
            <p className="text-sm text-muted-foreground px-1">
              آخر {repos.length} مستودع محدّث
            </p>
            {repos.map((repo, i) => (
              <motion.div
                key={repo.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
              >
                <Card className="border-border/50 bg-card/50 hover:bg-card/80 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <a
                            href={repo.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-sm text-primary hover:underline flex items-center gap-1"
                          >
                            <Github className="w-3.5 h-3.5 shrink-0" />
                            {repo.full_name}
                          </a>
                          {repo.private && (
                            <Badge variant="secondary" className="text-xs">
                              خاص
                            </Badge>
                          )}
                          <ExternalLink className="w-3 h-3 text-muted-foreground" />
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {repo.description || 'بدون وصف'}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2 flex-wrap">
                          {repo.language && (
                            <span className="flex items-center gap-1">
                              <span
                                className={cn(
                                  'w-2.5 h-2.5 rounded-full',
                                  languageColor[repo.language]?.replace('text-', 'bg-') || 'bg-gray-400'
                                )}
                              />
                              <span className={languageColor[repo.language] || ''}>
                                {repo.language}
                              </span>
                            </span>
                          )}
                          {repo.stargazers_count > 0 && (
                            <span className="flex items-center gap-1 text-amber-400">
                              <Star className="w-3 h-3" />
                              {repo.stargazers_count.toLocaleString('ar-EG')}
                            </span>
                          )}
                          {repo.forks_count > 0 && (
                            <span className="flex items-center gap-1">
                              <Code2 className="w-3 h-3" />
                              {repo.forks_count.toLocaleString('ar-EG')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Trello Panel                                                               */
/* -------------------------------------------------------------------------- */

function TrelloPanel() {
  const { token } = useStore();
  const [apiKey, setApiKey] = useState('');
  const [trelloToken, setTrelloToken] = useState('');
  const [boardId, setBoardId] = useState('');
  const [saving, setSaving] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [cards, setCards] = useState<TrelloCard[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const headers = useCallback(
    () => ({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }),
    [token]
  );

  const handleSave = async () => {
    if (!apiKey.trim() || !trelloToken.trim()) return;
    setSaving(true);
    setSaveSuccess(false);
    setError(null);
    try {
      const res = await fetch('/api/integrations', {
        method: 'PUT',
        headers: headers(),
        body: JSON.stringify({
          platform: 'trello',
          config: {
            apiKey: apiKey.trim(),
            token: trelloToken.trim(),
            boardId: boardId.trim(),
          },
          enabled: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'فشل في حفظ الإعدادات');
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'حدث خطأ غير متوقع';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleFetch = async () => {
    setFetching(true);
    setError(null);
    setCards([]);
    try {
      const res = await fetch('/api/integrations', {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ platform: 'trello' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'فشل في جلب البطاقات');
      setCards(Array.isArray(data.data) ? data.data : []);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'حدث خطأ غير متوقع';
      setError(msg);
    } finally {
      setFetching(false);
    }
  };

  const loadSaved = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/integrations?platform=trello', {
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });
      const data = await res.json();
      const configs: SavedConfig[] = data.integrations ?? [];
      if (configs.length > 0) {
        const parsed = JSON.parse(configs[0].config);
        if (parsed.apiKey) setApiKey(parsed.apiKey);
        if (parsed.token) setTrelloToken(parsed.token);
        if (parsed.boardId) setBoardId(parsed.boardId);
      }
    } catch {
      /* ignore */
    }
  }, [token]);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  return (
    <div className="space-y-6">
      {/* Config Section */}
      <Card className="border-border/50 bg-gradient-to-br from-blue-500/5 to-sky-500/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Trello className="w-5 h-5 text-blue-400" />
            إعدادات تريلو
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="trello-api-key">مفتاح API</Label>
            <Input
              id="trello-api-key"
              type="password"
              placeholder="أدخل مفتاح Trello API"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              dir="ltr"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="trello-token">رمز التطبيق (Token)</Label>
            <Input
              id="trello-token"
              type="password"
              placeholder="أدخل رمز Trello Token"
              value={trelloToken}
              onChange={(e) => setTrelloToken(e.target.value)}
              dir="ltr"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="trello-board-id">معرّف اللوحة (Board ID)</Label>
            <Input
              id="trello-board-id"
              placeholder="أدخل معرّف اللوحة (اختياري)"
              value={boardId}
              onChange={(e) => setBoardId(e.target.value)}
              dir="ltr"
            />
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 rounded-lg p-3"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </motion.div>
          )}

          <div className="flex items-center gap-3">
            <Button
              onClick={handleSave}
              disabled={saving || !apiKey.trim() || !trelloToken.trim()}
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : saveSuccess ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {saving ? 'جارٍ الحفظ...' : saveSuccess ? 'تم الحفظ!' : 'حفظ الإعدادات'}
            </Button>
            <Button
              variant="outline"
              onClick={handleFetch}
              disabled={fetching || !apiKey.trim() || !trelloToken.trim()}
            >
              {fetching ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              {fetching ? 'جارٍ الجلب...' : 'جلب البطاقات'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Cards Section */}
      <AnimatePresence mode="wait">
        {cards.length > 0 && (
          <motion.div
            key="trello-cards"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="space-y-3"
          >
            <p className="text-sm text-muted-foreground px-1">
              {cards.length} بطاقة في اللوحة
            </p>
            {cards.map((card, i) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04, duration: 0.3 }}
              >
                <Card className="border-border/50 bg-card/50 hover:bg-card/80 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm">{card.name}</span>
                          {card.labels.length > 0 && (
                            <div className="flex items-center gap-1 flex-wrap">
                              {card.labels.map((label) => (
                                <Badge
                                  key={label.id}
                                  variant="outline"
                                  className={cn(
                                    'text-xs border',
                                    `border-${label.color}-500/30 bg-${label.color}-500/10 text-${label.color}-400`
                                  )}
                                >
                                  {label.name || label.color}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                        {card.desc && (
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {card.desc}
                          </p>
                        )}
                        <div className="flex items-center gap-2">
                          <a
                            href={card.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline flex items-center gap-1"
                          >
                            <ExternalLink className="w-3 h-3" />
                            فتح في تريلو
                          </a>
                          {card.due && (
                            <Badge variant="secondary" className="text-xs">
                              📅{' '}
                              {new Date(card.due).toLocaleDateString('ar-EG')}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Main Integrations Panel                                                    */
/* -------------------------------------------------------------------------- */

export default function IntegrationsPanel() {
  const { token } = useStore();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary/10">
            <Settings className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold">الربط مع الخدمات الخارجية</h2>
            <p className="text-sm text-muted-foreground">
              اربط حساباتك واتبع إحصائياتك من مكان واحد
            </p>
          </div>
        </div>
      </div>

      {!token && (
        <Card className="border-border/50 bg-card/50">
          <CardContent className="p-6 text-center">
            <AlertCircle className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              يرجى تسجيل الدخول أولاً للوصول إلى إعدادات الربط
            </p>
          </CardContent>
        </Card>
      )}

      {token && (
        <Tabs defaultValue="youtube" className="space-y-6" dir="rtl">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="youtube" className="flex items-center gap-1.5">
              <Youtube className="w-4 h-4" />
              يوتيوب
            </TabsTrigger>
            <TabsTrigger value="github" className="flex items-center gap-1.5">
              <Github className="w-4 h-4" />
              جيت‌هاب
            </TabsTrigger>
            <TabsTrigger value="trello" className="flex items-center gap-1.5">
              <Trello className="w-4 h-4" />
              تريلو
            </TabsTrigger>
          </TabsList>

          <TabsContent value="youtube">
            <YouTubePanel />
          </TabsContent>
          <TabsContent value="github">
            <GitHubPanel />
          </TabsContent>
          <TabsContent value="trello">
            <TrelloPanel />
          </TabsContent>
        </Tabs>
      )}
    </motion.div>
  );
}
