import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Calendar, 
  Clock, 
  Tag, 
  Check, 
  Sparkles,
  AlertCircle
} from 'lucide-react';

export default function AddTaskModal({ 
  isOpen, 
  onClose, 
  onAddTask, 
  initialHasTime = false 
}) {
  const [title, setTitle] = useState('');
  const [hasTime, setHasTime] = useState(initialHasTime);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:30');
  const [priority, setPriority] = useState('Important');

  useEffect(() => {
    if (isOpen) {
      setHasTime(initialHasTime);
      setTitle('');
    }
  }, [isOpen, initialHasTime]);

  if (!isOpen) return null;

  function parseTimeToHour(timeStr) {
    if (!timeStr) return null;
    const parts = timeStr.split(':');
    if (parts.length < 2) return null;
    const h = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10);
    return h + m / 60;
  }

  function formatTimeDisplay(timeStr) {
    if (!timeStr) return '';
    const parts = timeStr.split(':');
    if (parts.length < 2) return timeStr;
    let h = parseInt(parts[0], 10);
    const m = parts[1].padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    h = h ? h : 12;
    return `${h}:${m} ${ampm}`;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    let taskData = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      priority,
      done: false,
      createdAt: Date.now()
    };

    if (hasTime && startTime && endTime) {
      const startHour = parseTimeToHour(startTime);
      const endHour = parseTimeToHour(endTime);
      const durationHours = Math.max(0.5, endHour > startHour ? endHour - startHour : 1);
      
      const priorityColors = {
        'Important': '#45C99A',
        'High Priority': '#D46EAC',
        'Urgent': '#E5A93C',
        'Low': '#6E8EAF'
      };

      taskData = {
        ...taskData,
        startTime: formatTimeDisplay(startTime),
        endTime: formatTimeDisplay(endTime),
        startHour,
        durationHours,
        color: priorityColors[priority] || '#6E8EAF'
      };
    }

    onAddTask(taskData);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="absolute inset-0 z-50 flex items-center justify-center p-2 bg-black/70 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-full overflow-y-auto rounded-2xl bg-[#121418] border border-white/10 shadow-2xl p-5 text-white relative"
      >
        {/* Subtle accent glow */}
        <div className="absolute -top-16 -right-16 w-36 h-36 bg-ollumi-gold/15 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-ollumi-gold/15 text-ollumi-gold flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">Create New Task</h2>
              <p className="text-[10px] text-slate-400">Add to your Daily Tasks or schedule on the Timeline</p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4 relative z-10">
          {/* Task Title */}
          <div>
            <label className="text-[11px] font-semibold text-slate-300 block mb-1.5">
              Task Title <span className="text-ollumi-gold">*</span>
            </label>
            <input 
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Review Pull Request #42"
              className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 focus:border-ollumi-gold text-xs text-white placeholder-slate-500 outline-none transition-colors"
            />
          </div>

          {/* Time Scheduling Switch */}
          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-ollumi-gold" />
                <div>
                  <span className="text-xs font-medium text-white block">Schedule Specific Time</span>
                  <span className="text-[9.5px] text-slate-400 block">Optional: Creates an active bar on Daily Timeline</span>
                </div>
              </div>
              <input 
                type="checkbox"
                checked={hasTime}
                onChange={(e) => setHasTime(e.target.checked)}
                className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
              />
            </div>

            {hasTime && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="grid grid-cols-2 gap-3 pt-2 border-t border-white/5"
              >
                <div>
                  <label className="text-[10px] font-medium text-slate-400 block mb-1">
                    Time From (Start)
                  </label>
                  <input 
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-slate-200 outline-none focus:border-ollumi-gold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-medium text-slate-400 block mb-1">
                    Time To (End)
                  </label>
                  <input 
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-slate-200 outline-none focus:border-ollumi-gold"
                  />
                </div>
              </motion.div>
            )}
          </div>

          {/* Priority / Tag */}
          <div>
            <label className="text-[11px] font-semibold text-slate-300 block mb-1.5 flex items-center gap-1.5">
              <Tag className="w-3 h-3 text-ollumi-gold" />
              Priority Tag
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Low', color: 'text-[#6E8EAF] bg-[#6E8EAF]/15 border-[#6E8EAF]/30' },
                { label: 'Important', color: 'text-[#45C99A] bg-[#45C99A]/15 border-[#45C99A]/30' },
                { label: 'High Priority', color: 'text-[#D46EAC] bg-[#D46EAC]/15 border-[#D46EAC]/30' },
                { label: 'Urgent', color: 'text-amber-400 bg-amber-400/15 border-amber-400/30' }
              ].map((p) => (
                <button
                  type="button"
                  key={p.label}
                  onClick={() => setPriority(p.label)}
                  className={`px-2 py-1.5 rounded-xl text-[10px] font-semibold border transition-all text-center truncate ${
                    priority === p.label 
                      ? `${p.color} ring-1 ring-white/40 shadow-sm scale-102` 
                      : 'text-slate-400 bg-white/[0.02] border-white/5 hover:bg-white/[0.05]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Placement Notice Banner */}
          <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex items-start gap-2 text-[10.5px]">
            <Sparkles className="w-3.5 h-3.5 text-ollumi-gold shrink-0 mt-0.5" />
            <p className="text-slate-400 leading-tight">
              {hasTime ? (
                <>
                  <strong className="text-white">Scheduled Event:</strong> Will appear as a visual swimlane bar on the <span className="text-ollumi-gold">Daily Timeline</span>.
                </>
              ) : (
                <>
                  <strong className="text-white">To-Do Task:</strong> Will appear in the <span className="text-ollumi-gold">Daily Tasks</span> checklist with complete/delete controls.
                </>
              )}
            </p>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
            <button 
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={!title.trim()}
              className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-ollumi-gold text-black shadow-glow-gold hover:bg-amber-300 disabled:opacity-40 transition-all flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Add Task</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

