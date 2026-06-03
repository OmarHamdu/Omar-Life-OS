'use client';

import { useStore, type AmbientSound } from '@/store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef, useEffect, useSyncExternalStore } from 'react';
import {
  Play, Pause, Volume2, VolumeX, CloudRain, Headphones,
  Music, TreePine, Coffee, Waves, Flame, X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';

const mountedStore = {
  subscribe: (cb: () => void) => { cb(); return () => {}; },
  getSnapshot: () => true,
  getServerSnapshot: () => false,
};

interface SoundOption {
  id: AmbientSound;
  name: string;
  description: string;
  icon: React.ElementType;
  color: string;
  bg: string;
  // Using royalty-free audio URLs
  url: string;
}

const soundOptions: SoundOption[] = [
  {
    id: 'lofi',
    name: 'Lo-Fi',
    description: 'موسيقى هادئة للتركيز',
    icon: Music,
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
    url: 'https://assets.mixkit.co/sfx/preview/mixkit-happy-lo-fi-chill-beat-538.mp3',
  },
  {
    id: 'rain',
    name: 'مطر',
    description: 'صوت المطر الهادئ',
    icon: CloudRain,
    color: 'text-sky-400',
    bg: 'bg-sky-500/10',
    url: 'https://assets.mixkit.co/sfx/preview/mixkit-rain-and-thunder-2185.mp3',
  },
  {
    id: 'whitenoise',
    name: 'ضوضاء بيضاء',
    description: 'صوت ثابت يحجب المشتتات',
    icon: Waves,
    color: 'text-gray-400',
    bg: 'bg-gray-500/10',
    url: 'https://assets.mixkit.co/sfx/preview/mixkit-white-noise-2355.mp3',
  },
  {
    id: 'forest',
    name: 'طبيعة',
    description: 'أصوات الغابة والطيور',
    icon: TreePine,
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    url: 'https://assets.mixkit.co/sfx/preview/mixkit-forest-birds-chirping-1212.mp3',
  },
  {
    id: 'cafe',
    name: 'مقهى',
    description: 'أجواء المقهى والهمسات',
    icon: Coffee,
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    url: 'https://assets.mixkit.co/sfx/preview/mixkit-coffee-shop-ambience-2395.mp3',
  },
  {
    id: 'waves',
    name: 'أمواج',
    description: 'صوت أمواج البحر',
    icon: Waves,
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
    url: 'https://assets.mixkit.co/sfx/preview/mixkit-sea-waves-loop-1194.mp3',
  },
  {
    id: 'fire',
    name: 'نار',
    description: 'صوت الحطب المشتعلة',
    icon: Flame,
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
    url: 'https://assets.mixkit.co/sfx/preview/mixkit-fireplace-crackling-2176.mp3',
  },
];

export default function AmbientPlayer() {
  const { ambientState, setAmbientState, activeSection } = useStore();
  const mounted = useSyncExternalStore(mountedStore.subscribe, mountedStore.getSnapshot, mountedStore.getServerSnapshot);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isMinimized, setIsMinimized] = useState(false);

  const { currentSound, isPlaying, volume } = ambientState;
  const currentOption = soundOptions.find((s) => s.id === currentSound);

  // Audio management
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
    }

    const audio = audioRef.current;

    if (currentSound && isPlaying) {
      const option = soundOptions.find((s) => s.id === currentSound);
      if (option && audio.src !== option.url) {
        audio.src = option.url;
      }
      audio.volume = volume / 100;
      audio.play().catch(() => {
        // Autoplay blocked
      });
    } else {
      audio.pause();
    }

    return () => {
      audio.pause();
    };
  }, [currentSound, isPlaying]);

  // Update volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  const playSound = (id: AmbientSound) => {
    if (currentSound === id && isPlaying) {
      setAmbientState({ isPlaying: false });
    } else {
      setAmbientState({ currentSound: id, isPlaying: true });
    }
  };

  const togglePlay = () => {
    setAmbientState({ isPlaying: !isPlaying });
  };

  const stopSound = () => {
    setAmbientState({ currentSound: null, isPlaying: false });
  };

  if (!mounted) return null;

  // If minimized and playing, show a floating mini player at bottom
  if (isMinimized && currentSound && isPlaying && activeSection !== 'ambient') {
    const Icon = currentOption?.icon || Music;
    return (
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50"
      >
        <div className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-card/90 backdrop-blur-xl border shadow-lg ${currentOption?.bg}`}>
          <div className={`p-1.5 rounded-lg ${currentOption?.bg}`}>
            <Icon className={`w-4 h-4 ${currentOption?.color}`} />
          </div>
          <span className="text-sm font-medium">{currentOption?.name}</span>
          <div className="flex items-center gap-2 mr-2">
            <Button variant="ghost" size="icon" className="w-7 h-7" onClick={togglePlay}>
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </Button>
            <Button variant="ghost" size="icon" className="w-7 h-7" onClick={stopSound}>
              <X className="w-3.5 h-3.5 text-muted-foreground" />
            </Button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="border-violet-500/20 bg-gradient-to-bl from-violet-500/10 via-card to-card">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-violet-500/20">
                  <Headphones className="w-6 h-6 text-violet-400" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">وضع التركيز العميق</h2>
                  <p className="text-xs text-muted-foreground">شغل أصوات مريحة أثناء كتابة الأكواد أو المذاكرة</p>
                </div>
              </div>
              {currentSound && (
                <Badge variant="outline" className={`${currentOption?.color} ${currentOption?.bg} border-0`}>
                  {currentOption?.name} — {isPlaying ? '▶ تشغيل' : '⏸ إيقاف'}
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Sound Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {soundOptions.map((sound, i) => {
          const Icon = sound.icon;
          const isActive = currentSound === sound.id;
          return (
            <motion.div
              key={sound.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card
                className={`cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5 ${
                  isActive ? `${sound.bg} border-violet-500/40 shadow-lg` : 'border-border/50'
                }`}
                onClick={() => playSound(sound.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-xl ${sound.bg} ${isActive ? 'ring-2 ring-violet-500/30' : ''}`}>
                      <Icon className={`w-5 h-5 ${sound.color}`} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{sound.name}</p>
                      <p className="text-[11px] text-muted-foreground">{sound.description}</p>
                    </div>
                    {isActive && isPlaying && (
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className="w-3 h-3 rounded-full bg-violet-400"
                      />
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Controls */}
      {currentSound && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                {/* Play/Pause */}
                <Button
                  onClick={togglePlay}
                  className={`rounded-full w-12 h-12 ${currentOption?.bg}`}
                  variant="outline"
                >
                  {isPlaying ? (
                    <Pause className={`w-5 h-5 ${currentOption?.color}`} />
                  ) : (
                    <Play className={`w-5 h-5 ${currentOption?.color}`} />
                  )}
                </Button>

                {/* Volume */}
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">مستوى الصوت</span>
                    <span className="text-xs font-mono">{volume}%</span>
                  </div>
                  <Slider
                    value={[volume]}
                    min={0}
                    max={100}
                    step={5}
                    onValueChange={(v) => setAmbientState({ volume: v[0] })}
                    className="w-full"
                  />
                </div>

                {/* Volume icon */}
                <Button variant="ghost" size="icon" onClick={() => setAmbientState({ volume: volume > 0 ? 0 : 70 })}>
                  {volume === 0 ? (
                    <VolumeX className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-muted-foreground" />
                  )}
                </Button>

                {/* Stop */}
                <Button variant="outline" size="sm" onClick={stopSound} className="gap-1.5 text-xs">
                  <X className="w-3.5 h-3.5" /> إيقاف
                </Button>

                {/* Minimize */}
                <Button variant="outline" size="sm" onClick={() => setIsMinimized(true)} className="gap-1.5 text-xs">
                  تصغير
                </Button>
              </div>

              {/* Now playing bar animation */}
              {isPlaying && (
                <div className="mt-3 flex items-center gap-0.5 h-6">
                  {Array.from({ length: 40 }).map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{
                        height: [4, Math.random() * 20 + 4, 4],
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 0.8 + Math.random() * 0.5,
                        delay: i * 0.05,
                      }}
                      className={`flex-1 rounded-full ${currentOption?.bg}`}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
