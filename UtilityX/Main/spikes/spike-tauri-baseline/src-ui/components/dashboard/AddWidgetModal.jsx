import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Plus, 
  Check, 
  Search, 
  Clock, 
  Zap, 
  FileText, 
  Music, 
  Wifi, 
  Globe, 
  Droplets, 
  Activity, 
  Sliders, 
  Sparkles, 
  Timer,
  Layout,
  Flame,
  Calendar,
  Layers,
  Sun,
  CheckSquare,
  Coffee,
  BatteryCharging
} from 'lucide-react';

export const WIDGET_CATALOG = [
  {
    id: 'timeline',
    name: 'Daily Schedule Timeline',
    category: 'Productivity',
    colSpan: 'md:col-span-8',
    icon: Calendar,
    color: 'text-ollumi-gold',
    bgColor: 'bg-ollumi-gold/15',
    badge: 'Core',
    desc: 'Live 8 AM - 8 PM task tracks, swimlanes, and time marker.',
    preview: '3 Tasks Scheduled · 13:29 Live Sync'
  },
  {
    id: 'daily_tasks',
    name: 'Daily Tasks Checklist',
    category: 'Productivity',
    colSpan: 'md:col-span-4',
    icon: CheckSquare,
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-400/15',
    badge: 'Core',
    desc: 'Interactive to-do checklist with instant task adding and checkboxes.',
    preview: '2 of 4 Done · Click to complete'
  },
  {
    id: 'weather',
    name: 'Live Weather (Open-Meteo)',
    category: 'Utilities',
    colSpan: 'md:col-span-4',
    icon: Sun,
    color: 'text-amber-400',
    bgColor: 'bg-amber-400/15',
    badge: 'Live',
    desc: 'Real-time temperature, condition glyphs, wind telemetry, and city lookup.',
    preview: '19°C · Partly Cloudy · London'
  },
  {
    id: 'quick_controls',
    name: 'Quick System Controls',
    category: 'System',
    colSpan: 'md:col-span-4',
    icon: Coffee,
    color: 'text-purple-400',
    bgColor: 'bg-purple-400/15',
    badge: 'Utility',
    desc: 'Keep Awake (Caffeine), Mic Mute, Do Not Disturb, and Master Volume.',
    preview: 'Awake · Mic On · 72% Vol'
  },
  {
    id: 'battery_power',
    name: 'Power & Hardware Health',
    category: 'System',
    colSpan: 'md:col-span-4',
    icon: BatteryCharging,
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-400/15',
    badge: 'Hardware',
    desc: 'Battery %, AC plugged status, time remaining, CPU & RAM mini-meters.',
    preview: '88% · Plugged in · 4h 18m'
  },
  {
    id: 'pomodoro',
    name: 'Pomodoro Focus Timer',
    category: 'Productivity',
    colSpan: 'md:col-span-4',
    icon: Timer,
    color: 'text-amber-400',
    bgColor: 'bg-amber-400/15',
    badge: 'Popular',
    desc: 'Structured 25-minute sprints with audio chimes and cycle counters.',
    preview: '25:00 · 3 of 4 Sessions'
  },
  {
    id: 'watt_watcher',
    name: 'Watt Watcher & Thermals',
    category: 'System',
    colSpan: 'md:col-span-4',
    icon: Zap,
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-400/15',
    badge: 'Hardware',
    desc: 'Package power draw (14.2W), CPU core temps (42°C), and drain telemetry.',
    preview: '14.2W · 42°C · 4h 15m'
  },
  {
    id: 'scratchpad',
    name: 'Quick Scratchpad',
    category: 'Productivity',
    colSpan: 'md:col-span-4',
    icon: FileText,
    color: 'text-ollumi-gold',
    bgColor: 'bg-ollumi-gold/15',
    badge: 'Utility',
    desc: 'Instant Markdown memo area with auto-save and 1-click clipboard copy.',
    preview: 'Type quick notes & code snippets...'
  },
  {
    id: 'media_player',
    name: 'Now Playing Mini-Player',
    category: 'Audio',
    colSpan: 'md:col-span-6',
    icon: Music,
    color: 'text-purple-400',
    bgColor: 'bg-purple-400/15',
    badge: 'Media',
    desc: 'Direct audio player with live equalizer, play/pause, and volume slider.',
    preview: 'Lofi Chillhop · Beats to Code To'
  },
  {
    id: 'network_radar',
    name: 'Network Velocity & Ping',
    category: 'System',
    colSpan: 'md:col-span-6',
    icon: Wifi,
    color: 'text-sky-400',
    bgColor: 'bg-sky-400/15',
    badge: 'Network',
    desc: 'Real-time bandwidth throughput (48 MB/s down, 14 MB/s up) and ping gauge.',
    preview: '12ms Ping · 48 MB/s Down'
  },
  {
    id: 'world_clock',
    name: 'Dual World Clock',
    category: 'Utilities',
    colSpan: 'md:col-span-4',
    icon: Globe,
    color: 'text-blue-400',
    bgColor: 'bg-blue-400/15',
    badge: 'Time',
    desc: 'Multi-timezone monitor tracking San Francisco, London, and Tokyo.',
    preview: 'SF 02:45 AM · London 10:45 AM'
  },
  {
    id: 'water_tracker',
    name: 'Hydration & Wellness',
    category: 'Utilities',
    colSpan: 'md:col-span-4',
    icon: Droplets,
    color: 'text-cyan-400',
    bgColor: 'bg-cyan-400/15',
    badge: 'Health',
    desc: 'Daily water intake tracker with 1-click increments and goal ring.',
    preview: '5 of 8 Glasses (62%)'
  },
  {
    id: 'deep_work',
    name: 'Deep Work Time',
    category: 'Productivity',
    colSpan: 'md:col-span-3',
    icon: Clock,
    color: 'text-ollumi-gold',
    bgColor: 'bg-ollumi-gold/15',
    desc: 'Daily uninterrupted focus timer with live active tracking.',
    preview: '1h 25m Focus active'
  },
  {
    id: 'attention',
    name: 'Attention Quality Score',
    category: 'Productivity',
    colSpan: 'md:col-span-4',
    icon: Sparkles,
    color: 'text-amber-400',
    bgColor: 'bg-amber-400/15',
    desc: 'Cognitive flow percentage and distraction resistance index.',
    preview: '88% Flow State'
  },
  {
    id: 'stability',
    name: 'Focus Stability Waveform',
    category: 'Productivity',
    colSpan: 'md:col-span-5',
    icon: Activity,
    color: 'text-blue-400',
    bgColor: 'bg-blue-400/15',
    desc: 'Hourly 14-bar cognitive stability histogram with peak indicators.',
    preview: 'Hourly Score Histogram'
  }
];

