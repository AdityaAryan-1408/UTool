import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Clock, 
  Sparkles, 
  TrendingUp, 
  CheckCircle2, 
  Circle, 
  Calendar, 
  Flame, 
  Activity, 
  Zap, 
  Play, 
  Pause, 
  FileText, 
  Edit3, 
  UserCheck, 
  ExternalLink, 
  ArrowUpRight,
  Plus
} from 'lucide-react';
const DEFAULT_GOALS = [
  { id: 1, text: "Finalize Ollumi V2 architecture", completed: true },
  { id: 2, text: "Review asymmetric analytics widgets", completed: true },
  { id: 3, text: "Test omni-edge GDI region docking", completed: false },
  { id: 4, text: "Verify Drop Convert click-through safety", completed: false },
  { id: 5, text: "Sync daily timeline with calendar", completed: false },
];

export default function TileDetailModal({ tile, onClose }) {
  const [goals, setGoals] = useState(() => {
    try {
      const saved = localStorage.getItem('ollumi_v2_goals');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEFAULT_GOALS;
  });
  const [newGoalText, setNewGoalText] = useState('');
  const [timerRunning, setTimerRunning] = useState(true);

  if (!tile) return null;

  const toggleGoal = (id) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, completed: !g.completed } : g));
  };

  const handleAddGoal = () => {
    if (!newGoalText.trim()) return;
    setGoals(prev => [
      ...prev,
      { id: Date.now(), text: newGoalText.trim(), completed: false }
    ]);
    setNewGoalText('');
  };

  return (
    <div
      onClick={onClose}
      className="absolute inset-0 z-50 flex items-center justify-center p-2 bg-black/70 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-[#121418] border border-white/10 p-5 shadow-2xl relative overflow-hidden flex flex-col gap-4 text-slate-100 max-h-full overflow-y-auto"
      >
        {/* Atmospheric Glow */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-ollumi-gold/15 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/5 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-ollumi-gold/15 border border-ollumi-gold/30 flex items-center justify-center text-ollumi-gold shadow-glow-gold">
              {tile.type === 'deep_work' && <Clock className="w-4 h-4" />}
              {tile.type === 'attention' && <Sparkles className="w-4 h-4" />}
              {tile.type === 'stability' && <Activity className="w-4 h-4 text-blue-400" />}
              {tile.type === 'goals' && <Calendar className="w-4 h-4" />}
              {tile.type === 'streak' && <Flame className="w-4 h-4 fill-current text-amber-400" />}
              {tile.type === 'task' && <FileText className="w-4 h-4 text-emerald-400" />}
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">{tile.title}</h3>
              <p className="text-[10px] text-ollumi-muted font-mono">{tile.subtitle}</p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ================= TILE DETAIL: DEEP WORK TIME ================= */}
        {tile.type === 'deep_work' && (
          <div className="flex flex-col gap-3 relative z-10">
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
              <div>
                <span className="text-3xl font-light text-white tracking-tight">1h 25m</span>
                <p className="text-[11px] text-ollumi-muted mt-0.5">Target: 3h 00m (47% completed)</p>
              </div>
              <button 
                onClick={() => setTimerRunning(!timerRunning)}
                className="px-3.5 py-2 rounded-xl bg-ollumi-gold text-black font-bold text-xs flex items-center gap-1.5 shadow-glow-gold hover:bg-amber-300 transition-colors"
              >
                {timerRunning ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>{timerRunning ? 'Pause Session' : 'Resume'}</span>
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-mono text-ollumi-muted uppercase">Today's Focus Intervals:</span>
              <div className="flex flex-col gap-1.5">
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-white">Block 1: Architecture Draft</p>
                    <p className="text-[10px] text-slate-400 font-mono">08:30 AM – 09:45 AM</p>
                  </div>
                  <span className="text-ollumi-gold font-mono font-bold">1h 15m</span>
                </div>
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-white">Block 2: Standup Sync</p>
                    <p className="text-[10px] text-slate-400 font-mono">11:30 AM – 11:40 AM</p>
                  </div>
                  <span className="text-emerald-400 font-mono font-bold">10m</span>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>0 interruptions detected during current focus session!</span>
            </div>
          </div>
        )}

        {/* ================= TILE DETAIL: ATTENTION QUALITY ================= */}
        {tile.type === 'attention' && (
          <div className="flex flex-col gap-3 relative z-10">
            <div className="p-4 rounded-xl bg-gradient-to-tr from-amber-950/20 to-black/40 border border-white/5 flex items-baseline justify-between">
              <div>
                <span className="text-3xl font-light text-white tracking-tight">88%</span>
                <p className="text-[11px] text-emerald-400 mt-0.5">Optimal Cognitive Flow Zone</p>
              </div>
              <span className="text-xs font-mono text-slate-400">Context Switches: 3/hr</span>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-mono text-ollumi-muted uppercase">App Focus Distribution (Last 60 min):</span>
              
              <div className="flex flex-col gap-2">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-white">VS Code (UtilityX/Main)</span>
                    <span className="font-mono text-ollumi-gold">62% (37 min)</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-ollumi-gold rounded-full" style={{ width: '62%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-white">Figma (Desktop Architecture)</span>
                    <span className="font-mono text-blue-400">26% (16 min)</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-blue-400 rounded-full" style={{ width: '26%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-white">Windows Terminal / Git</span>
                    <span className="font-mono text-emerald-400">12% (7 min)</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-emerald-400 rounded-full" style={{ width: '12%' }} />
                  </div>
                </div>
              </div>
            </div>

            <p className="text-[10px] text-ollumi-muted leading-relaxed">
              * Attention quality is computed locally using foreground window duration deltas. Zero keyboard logging or cloud transmission.
            </p>
          </div>
        )}

        {/* ================= TILE DETAIL: FOCUS STABILITY ================= */}
        {tile.type === 'stability' && (
          <div className="flex flex-col gap-3 relative z-10">
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 flex items-baseline justify-between">
              <div>
                <span className="text-3xl font-light text-white tracking-tight">64</span>
                <span className="text-xs text-ollumi-muted ml-2">/ 100 Stability Score</span>
                <p className="text-[11px] text-blue-400 mt-0.5">High Stability Profile</p>
              </div>
              <div className="text-right">
                <span className="text-xs text-ollumi-gold font-bold block">Peak Focus: 11 AM</span>
                <span className="text-[10px] text-slate-400 font-mono">Score 94</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-mono text-ollumi-muted uppercase">Hourly Stability Curve (8 AM – 8 PM):</span>
              
              <div className="p-3 rounded-xl bg-black/40 border border-white/5 flex flex-col gap-2">
                <div className="flex items-end gap-1.5 h-20 w-full pt-2">
                  {[35, 42, 60, 78, 85, 94, 70, 64, 58, 62, 75, 82, 68, 55].map((h, i) => (
                    <div key={i} className="flex-1 flex flex-col justify-end h-full group relative">
                      <div 
                        style={{ height: `${h}%` }}
                        className={`w-full rounded-t-sm transition-all ${
                          i === 5 
                            ? 'bg-ollumi-gold shadow-glow-gold' 
                            : i % 2 === 0 ? 'bg-[#6E8EAF]' : 'bg-[#D6A63C]/60'
                        }`}
                      />
                      <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[8px] font-mono text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        {h}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-[9px] font-mono text-slate-500 border-t border-white/5 pt-1">
                  <span>8 AM</span>
                  <span className="text-ollumi-gold">11 AM (Peak)</span>
                  <span>2 PM (Dip)</span>
                  <span>8 PM</span>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 text-xs text-slate-300">
              💡 <strong>Productivity Insight:</strong> Your natural focus peaks between 10:00 AM and 12:30 PM. Schedule deep engineering and architectural tasks during this window.
            </div>
          </div>
        )}

        {/* ================= TILE DETAIL: YOUR DAILY GOALS ================= */}
        {tile.type === 'goals' && (
          <div className="flex flex-col gap-3 relative z-10">
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5">
              <div>
                <span className="text-xs font-semibold text-white">October 31, 2026</span>
                <p className="text-[11px] text-emerald-400 font-medium">
                  {goals.filter(g => g.completed).length} of {goals.length} completed
                </p>
              </div>

              {/* Progress Bar */}
              <div className="w-24 h-2 rounded-full bg-white/10 overflow-hidden">
                <div 
                  className="h-full bg-emerald-400 transition-all duration-300" 
                  style={{ width: `${(goals.filter(g => g.completed).length / goals.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Goals Checklist */}
            <div className="flex flex-col gap-1.5 max-h-[220px] overflow-y-auto pr-1">
              {goals.map((goal) => (
                <div 
                  key={goal.id}
                  onClick={() => toggleGoal(goal.id)}
                  className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                    goal.completed 
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-slate-400' 
                      : 'bg-[#181A20] border-white/5 text-white hover:border-white/15'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    {goal.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
                    <span className={`text-xs truncate ${goal.completed ? 'line-through' : ''}`}>
                      {goal.text}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Add Goal Input */}
            <div className="flex items-center gap-2 pt-2 border-t border-white/5">
              <input
                type="text"
                value={newGoalText}
                onChange={(e) => setNewGoalText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddGoal()}
                placeholder="Add a new goal for today..."
                className="flex-1 bg-[#181A20] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-ollumi-gold/50"
              />
              <button
                onClick={handleAddGoal}
                className="p-2 rounded-xl bg-ollumi-gold text-black font-bold shadow-glow-gold hover:bg-amber-300 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ================= TILE DETAIL: STREAK & KEEP IT GOING ================= */}
        {tile.type === 'streak' && (
          <div className="flex flex-col gap-3 relative z-10">
            <div className="p-4 rounded-xl bg-gradient-to-r from-amber-950/20 to-black/40 border border-white/5 flex items-center justify-between">
              <div>
                <span className="text-3xl font-light text-white tracking-tight">7 Days</span>
                <p className="text-[11px] text-ollumi-gold mt-0.5">Active Productivity Streak 🔥</p>
              </div>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20">
                +28% Velocity
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-mono text-ollumi-muted uppercase">Past 7 Days Consistency:</span>
              <div className="grid grid-cols-7 gap-1.5 text-center">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => (
                  <div key={day} className="p-2 rounded-xl bg-white/[0.03] border border-white/5 flex flex-col items-center gap-1">
                    <span className="text-[10px] text-slate-400 font-mono">{day}</span>
                    <CheckCircle2 className={`w-4 h-4 ${idx === 6 ? 'text-ollumi-gold animate-pulse' : 'text-emerald-400'}`} />
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 text-xs text-slate-300">
              🏆 You have completed <strong>14 tasks</strong> and logged <strong>12.4 hours</strong> of deep work this week!
            </div>
          </div>
        )}

        {/* ================= TILE DETAIL: TIMELINE TASK ================= */}
        {tile.type === 'task' && (
          <div className="flex flex-col gap-3 relative z-10">
            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 flex items-start justify-between">
              <div>
                <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full border ${
                  tile.data?.priority === 'High Priority' 
                    ? 'bg-[#D46EAC]/10 text-[#D46EAC] border-[#D46EAC]/30' 
                    : tile.data?.priority === 'Important' 
                      ? 'bg-[#45C99A]/10 text-[#45C99A] border-[#45C99A]/30' 
                      : 'bg-[#6E8EAF]/10 text-[#6E8EAF] border-[#6E8EAF]/30'
                }`}>
                  {tile.data?.priority || 'Scheduled'}
                </span>
                <h4 className="text-base font-semibold text-white mt-1.5">{tile.data?.title || tile.title}</h4>
                <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                  Scheduled Duration: ~{tile.data?.durationHours || 2} hours
                </p>
              </div>

              <button className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-colors">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Mark Done</span>
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-mono text-ollumi-muted uppercase">Linked Shelf Artifacts:</span>
              <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 truncate">
                  <FileText className="w-3.5 h-3.5 text-ollumi-gold" />
                  <span className="text-white truncate">Ollumi_V2_Architecture.pdf</span>
                </div>
                <span className="text-[10px] font-mono text-slate-500">2.4 MB</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button className="flex-1 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-white border border-white/10 transition-colors flex items-center justify-center gap-1.5">
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open in Calendar</span>
              </button>
            </div>
          </div>
        )}

      </motion.div>
    </div>
  );
}

