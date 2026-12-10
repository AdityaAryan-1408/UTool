import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Timer, 
  Zap, 
  FileText, 
  Copy, 
  Check, 
  Music, 
  Volume2, 
  VolumeX,
  Wifi, 
  Globe, 
  Droplets, 
  Plus, 
  Minus, 
  ArrowUpRight,
  X,
  Sparkles,
  Activity,
  Clock,
  Calendar,
  Edit3,
  UserCheck,
  Sun,
  Cloud,
  CloudSun,
  CloudRain,
  CloudSnow,
  CloudDrizzle,
  Wind,
  MapPin,
  LoaderCircle,
  CheckCircle2,
  Circle,
  Trash2,
  Coffee,
  MicOff,
  Mic,
  Moon,
  Battery,
  BatteryCharging,
  CheckSquare
} from 'lucide-react';
import AudioVisualizer from '../notch/AudioVisualizer';

const DEFAULT_TIMELINE_TASKS = [
  { id: 'task-1', title: 'Plan Weekly Routine', startHour: 8.5, durationHours: 2.25, category: 'planning', priority: 'Low Priority', color: '#6E8EAF' },
  { id: 'task-2', title: 'Review Project Materials', startHour: 11.5, durationHours: 2.25, category: 'review', priority: 'Important', color: '#45C99A' },
  { id: 'task-3', title: 'Call With Client', startHour: 15.75, durationHours: 2.75, category: 'meeting', priority: 'High Priority', color: '#D46EAC' },
];