export const CATEGORIES = ['All', 'Productivity', 'System', 'Audio', 'Utilities'];

export default function AddWidgetModal({ 
  isOpen, 
  onClose, 
  activeWidgetIds = [], 
  onToggleWidget,
  onToast,
  maxWidgets = 5
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const filteredWidgets = WIDGET_CATALOG.filter((widget) => {
    const matchesCategory = selectedCategory === 'All' || widget.category === selectedCategory;
    const matchesSearch = widget.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          widget.desc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div
      onClick={onClose}
      className="absolute inset-0 z-50 flex items-center justify-center p-2 bg-black/75 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
        className="w-full max-w-2xl rounded-2xl bg-[#111317] border border-white/10 shadow-2xl relative overflow-hidden text-slate-100 flex flex-col max-h-full"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient Top Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-20 bg-ollumi-gold" />

        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 shrink-0 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-ollumi-gold/20 text-ollumi-gold flex items-center justify-center">
              <Plus className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
                Add Overview Widgets
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-ollumi-gold border border-white/10">
                  {activeWidgetIds.length}/{maxWidgets} Active
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Choose 4-5 widgets to keep your overview compact on 1 page without scrolling.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-[11px] font-medium transition-colors cursor-pointer"
              title="Back to Overview (Esc)"
            >
              Back
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 transition-colors cursor-pointer"
              title="Close (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search & Category Filter Row */}
        <div className="px-6 pt-3 pb-2 border-b border-white/5 space-y-2.5 shrink-0">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text"
              placeholder="Search widgets by name or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-ollumi-gold/50 transition-colors font-sans"
            />
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-ollumi-gold text-black font-semibold shadow-glow-gold'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Widget Grid List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3 accent-scrollbar">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredWidgets.map((widget) => {
              const isAdded = activeWidgetIds.includes(widget.id);
              const isAtMax = !isAdded && activeWidgetIds.length >= maxWidgets;
              const Icon = widget.icon;
              return (
                <div
                  key={widget.id}
                  className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between select-none ${
                    isAdded
                      ? 'bg-white/[0.08] border-ollumi-gold/40 shadow-sm'
                      : 'bg-white/[0.03] border-white/5 hover:border-white/15 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Widget Icon */}
                    <div className={`w-8 h-8 rounded-lg ${widget.bgColor} ${widget.color} flex items-center justify-center shrink-0 mt-0.5 shadow-sm`}>
                      <Icon className="w-4 h-4" />
                    </div>

                    {/* Meta info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold text-white truncate">
                          {widget.name}
                        </span>
                        {widget.badge && (
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-full bg-white/10 text-slate-300 border border-white/10 shrink-0">
                            {widget.badge}
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2 leading-snug">
                        {widget.desc}
                      </p>
                    </div>
                  </div>

                  {/* Bottom Preview + Action button */}
                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-white/5">
                    <span className="text-[10px] font-mono text-slate-500 truncate max-w-[160px]">
                      {widget.preview}
                    </span>

                    <button
                      onClick={() => {
                        if (!isAdded && isAtMax) {
                          onToast?.(`Maximum of ${maxWidgets} widgets allowed for 1-page layout.`);
                          return;
                        }
                        onToggleWidget(widget.id);
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                        isAdded
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-red-500/20 hover:text-red-300 hover:border-red-500/30 cursor-pointer'
                          : isAtMax
                            ? 'bg-white/5 text-slate-500 border border-white/5 cursor-not-allowed opacity-60'
                            : 'bg-white/10 hover:bg-ollumi-gold hover:text-black text-white border border-white/10 cursor-pointer'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added</span>
                        </>
                      ) : isAtMax ? (
                        <span>Max {maxWidgets}</span>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredWidgets.length === 0 && (
            <div className="text-center py-12 text-slate-500 text-xs">
              No widgets match your search query. Try another keyword or category!
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-white/10 bg-white/[0.02] shrink-0">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">
              Active Widgets: <strong className="text-white">{activeWidgetIds.length} / {maxWidgets}</strong>
            </span>
            {activeWidgetIds.length >= maxWidgets ? (
              <span className="text-amber-400 font-medium text-[11px]">• Max reached (1-page overview)</span>
            ) : (
              <span className="text-emerald-400 text-[11px]">• {maxWidgets - activeWidgetIds.length} slot{maxWidgets - activeWidgetIds.length > 1 ? 's' : ''} available</span>
            )}
          </div>

          <button
            onClick={onClose}
            className="px-5 py-1.5 rounded-xl text-xs font-semibold bg-ollumi-gold hover:bg-amber-400 text-black shadow-glow-gold transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  );
}