// ================= 1. POMODORO TIMER WIDGET =================
export function PomodoroWidget({ onRemove, onToast }) {
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState('work'); // 'work' | 'short' | 'long'
  const [sessionsCompleted, setSessionsCompleted] = useState(2);

  useEffect(() => {
    let timer = null;
    if (isRunning && secondsLeft > 0) {
      timer = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isRunning) {
      setIsRunning(false);
      onToast?.('🎉 Pomodoro Session Completed! Take a well-deserved break.');
      setSessionsCompleted((prev) => prev + 1);
    }
    return () => clearInterval(timer);
  }, [isRunning, secondsLeft, onToast]);

  const switchMode = (newMode, durationMinutes) => {
    setMode(newMode);
    setIsRunning(false);
    setSecondsLeft(durationMinutes * 60);
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div 
      whileHover={{ y: -2 }}
      className="rounded-2xl bg-[#121418] hover:bg-[#15171C] border border-white/5 hover:border-amber-400/40 p-3.5 relative overflow-hidden flex flex-col justify-between min-h-[145px] h-full shadow-lg group transition-colors"
    >
      <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-amber-400/10 blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-amber-400/15 text-amber-400 flex items-center justify-center">
            <Timer className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-semibold text-white">Pomodoro Focus</span>
        </div>

        <div className="flex items-center gap-1">
          <span className="text-[10px] font-mono text-slate-400 mr-1">
            {sessionsCompleted}/4 Done
          </span>
          {onRemove && (
            <button 
              onClick={onRemove}
              className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-opacity"
              title="Remove Widget"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Main Counter & Controls */}
      <div className="relative z-10 my-1 flex items-baseline justify-between">
        <div className="text-2xl font-light font-mono text-white tracking-tight">
          {formatTime(secondsLeft)}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className="w-6 h-6 rounded-lg bg-amber-400 text-black flex items-center justify-center shadow-md hover:bg-amber-300 transition-colors"
            title={isRunning ? "Pause" : "Start"}
          >
            {isRunning ? <Pause className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current ml-0.5" />}
          </button>
          <button
            onClick={() => { setIsRunning(false); setSecondsLeft(mode === 'work' ? 25 * 60 : 5 * 60); }}
            className="w-6 h-6 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 flex items-center justify-center transition-colors"
            title="Reset"
          >
            <RotateCcw className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>

      {/* Mode Switchers */}
      <div className="flex items-center gap-1 relative z-10 pt-1 border-t border-white/5 text-[9px]">
        <button
          onClick={() => switchMode('work', 25)}
          className={`px-1.5 py-0.5 rounded transition-colors ${
            mode === 'work' ? 'bg-amber-400/20 text-amber-300 font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          25m
        </button>
        <button
          onClick={() => switchMode('short', 5)}
          className={`px-1.5 py-0.5 rounded transition-colors ${
            mode === 'short' ? 'bg-amber-400/20 text-amber-300 font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          5m
        </button>
        <button
          onClick={() => switchMode('long', 15)}
          className={`px-1.5 py-0.5 rounded transition-colors ${
            mode === 'long' ? 'bg-amber-400/20 text-amber-300 font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          15m
        </button>
      </div>
    </motion.div>
  );
}

// ================= 2. WATT WATCHER & HARDWARE THERMALS =================
export function WattWatcherWidget({ onRemove, onToast }) {
  const [tamed, setTamed] = useState(false);

  const handleTame = () => {
    setTamed(true);
    onToast?.('⚡ Watt Watcher: Throttled background CPU loops & lowered c-states to 10.8W');
    setTimeout(() => setTamed(false), 5000);
  };

  return (
    <motion.div 
      whileHover={{ y: -2 }}
      className="rounded-2xl bg-[#121418] hover:bg-[#15171C] border border-white/5 hover:border-emerald-400/40 p-3.5 relative overflow-hidden flex flex-col justify-between min-h-[145px] h-full shadow-lg group transition-colors"
    >
      <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-emerald-400/10 blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-emerald-400/15 text-emerald-400 flex items-center justify-center">
            <Zap className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-semibold text-white">Watt Watcher</span>
        </div>

        <div className="flex items-center gap-1">
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">
            {tamed ? 'Eco' : '14.2W'}
          </span>
          {onRemove && (
            <button 
              onClick={onRemove}
              className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-opacity"
              title="Remove Widget"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <div className="relative z-10 my-1">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-light font-mono text-white tracking-tight">
            {tamed ? '10.8W' : '14.2W'}
          </span>
          <span className="text-xs text-emerald-400 font-mono">42°C pkg</span>
        </div>
        <p className="text-[10px] text-slate-400 mt-0.5">
          Battery: <strong className="text-white">88%</strong> · 4h 18m
        </p>
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-white/5 relative z-10 text-[10px]">
        <span className="text-slate-400">0 rogue tasks</span>
        <button
          onClick={handleTame}
          className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2 font-medium transition-colors"
        >
          {tamed ? 'Tamed ✓' : 'Tame'}
        </button>
      </div>
    </motion.div>
  );
}

// ================= 3. QUICK SCRATCHPAD WIDGET =================
export function ScratchpadWidget({ onRemove, onToast }) {
  const [noteText, setNoteText] = useState(() => {
    try {
      return localStorage.getItem('ollumi_v2_scratchpad') || 'Refactor Tailwind tokens\nReview PR #42 with Aditya';
    } catch (e) {
      return 'Type quick memos here...';
    }
  });
  const [copied, setCopied] = useState(false);

  const handleChange = (e) => {
    const val = e.target.value;
    setNoteText(val);
    try {
      localStorage.setItem('ollumi_v2_scratchpad', val);
    } catch (e) {}
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(noteText);
    setCopied(true);
    onToast?.('Scratchpad copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div 
      whileHover={{ y: -2 }}
      className="rounded-2xl bg-[#121418] hover:bg-[#15171C] border border-white/5 hover:border-ollumi-gold/40 p-3.5 relative overflow-hidden flex flex-col justify-between min-h-[145px] h-full shadow-lg group transition-colors"
    >
      <div className="flex items-center justify-between pb-1 border-b border-white/5 relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-ollumi-gold/15 text-ollumi-gold flex items-center justify-center">
            <FileText className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-semibold text-white">Scratchpad</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleCopy}
            className="p-1 rounded-md bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
            title="Copy Note"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          </button>
          {onRemove && (
            <button 
              onClick={onRemove}
              className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-opacity"
              title="Remove Widget"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <textarea 
        value={noteText}
        onChange={handleChange}
        placeholder="Type quick thoughts..."
        className="w-full flex-1 min-h-[48px] bg-transparent resize-none text-[11px] text-slate-200 placeholder-slate-500 font-mono focus:outline-none py-1 accent-scrollbar"
      />

      <div className="flex items-center justify-between text-[9px] text-slate-500 pt-1 border-t border-white/5">
        <span>Auto-saved</span>
        <span>{noteText.length} chars</span>
      </div>
    </motion.div>
  );
}

// ================= 4. NOW PLAYING MINI-PLAYER WIDGET =================
export function MediaPlayerWidget({ onRemove, onToast }) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [volume, setVolume] = useState(75);

  return (
    <motion.div 
      whileHover={{ y: -2 }}
      className="rounded-2xl bg-[#121418] hover:bg-[#15171C] border border-white/5 hover:border-purple-400/40 p-3.5 relative overflow-hidden flex flex-col justify-between min-h-[145px] h-full shadow-lg group transition-colors"
    >
      <div className="absolute top-0 right-0 w-28 h-28 rounded-full bg-purple-500/10 blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-purple-500/15 text-purple-400 flex items-center justify-center">
            <Music className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="text-xs font-semibold text-white block">Now Playing</span>
            <span className="text-[10px] text-slate-400 block truncate max-w-[120px]">Lofi Chillhop</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <AudioVisualizer isPlaying={isPlaying} className="h-3" />
          {onRemove && (
            <button 
              onClick={onRemove}
              className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-opacity ml-1"
              title="Remove Widget"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Scrubber simulation */}
      <div className="relative z-10 my-1 space-y-1">
        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full bg-purple-400 rounded-full w-2/3" />
        </div>
        <div className="flex items-center justify-between text-[9px] font-mono text-slate-400">
          <span>01:42</span>
          <span>02:35</span>
        </div>
      </div>

      {/* Controls & Volume */}
      <div className="flex items-center justify-between pt-1 border-t border-white/5 relative z-10">
        <button
          onClick={() => {
            setIsPlaying(!isPlaying);
            onToast?.(isPlaying ? 'Audio Paused' : 'Playing Lofi Beats');
          }}
          className="flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
        >
          {isPlaying ? <Pause className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current ml-0.5" />}
          <span>{isPlaying ? 'Pause' : 'Play'}</span>
        </button>

        <div className="flex items-center gap-1.5 text-slate-400">
          <Volume2 className="w-3 h-3" />
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-12 h-1 accent-purple-400 cursor-pointer"
          />
        </div>
      </div>
    </motion.div>
  );
}

// ================= 5. NETWORK VELOCITY & RADAR WIDGET =================
export function NetworkRadarWidget({ onRemove }) {
  return (
    <motion.div 
      whileHover={{ y: -2 }}
      className="rounded-2xl bg-[#121418] hover:bg-[#15171C] border border-white/5 hover:border-sky-400/40 p-3.5 relative overflow-hidden flex flex-col justify-between min-h-[145px] h-full shadow-lg group transition-colors"
    >
      <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-sky-400/10 blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-sky-400/15 text-sky-400 flex items-center justify-center">
            <Wifi className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-semibold text-white">Network</span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/20">
            12ms
          </span>
          {onRemove && (
            <button 
              onClick={onRemove}
              className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-opacity"
              title="Remove Widget"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 relative z-10 my-1">
        <div className="p-1.5 rounded-lg bg-white/[0.02] border border-white/5">
          <span className="text-[8px] text-slate-400 uppercase tracking-wider block">Down</span>
          <span className="text-base font-bold font-mono text-emerald-400">48.2 <span className="text-[9px] text-slate-400 font-normal">MB/s</span></span>
        </div>
        <div className="p-1.5 rounded-lg bg-white/[0.02] border border-white/5">
          <span className="text-[8px] text-slate-400 uppercase tracking-wider block">Up</span>
          <span className="text-base font-bold font-mono text-purple-400">14.5 <span className="text-[9px] text-slate-400 font-normal">MB/s</span></span>
        </div>
      </div>

      <div className="flex items-center justify-between text-[9px] text-slate-400 pt-1 border-t border-white/5">
        <span>Wi-Fi 6E</span>
        <span className="text-emerald-400 font-semibold">100%</span>
      </div>
    </motion.div>
  );
}

// ================= 6. DUAL WORLD CLOCK WIDGET =================
export function WorldClockWidget({ onRemove }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatZoneTime = (offsetHours) => {
    const utc = time.getTime() + (time.getTimezoneOffset() * 60000);
    const nd = new Date(utc + (3600000 * offsetHours));
    return nd.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  return (
    <motion.div 
      whileHover={{ y: -2 }}
      className="rounded-2xl bg-[#121418] hover:bg-[#15171C] border border-white/5 hover:border-blue-400/40 p-3.5 relative overflow-hidden flex flex-col justify-between min-h-[145px] h-full shadow-lg group transition-colors"
    >
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-blue-400/15 text-blue-400 flex items-center justify-center">
            <Globe className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-semibold text-white">World Clock</span>
        </div>

        {onRemove && (
          <button 
            onClick={onRemove}
            className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-opacity"
            title="Remove Widget"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      <div className="space-y-1 relative z-10 my-0.5 font-mono">
        <div className="flex items-center justify-between text-[11px] p-1 rounded bg-white/[0.03]">
          <span className="text-slate-300">SF</span>
          <span className="text-ollumi-gold font-bold">{formatZoneTime(-7)}</span>
        </div>
        <div className="flex items-center justify-between text-[11px] p-1 rounded bg-white/[0.03]">
          <span className="text-slate-300">London</span>
          <span className="text-sky-300 font-bold">{formatZoneTime(0)}</span>
        </div>
        <div className="flex items-center justify-between text-[11px] p-1 rounded bg-white/[0.03]">
          <span className="text-slate-300">Tokyo</span>
          <span className="text-purple-300 font-bold">{formatZoneTime(9)}</span>
        </div>
      </div>

      <div className="text-[9px] text-slate-500 pt-1 border-t border-white/5">
        Live UTC offset sync
      </div>
    </motion.div>
  );
}

// ================= 7. HYDRATION & WELLNESS WIDGET =================
export function WaterTrackerWidget({ onRemove, onToast }) {
  const [glasses, setGlasses] = useState(5);
  const target = 8;

  const addGlass = () => {
    if (glasses < target) {
      const next = glasses + 1;
      setGlasses(next);
      onToast?.(next === target ? '💧 Goal Achieved! 8 of 8 glasses logged.' : `💧 Logged glass #${next}!`);
    }
  };

  const removeGlass = () => {
    if (glasses > 0) setGlasses(glasses - 1);
  };

  return (
    <motion.div 
      whileHover={{ y: -2 }}
      className="rounded-2xl bg-[#121418] hover:bg-[#15171C] border border-white/5 hover:border-cyan-400/40 p-3.5 relative overflow-hidden flex flex-col justify-between min-h-[145px] h-full shadow-lg group transition-colors"
    >
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-cyan-400/15 text-cyan-400 flex items-center justify-center">
            <Droplets className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-semibold text-white">Hydration</span>
        </div>

        {onRemove && (
          <button 
            onClick={onRemove}
            className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-opacity"
            title="Remove Widget"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      <div className="relative z-10 my-1 flex items-baseline justify-between">
        <div>
          <span className="text-2xl font-light font-mono text-cyan-300 tracking-tight">
            {glasses} <span className="text-xs font-normal text-slate-400">/ {target}</span>
          </span>
          <p className="text-[10px] text-slate-400 mt-0.5">
            {Math.round((glasses / target) * 100)}% intake
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={removeGlass}
            disabled={glasses === 0}
            className="w-6 h-6 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 flex items-center justify-center disabled:opacity-40 transition-colors"
          >
            <Minus className="w-2.5 h-2.5" />
          </button>
          <button
            onClick={addGlass}
            disabled={glasses >= target}
            className="w-6 h-6 rounded-lg bg-cyan-400 text-black flex items-center justify-center font-bold shadow-md hover:bg-cyan-300 disabled:opacity-40 transition-colors"
          >
            <Plus className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>

      <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden relative z-10">
        <div 
          className="bg-cyan-400 h-full rounded-full transition-all duration-300"
          style={{ width: `${(glasses / target) * 100}%` }}
        />
      </div>
    </motion.div>
  );
}

// ================= 8. DEEP WORK TIME WIDGET =================
export function DeepWorkWidget({ onRemove, onClick }) {
  const [isRunning, setIsRunning] = useState(true);

  return (
    <motion.div 
      whileHover={{ y: -2 }}
      onClick={onClick}
      className="rounded-2xl bg-[#121418] hover:bg-[#15171C] border border-white/5 hover:border-ollumi-gold/50 p-3.5 relative overflow-hidden flex flex-col justify-between min-h-[145px] h-full group shadow-lg cursor-pointer transition-colors"
      title="Click to view deep work details"
    >
      <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-ollumi-gold/25 blur-2xl pointer-events-none group-hover:bg-ollumi-gold/35 transition-all" />
      
      <div className="flex items-center justify-between relative z-10">
        <span className="text-xs font-medium text-slate-300 group-hover:text-white flex items-center gap-1">
          Deep Work
          <ArrowUpRight className="w-2.5 h-2.5 text-slate-500 group-hover:text-ollumi-gold transition-colors" />
        </span>
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button 
            onClick={() => setIsRunning(!isRunning)}
            className="w-6 h-6 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-ollumi-gold transition-colors"
            title={isRunning ? 'Pause' : 'Resume'}
          >
            {isRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
          </button>
          {onRemove && (
            <button 
              onClick={onRemove}
              className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-opacity"
              title="Remove Widget"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <div className="relative z-10 mt-1">
        <div className="text-2xl font-light text-white tracking-tight">1h 25m</div>
        <p className="text-[10px] text-ollumi-muted mt-0.5 flex items-center gap-1">
          <span className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
          {isRunning ? 'Focus active' : 'Paused'}
        </p>
      </div>
    </motion.div>
  );
}

// ================= 9. ATTENTION QUALITY WIDGET =================
export function AttentionWidget({ onRemove, onClick }) {
  return (
    <motion.div 
      whileHover={{ y: -2 }}
      onClick={onClick}
      className="rounded-2xl bg-[#141519] hover:bg-[#18191F] border border-white/5 hover:border-amber-500/50 p-3.5 relative overflow-hidden flex flex-col justify-between min-h-[145px] h-full shadow-lg cursor-pointer group transition-colors"
      title="Click to inspect app focus distribution"
    >
      <div className="absolute inset-0 bg-gradient-to-tr from-amber-950/20 via-orange-950/10 to-transparent pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-32 h-32 bg-amber-600/15 group-hover:bg-amber-600/25 rounded-full blur-3xl pointer-events-none transition-all" />

      <div className="flex items-center justify-between relative z-10">
        <span className="text-xs font-medium text-slate-300 group-hover:text-white flex items-center gap-1">
          Attention
          <ArrowUpRight className="w-2.5 h-2.5 text-slate-500 group-hover:text-amber-400 transition-colors" />
        </span>
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">
            Optimal
          </span>
          {onRemove && (
            <button 
              onClick={onRemove}
              className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-opacity"
              title="Remove Widget"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-baseline justify-between relative z-10 mt-1">
        <div>
          <div className="text-2xl font-light text-white tracking-tight">88%</div>
          <p className="text-[10px] text-ollumi-muted mt-0.5">Optimal flow</p>
        </div>
        <span className="text-[9px] font-mono text-ollumi-muted">60 min</span>
      </div>
    </motion.div>
  );
}

// ================= 10. FOCUS STABILITY WAVEFORM WIDGET =================
export function StabilityWidget({ onRemove, onClick }) {
  const FOCUS_BARS = [35, 42, 60, 78, 85, 94, 70, 64, 58, 62, 75, 82, 68, 55];

  return (
    <motion.div 
      whileHover={{ y: -2 }}
      onClick={onClick}
      className="rounded-2xl bg-[#131519] hover:bg-[#171920] border border-white/5 hover:border-blue-500/50 p-3.5 relative overflow-hidden flex flex-col justify-between min-h-[145px] h-full shadow-lg cursor-pointer group transition-colors"
      title="Click to view full hourly stability chart"
    >
      <div className="absolute -top-10 left-10 w-36 h-36 bg-blue-500/10 group-hover:bg-blue-500/20 rounded-full blur-3xl pointer-events-none transition-all" />

      <div className="flex items-center justify-between relative z-10">
        <span className="text-xs font-medium text-slate-300 group-hover:text-white flex items-center gap-1">
          Stability
          <ArrowUpRight className="w-2.5 h-2.5 text-slate-500 group-hover:text-blue-400 transition-colors" />
        </span>
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-white/5 text-slate-200 border border-white/10">
            Score: <strong className="text-ollumi-gold">64</strong>
          </span>
          {onRemove && (
            <button 
              onClick={onRemove}
              className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-opacity"
              title="Remove Widget"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <div className="relative z-10 mt-1 flex-1 flex flex-col justify-end">
        <div className="flex items-end gap-1 flex-1 min-h-[32px] w-full pt-1">
          {FOCUS_BARS.map((height, i) => (
            <div 
              key={i} 
              className="flex-1 flex flex-col justify-end h-full group/bar relative"
            >
              <div 
                style={{ height: `${height}%` }}
                className={`w-full rounded-t-sm transition-all duration-300 ${
                  i === 5 
                    ? 'bg-ollumi-gold shadow-glow-gold' 
                    : i % 2 === 0 
                      ? 'bg-[#6E8EAF]/70' 
                      : 'bg-[#D6A63C]/50'
                }`}
              />
              <div className="absolute -top-5 left-1/2 -translate-x-1/2 opacity-0 group-hover/bar:opacity-100 bg-black/90 text-[8px] font-mono px-1 rounded transition-opacity pointer-events-none">
                {height}%
              </div>
            </div>
          ))}
        </div>
        <div className="w-full border-b border-dashed border-white/10 mt-1 flex justify-between text-[8px] text-ollumi-muted pt-0.5">
          <span>8 AM</span>
          <span className="text-ollumi-gold font-medium">Peak: 11 am</span>
          <span>8 PM</span>
        </div>
      </div>
    </motion.div>
  );
}

// ================= 11. DAILY TIMELINE SCHEDULE WIDGET =================
export function DailyTimelineWidget({ onRemove, onSelectTask, onAddEvent, rows = 2, tasks = [] }) {
  const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
  const formatHour = (h) => {
    if (h === 12) return '12 PM';
    return h > 12 ? `${h - 12} PM` : `${h} AM`;
  };

  const lane1Class = rows === 1 ? 'top-1' : rows === 2 ? 'top-2' : 'top-4';
  const lane2Class = rows === 1 ? 'top-9' : rows === 2 ? 'top-14' : 'top-22';
  const lane3Class = rows === 1 ? 'top-17' : rows === 2 ? 'top-26' : 'top-40';
  const laneHeight = rows === 1 ? 'h-7.5' : 'h-8';

  // Scheduled tasks that have specific times
  const scheduledTasks = (tasks && tasks.length > 0 ? tasks : DEFAULT_TIMELINE_TASKS).filter(
    (t) => t.startHour !== undefined || (t.startTime && t.endTime)
  );

  return (
    <motion.div 
      whileHover={{ y: -2 }}
      className="rounded-2xl bg-[#121316] hover:bg-[#14161a] border border-white/5 hover:border-ollumi-gold/30 p-3.5 relative overflow-hidden flex flex-col justify-between h-full shadow-lg group transition-colors select-none"
    >
      {/* Timeline Header */}
      <div className="flex items-center justify-between pb-1.5 border-b border-white/5 relative z-10 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-ollumi-gold/15 text-ollumi-gold flex items-center justify-center">
            <Calendar className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-white">Daily Timeline</span>
              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/20 hidden sm:inline">
                Live 13:29
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onAddEvent && (
            <button 
              onClick={(e) => { e.stopPropagation(); onAddEvent(); }}
              className="text-[10px] text-ollumi-gold hover:text-amber-300 underline underline-offset-4 font-medium transition-colors cursor-pointer"
            >
              Add Event
            </button>
          )}
          {onRemove && (
            <button 
              onClick={(e) => { e.stopPropagation(); onRemove(); }}
              className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-opacity"
              title="Remove Widget"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Timeline Grid & Swimlanes */}
      <div className="relative pt-1 flex-1 flex flex-col justify-between min-h-0 overflow-hidden">
        {/* Time scale labels with tick marks */}
        <div className="grid grid-cols-12 gap-0 text-[9px] font-mono text-slate-500 pb-1 border-b border-white/5 shrink-0">
          {HOURS.filter((_, idx) => idx % 2 === 0).map((hour) => (
            <span key={hour} className="text-left font-semibold">{formatHour(hour)}</span>
          ))}
        </div>

        {/* Dynamic Task Track Area */}
        <div className="relative flex-1 w-full mt-1.5 min-h-[75px]">
          {/* Vertical grid lines */}
          <div className="absolute inset-0 grid grid-cols-12 pointer-events-none">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="border-r border-white/[0.04] h-full" />
            ))}
          </div>

          {/* Current Time Indicator Line at 13:29 (1:29 PM) */}
          <div 
            style={{ left: `${((13.48 - 8) / 12) * 100}%` }}
            className="absolute top-0 bottom-0 w-[2px] bg-gradient-to-b from-ollumi-gold via-amber-400 to-transparent z-20 pointer-events-none"
          >
            <div className="absolute -top-1 -translate-x-1/2 px-1.5 py-0.2 rounded-full bg-ollumi-gold text-black text-[8px] font-mono font-bold shadow-glow-gold">
              13:29
            </div>
          </div>

          {/* Dynamic Scheduled Task Bars */}
          {scheduledTasks.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center text-center text-slate-500 text-[11px]">
              <span>No scheduled events for today. Click "Add Event" to place one on the timeline.</span>
            </div>
          ) : (
            scheduledTasks.map((task, index) => {
              const lane = index % 3;
              const topClass = lane === 0 ? lane1Class : lane === 1 ? lane2Class : lane3Class;
              const startH = task.startHour !== undefined ? task.startHour : 9;
              const durH = task.durationHours !== undefined ? task.durationHours : 2;
              const leftPercent = Math.max(0, Math.min(92, ((startH - 8) / 12) * 100));
              const widthPercent = Math.max(8, Math.min(100 - leftPercent, (durH / 12) * 100));
              const taskColor = task.color || (task.priority === 'Important' ? '#45C99A' : task.priority === 'High Priority' ? '#D46EAC' : '#6E8EAF');

              return (
                <motion.div 
                  key={task.id || index}
                  whileHover={{ scale: 1.02, y: -1 }}
                  onClick={() => onSelectTask?.({
                    type: 'task',
                    title: task.title,
                    subtitle: task.startTime && task.endTime ? `${task.startTime} – ${task.endTime}` : `${startH}:00 – ${startH + durH}:00`,
                    data: task
                  })}
                  style={{
                    left: `${leftPercent}%`,
                    width: `${widthPercent}%`
                  }}
                  className={`absolute ${topClass} ${laneHeight} rounded-full bg-gradient-to-r from-[#1E232B] to-[#151920] border border-white/10 shadow-md px-2.5 flex items-center justify-between cursor-pointer group/task hover:border-ollumi-gold/80 transition-colors z-10`}
                  title="Click to view task details"
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <Edit3 className="w-2.5 h-2.5 shrink-0" style={{ color: taskColor }} />
                    <span className="text-[11px] font-medium text-white truncate">{task.title}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 ml-1">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: taskColor }} />
                    <span 
                      className="text-[8px] font-medium px-1 py-0.2 rounded-full hidden sm:inline"
                      style={{ color: taskColor, backgroundColor: `${taskColor}20` }}
                    >
                      {task.priority || 'Event'}
                    </span>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ================= 12. LIVE WEATHER WIDGET (Open-Meteo) =================
export function WeatherWidget({ onRemove, onToast }) {
  const [location, setLocation] = useState(() => {
    try {
      const saved = localStorage.getItem('ollumi_v2_weather_loc');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return { name: 'London, UK', latitude: 51.5074, longitude: -0.1278 };
  });

  const [weather, setWeather] = useState({
    temperature_2m: 19,
    weather_code: 2,
    wind_speed_10m: 12
  });
  const [loading, setLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchBusy, setSearchBusy] = useState(false);
  const [searchError, setSearchError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const fetchLive = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          latitude: `${location.latitude}`,
          longitude: `${location.longitude}`,
          current: 'temperature_2m,apparent_temperature,weather_code,wind_speed_10m',
          timezone: 'auto'
        });
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
        if (res.ok) {
          const data = await res.json();
          if (!cancelled && data.current) {
            setWeather(data.current);
          }
        }
      } catch (e) {
        // Fallback silently if offline
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchLive();
    return () => { cancelled = true; };
  }, [location]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchBusy(true);
    setSearchError('');
    try {
      const params = new URLSearchParams({ name: searchQuery.trim(), count: '1', language: 'en', format: 'json' });
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`);
      if (!res.ok) throw new Error('Location lookup failed');
      const data = await res.json();
      const place = data.results?.[0];
      if (!place) throw new Error('No matching city found');
      const next = {
        name: [place.name, place.admin1, place.country].filter(Boolean).join(', '),
        latitude: place.latitude,
        longitude: place.longitude
      };
      setLocation(next);
      try {
        localStorage.setItem('ollumi_v2_weather_loc', JSON.stringify(next));
      } catch (e) {}
      setIsSearching(false);
      setSearchQuery('');
      onToast?.(`Updated weather location to ${next.name}`);
    } catch (err) {
      setSearchError(err.message || 'City not found');
    } finally {
      setSearchBusy(false);
    }
  };

  const getWeatherIcon = (code) => {
    if ([0, 1].includes(code)) return <Sun className="w-8 h-8 text-amber-400" />;
    if (code === 2) return <CloudSun className="w-8 h-8 text-amber-300" />;
    if ([51, 53, 55].includes(code)) return <CloudDrizzle className="w-8 h-8 text-sky-300" />;
    if ([61, 63, 65, 80, 81].includes(code)) return <CloudRain className="w-8 h-8 text-sky-400" />;
    if ([71, 73, 75].includes(code)) return <CloudSnow className="w-8 h-8 text-blue-200" />;
    if ([95, 96, 99].includes(code)) return <Zap className="w-8 h-8 text-amber-400 animate-pulse" />;
    return <Cloud className="w-8 h-8 text-slate-300" />;
  };

  const getWeatherDesc = (code) => {
    if (code === 0) return 'Clear sky';
    if ([1, 2].includes(code)) return 'Partly cloudy';
    if (code === 3) return 'Overcast';
    if ([45, 48].includes(code)) return 'Fog';
    if ([51, 53, 55].includes(code)) return 'Light drizzle';
    if ([61, 63, 65].includes(code)) return 'Rain showers';
    if ([71, 73, 75].includes(code)) return 'Snow';
    if ([95, 96, 99].includes(code)) return 'Thunderstorm';
    return 'Moderate conditions';
  };

  return (
    <motion.div 
      whileHover={{ y: -2 }}
      className="rounded-2xl bg-[#121418] hover:bg-[#15171C] border border-white/5 hover:border-amber-400/40 p-3.5 relative overflow-hidden flex flex-col justify-between h-full shadow-lg group transition-colors"
    >
      <div className="flex items-center justify-between pb-1 border-b border-white/5 relative z-10 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-amber-400/15 text-amber-400 flex items-center justify-center">
            <Sun className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-semibold text-white">Live Weather</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button 
            onClick={() => setIsSearching(!isSearching)}
            className="p-1 rounded-md bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            title="Change city"
          >
            <MapPin className="w-3 h-3 text-ollumi-gold" />
          </button>
          {onRemove && (
            <button onClick={onRemove} className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white transition-opacity">
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Main Temperature & Conditions */}
      <div className="my-1 relative z-10 flex items-center justify-between">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-light font-mono text-white tracking-tight">
              {Math.round(weather.temperature_2m)}°C
            </span>
          </div>
          <p className="text-[10px] text-slate-400 truncate max-w-[140px]" title={location.name}>
            {location.name}
          </p>
          <p className="text-[9.5px] text-ollumi-gold mt-0.5">
            {getWeatherDesc(weather.weather_code)}
          </p>
        </div>

        <div className="shrink-0 flex items-center justify-center">
          {loading ? (
            <LoaderCircle className="w-6 h-6 text-slate-400 animate-spin" />
          ) : (
            getWeatherIcon(weather.weather_code)
          )}
        </div>
      </div>

      {/* Footer Wind Speed */}
      <div className="pt-1.5 border-t border-white/5 flex items-center justify-between text-[9px] text-slate-500 relative z-10">
        <span className="flex items-center gap-1">
          <Wind className="w-3 h-3 text-slate-400" />
          {Math.round(weather.wind_speed_10m)} km/h wind
        </span>
        <span className="text-[8px] font-mono text-slate-600">Open-Meteo</span>
      </div>

      {/* City Search Overlay */}
      {isSearching && (
        <form onSubmit={handleSearch} className="absolute inset-2 z-30 flex flex-col justify-center gap-2 rounded-xl border border-white/10 bg-[#0E1013] p-3 shadow-2xl">
          <div className="text-[11px] font-semibold text-white flex items-center justify-between">
            <span>Set Weather Location</span>
            <button type="button" onClick={() => setIsSearching(false)} className="text-slate-400 hover:text-white">
              <X className="w-3 h-3" />
            </button>
          </div>
          <input 
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="e.g. San Francisco, Tokyo, Berlin"
            className="w-full px-2 py-1 rounded-lg bg-black/60 border border-white/15 text-[11px] text-white outline-none focus:border-ollumi-gold"
          />
          {searchError && <span className="text-[9px] text-rose-400">{searchError}</span>}
          <div className="flex items-center justify-end gap-1.5 pt-1">
            <button type="button" onClick={() => setIsSearching(false)} className="px-2 py-0.5 rounded text-[10px] text-slate-400 hover:text-white">
              Cancel
            </button>
            <button type="submit" disabled={searchBusy} className="px-2.5 py-1 rounded-lg bg-ollumi-gold text-black text-[10px] font-bold shadow-sm disabled:opacity-50">
              {searchBusy ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      )}
    </motion.div>
  );
}

// ================= 13. DAILY TASKS / TO-DO CHECKLIST WIDGET =================
export function DailyTasksWidget({ 
  tasks = [], 
  onToggleTask, 
  onDeleteTask, 
  onOpenAddTask, 
  onRemove,
  onToast 
}) {
  const [quickText, setQuickText] = useState('');
  const completedTasks = tasks.filter(t => t.done);

  const handleInlineAdd = (e) => {
    e.preventDefault();
    if (!quickText.trim()) return;
    onOpenAddTask?.(false, quickText.trim());
    setQuickText('');
  };

  return (
    <motion.div 
      whileHover={{ y: -2 }}
      className="rounded-2xl bg-[#121418] hover:bg-[#15171C] border border-white/5 hover:border-ollumi-gold/40 p-3.5 relative overflow-hidden flex flex-col justify-between h-full shadow-lg group transition-colors"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-1.5 border-b border-white/5 relative z-10 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
            <CheckSquare className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-white">Daily Tasks</span>
              <span className="text-[9px] font-mono font-bold text-ollumi-gold">
                {completedTasks.length}/{tasks.length}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button 
            onClick={() => onOpenAddTask?.(false)}
            className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-[10px] font-medium transition-colors"
            title="Add task"
          >
            <Plus className="w-3 h-3 text-ollumi-gold" />
            <span>Add</span>
          </button>
          {onRemove && (
            <button onClick={onRemove} className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white transition-opacity">
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Task List */}
      <div className="flex-1 min-h-0 overflow-y-auto accent-scrollbar space-y-1.5 py-1.5 pr-0.5">
        {tasks.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 text-[11px] py-4">
            <span>No tasks added yet</span>
            <span className="text-[9px] text-slate-600 mt-0.5">Click + Add to create one</span>
          </div>
        ) : (
          tasks.map((task) => (
            <div 
              key={task.id}
              className="group/item flex items-center justify-between gap-2 p-1.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.04] transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <button 
                  onClick={() => onToggleTask?.(task.id)}
                  className="shrink-0 text-slate-500 hover:text-ollumi-gold transition-colors"
                >
                  {task.done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-slate-500" />
                  )}
                </button>
                <span className={`text-[11px] truncate ${task.done ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                  {task.title}
                </span>
                {task.startTime && (
                  <span className="text-[8.5px] font-mono px-1 py-0.2 rounded bg-ollumi-gold/15 text-ollumi-gold shrink-0">
                    {task.startTime}
                  </span>
                )}
              </div>

              <button 
                onClick={() => onDeleteTask?.(task.id)}
                className="opacity-0 group-hover/item:opacity-100 p-1 rounded hover:bg-red-500/20 text-slate-500 hover:text-red-400 transition-all shrink-0"
                title="Delete task"
              >
                <Trash2 className="w-2.5 h-2.5" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Quick Add Bar */}
      <form onSubmit={handleInlineAdd} className="flex items-center gap-1.5 pt-1.5 border-t border-white/5 relative z-10 shrink-0">
        <input 
          type="text"
          value={quickText}
          onChange={(e) => setQuickText(e.target.value)}
          placeholder="Quick add to-do..."
          className="flex-1 bg-white/[0.03] border border-white/5 rounded-lg px-2 py-1 text-[10px] text-white placeholder-slate-500 outline-none focus:border-ollumi-gold/50"
        />
        <button 
          type="submit" 
          disabled={!quickText.trim()}
          className="px-2 py-1 rounded-lg bg-ollumi-gold/20 hover:bg-ollumi-gold text-ollumi-gold hover:text-black text-[10px] font-semibold transition-colors disabled:opacity-30"
        >
          Add
        </button>
      </form>
    </motion.div>
  );
}

// ================= 14. QUICK CONTROLS WIDGET =================
export function QuickControlsWidget({ onRemove, onToast }) {
  const [keepAwake, setKeepAwake] = useState(false);
  const [micMuted, setMicMuted] = useState(false);
  const [dnd, setDnd] = useState(false);
  const [volume, setVolume] = useState(72);
  const [isMuted, setIsMuted] = useState(false);

  const toggleKeepAwake = () => {
    const next = !keepAwake;
    setKeepAwake(next);
    onToast?.(next ? '☕ Keep Awake Active - Display will not sleep' : 'Keep Awake disabled');
  };

  const toggleMic = () => {
    const next = !micMuted;
    setMicMuted(next);
    onToast?.(next ? '🎙️ Microphone Muted' : 'Microphone Unmuted');
  };

  const toggleDnd = () => {
    const next = !dnd;
    setDnd(next);
    onToast?.(next ? '🌙 Do Not Disturb Enabled' : 'Do Not Disturb Disabled');
  };

  return (
    <motion.div 
      whileHover={{ y: -2 }}
      className="rounded-2xl bg-[#121418] hover:bg-[#15171C] border border-white/5 hover:border-purple-400/40 p-3.5 relative overflow-hidden flex flex-col justify-between h-full shadow-lg group transition-colors"
    >
      <div className="flex items-center justify-between pb-1 border-b border-white/5 relative z-10 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-purple-400/15 text-purple-400 flex items-center justify-center">
            <Coffee className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-semibold text-white">Quick Controls</span>
        </div>
        {onRemove && (
          <button onClick={onRemove} className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white transition-opacity">
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* 3 Quick Toggle Buttons */}
      <div className="grid grid-cols-3 gap-1.5 my-1 relative z-10">
        <button
          onClick={toggleKeepAwake}
          className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${
            keepAwake ? 'bg-amber-400/20 border-amber-400/50 text-amber-300 shadow-sm' : 'bg-white/[0.03] border-white/5 text-slate-400 hover:text-white hover:bg-white/5'
          }`}
          title="Keep screen awake (Caffeine mode)"
        >
          <Coffee className="w-3.5 h-3.5 mb-1" />
          <span className="text-[8.5px] font-medium leading-none">Awake</span>
        </button>

        <button
          onClick={toggleMic}
          className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${
            micMuted ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 shadow-sm' : 'bg-white/[0.03] border-white/5 text-slate-400 hover:text-white hover:bg-white/5'
          }`}
          title="Toggle microphone mute"
        >
          {micMuted ? <MicOff className="w-3.5 h-3.5 mb-1 text-rose-400" /> : <Mic className="w-3.5 h-3.5 mb-1" />}
          <span className="text-[8.5px] font-medium leading-none">{micMuted ? 'Muted' : 'Mic On'}</span>
        </button>

        <button
          onClick={toggleDnd}
          className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${
            dnd ? 'bg-purple-500/20 border-purple-500/50 text-purple-300 shadow-sm' : 'bg-white/[0.03] border-white/5 text-slate-400 hover:text-white hover:bg-white/5'
          }`}
          title="Do Not Disturb mode"
        >
          <Moon className="w-3.5 h-3.5 mb-1" />
          <span className="text-[8.5px] font-medium leading-none">DND</span>
        </button>
      </div>

      {/* Master Volume Slider */}
      <div className="pt-1.5 border-t border-white/5 flex items-center gap-2 relative z-10">
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className="text-slate-400 hover:text-white transition-colors shrink-0"
        >
          {isMuted || volume === 0 ? <VolumeX className="w-3 h-3 text-rose-400" /> : <Volume2 className="w-3 h-3 text-ollumi-gold" />}
        </button>
        <input 
          type="range"
          min="0"
          max="100"
          value={isMuted ? 0 : volume}
          onChange={(e) => {
            setVolume(Number(e.target.value));
            if (isMuted) setIsMuted(false);
          }}
          className="flex-1 h-1 bg-white/10 rounded-full appearance-none accent-amber-400 cursor-pointer"
        />
        <span className="text-[9px] font-mono text-slate-400 w-6 text-right">
          {isMuted ? '0%' : `${volume}%`}
        </span>
      </div>
    </motion.div>
  );
}

// ================= 15. BATTERY & POWER HEALTH WIDGET =================
export function BatteryPowerWidget({ onRemove, onToast }) {
  const [plugged, setPlugged] = useState(true);

  return (
    <motion.div 
      whileHover={{ y: -2 }}
      className="rounded-2xl bg-[#121418] hover:bg-[#15171C] border border-white/5 hover:border-emerald-400/40 p-3.5 relative overflow-hidden flex flex-col justify-between h-full shadow-lg group transition-colors"
    >
      <div className="flex items-center justify-between pb-1 border-b border-white/5 relative z-10 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-emerald-400/15 text-emerald-400 flex items-center justify-center">
            {plugged ? <BatteryCharging className="w-3.5 h-3.5" /> : <Battery className="w-3.5 h-3.5" />}
          </div>
          <span className="text-xs font-semibold text-white">Power & Health</span>
        </div>
        {onRemove && (
          <button onClick={onRemove} className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white transition-opacity">
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      <div className="my-1 relative z-10 flex items-baseline justify-between">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-light font-mono text-emerald-300">88%</span>
            <span className="text-[10px] text-slate-400">{plugged ? '· Plugged in' : '· Battery'}</span>
          </div>
          <p className="text-[9.5px] text-slate-400 mt-0.5">Est. 4h 18m remaining</p>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex flex-col items-center p-1 rounded-lg bg-white/[0.03] border border-white/5">
            <span className="text-[7.5px] text-slate-500 uppercase">CPU</span>
            <span className="text-[10px] font-mono text-white font-bold">18%</span>
          </div>
          <div className="flex flex-col items-center p-1 rounded-lg bg-white/[0.03] border border-white/5">
            <span className="text-[7.5px] text-slate-500 uppercase">RAM</span>
            <span className="text-[10px] font-mono text-sky-300 font-bold">6.2G</span>
          </div>
        </div>
      </div>

      <div className="pt-1.5 border-t border-white/5 flex items-center justify-between text-[9.5px] text-slate-400 relative z-10">
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          Whisper Silent Active
        </span>
        <button 
          onClick={() => {
            setPlugged(!plugged);
            onToast?.(plugged ? 'Switched to Battery Simulation' : 'Connected to AC Power');
          }}
          className="text-ollumi-gold hover:underline text-[9px]"
        >
          {plugged ? 'Sim Unplug' : 'Sim Plug'}
        </button>
      </div>
    </motion.div>
  );
}

