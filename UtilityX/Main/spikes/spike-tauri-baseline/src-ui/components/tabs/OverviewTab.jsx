import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Grid,
  Move,
  Plus,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import ollumiIcon from '../../assets/ollumi-icon.png';
import { getNotchGreeting } from '../../utils/notchGreeting';
import AddTaskModal from '../dashboard/AddTaskModal';
import AddWidgetModal from '../dashboard/AddWidgetModal';
import TileDetailModal from '../dashboard/TileDetailModal';
import {
  AttentionWidget,
  BatteryPowerWidget,
  DailyTasksWidget,
  DailyTimelineWidget,
  DeepWorkWidget,
  MediaPlayerWidget,
  NetworkRadarWidget,
  PomodoroWidget,
  QuickControlsWidget,
  ScratchpadWidget,
  StabilityWidget,
  WaterTrackerWidget,
  WattWatcherWidget,
  WeatherWidget,
  WorldClockWidget,
} from '../dashboard/OverviewWidgets';

const DEFAULT_TASKS = [
  {
    id: 'task-1',
    title: 'Plan Weekly Routine',
    startTime: '8:30 AM',
    endTime: '10:45 AM',
    startHour: 8.5,
    durationHours: 2.25,
    priority: 'Low',
    color: '#6E8EAF',
    done: true,
  },
  {
    id: 'task-2',
    title: 'Review Project Materials',
    startTime: '11:30 AM',
    endTime: '1:45 PM',
    startHour: 11.5,
    durationHours: 2.25,
    priority: 'Important',
    color: '#45C99A',
    done: false,
  },
  {
    id: 'task-3',
    title: 'Call With Client',
    startTime: '3:45 PM',
    endTime: '6:30 PM',
    startHour: 15.75,
    durationHours: 2.75,
    priority: 'High Priority',
    color: '#D46EAC',
    done: false,
  },
  {
    id: 'task-4',
    title: 'Review V2 notch layout & widgets',
    priority: 'Important',
    done: true,
  },
  {
    id: 'task-5',
    title: 'Test omni-edge docking stability',
    priority: 'Urgent',
    done: false,
  },
];

const DEFAULT_ACTIVE_WIDGETS = [
  'timeline',
  'daily_tasks',
  'weather',
  'quick_controls',
  'battery_power',
  'deep_work',
  'pomodoro',
  'stability',
  'world_clock',
  'scratchpad',
  'watt_watcher',
];

const DEFAULT_WIDGET_SIZES = {
  timeline: { cols: 8, rows: 2 },
  daily_tasks: { cols: 4, rows: 2 },
  weather: { cols: 4, rows: 1 },
  quick_controls: { cols: 4, rows: 1 },
  battery_power: { cols: 4, rows: 1 },
  deep_work: { cols: 4, rows: 1 },
  pomodoro: { cols: 4, rows: 1 },
  stability: { cols: 4, rows: 1 },
  world_clock: { cols: 4, rows: 1 },
  scratchpad: { cols: 4, rows: 1 },
  watt_watcher: { cols: 4, rows: 1 },
  media_player: { cols: 4, rows: 1 },
  network_radar: { cols: 4, rows: 1 },
  water_tracker: { cols: 4, rows: 1 },
  attention: { cols: 4, rows: 1 },
};

export default function OverviewTab({ displayName }) {
  const [activeGoalIndex, setActiveGoalIndex] = useState(0);
  const [selectedTile, setSelectedTile] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isAddWidgetOpen, setIsAddWidgetOpen] = useState(false);
  const [draggedWidgetId, setDraggedWidgetId] = useState(null);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [addTaskInitialHasTime, setAddTaskInitialHasTime] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  const onToast = (msg) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return undefined;
    const timer = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const now = new Date();
  const greeting = getNotchGreeting(displayName, now);
  const dayNumber = now.getDate();
  const monthShort = new Intl.DateTimeFormat(undefined, { month: 'short' }).format(now).toUpperCase();
  const fullDateLabel = new Intl.DateTimeFormat(undefined, { month: 'long', day: 'numeric', year: 'numeric' }).format(now);

  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem('ollumi_v2_tasks');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEFAULT_TASKS;
  });

  const handleToggleTask = (taskId) => {
    const next = tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t));
    setTasks(next);
    try {
      localStorage.setItem('ollumi_v2_tasks', JSON.stringify(next));
    } catch {}
    onToast('Updated task status');
  };

  const handleDeleteTask = (taskId) => {
    const next = tasks.filter((t) => t.id !== taskId);
    setTasks(next);
    try {
      localStorage.setItem('ollumi_v2_tasks', JSON.stringify(next));
    } catch {}
    onToast('Deleted task');
  };

  const handleAddTask = (newTask) => {
    const next = [newTask, ...tasks];
    setTasks(next);
    try {
      localStorage.setItem('ollumi_v2_tasks', JSON.stringify(next));
    } catch {}
    if (newTask.startTime && newTask.endTime) {
      onToast(`Scheduled "${newTask.title}" on Daily Timeline!`);
    } else {
      onToast(`Added "${newTask.title}" to Daily Tasks checklist!`);
    }
  };

  const handleOpenAddTask = (withTime = false) => {
    setAddTaskInitialHasTime(withTime);
    setIsAddTaskOpen(true);
  };

  const [activeWidgetIds, setActiveWidgetIds] = useState(() => {
    try {
      const saved = localStorage.getItem('ollumi_v2_active_widgets');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const updated = [...parsed];
          if (!updated.includes('timeline')) updated.unshift('timeline');
          if (!updated.includes('daily_tasks')) updated.splice(1, 0, 'daily_tasks');
          return updated;
        }
      }
    } catch {}
    return DEFAULT_ACTIVE_WIDGETS;
  });

  const [widgetSizes, setWidgetSizes] = useState(() => {
    try {
      const saved = localStorage.getItem('ollumi_v2_widget_sizes');
      if (saved) {
        const parsed = JSON.parse(saved);
        const normalized = {};
        for (const [key, val] of Object.entries(parsed)) {
          if (typeof val === 'number') {
            normalized[key] = { cols: val, rows: key === 'timeline' || key === 'daily_tasks' ? 2 : 1 };
          } else if (val && typeof val === 'object') {
            normalized[key] = {
              cols: val.cols || DEFAULT_WIDGET_SIZES[key]?.cols || 4,
              rows: val.rows || DEFAULT_WIDGET_SIZES[key]?.rows || 1,
            };
          }
        }
        if (!normalized.timeline) normalized.timeline = { cols: 8, rows: 2 };
        if (!normalized.daily_tasks) normalized.daily_tasks = { cols: 4, rows: 2 };
        return { ...DEFAULT_WIDGET_SIZES, ...normalized };
      }
    } catch {}
    return DEFAULT_WIDGET_SIZES;
  });

  const handleToggleWidget = (widgetId) => {
    if (activeWidgetIds.includes(widgetId)) {
      const next = activeWidgetIds.filter((id) => id !== widgetId);
      setActiveWidgetIds(next);
      try {
        localStorage.setItem('ollumi_v2_active_widgets', JSON.stringify(next));
      } catch {}
      onToast('Removed widget from Overview');
    } else {
      const next = [...activeWidgetIds, widgetId];
      setActiveWidgetIds(next);
      try {
        localStorage.setItem('ollumi_v2_active_widgets', JSON.stringify(next));
      } catch {}
      onToast('Added widget to Overview!');
    }
  };

  const handleRemoveWidget = (widgetId) => {
    const next = activeWidgetIds.filter((id) => id !== widgetId);
    setActiveWidgetIds(next);
    try {
      localStorage.setItem('ollumi_v2_active_widgets', JSON.stringify(next));
    } catch {}
    onToast('Removed widget from Overview');
  };

  const handleMoveWidget = (widgetId, direction) => {
    const currentIndex = activeWidgetIds.indexOf(widgetId);
    if (currentIndex === -1) return;
    const targetIndex = currentIndex + direction;
    if (targetIndex < 0 || targetIndex >= activeWidgetIds.length) return;

    const next = [...activeWidgetIds];
    const [moved] = next.splice(currentIndex, 1);
    next.splice(targetIndex, 0, moved);

    setActiveWidgetIds(next);
    try {
      localStorage.setItem('ollumi_v2_active_widgets', JSON.stringify(next));
    } catch {}
    onToast('Reordered widget on grid');
  };

  const handleDragStart = (e, widgetId) => {
    if (!isEditMode) return;
    setDraggedWidgetId(widgetId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', widgetId);
  };

  const handleDragOver = (e) => {
    if (!isEditMode) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, targetWidgetId) => {
    if (!isEditMode) return;
    e.preventDefault();
    const sourceId = draggedWidgetId || e.dataTransfer.getData('text/plain');
    if (!sourceId || sourceId === targetWidgetId) return;

    const sourceIndex = activeWidgetIds.indexOf(sourceId);
    const targetIndex = activeWidgetIds.indexOf(targetWidgetId);
    if (sourceIndex === -1 || targetIndex === -1) return;

    const updated = [...activeWidgetIds];
    const [moved] = updated.splice(sourceIndex, 1);
    updated.splice(targetIndex, 0, moved);

    setActiveWidgetIds(updated);
    try {
      localStorage.setItem('ollumi_v2_active_widgets', JSON.stringify(updated));
    } catch {}
    setDraggedWidgetId(null);
    onToast('Moved widget');
  };

  const handleSetSize = (widgetId, cols, rows) => {
    const current = widgetSizes[widgetId] || DEFAULT_WIDGET_SIZES[widgetId] || { cols: 4, rows: 1 };
    const curCols = typeof current === 'number' ? current : current.cols || 4;
    const curRows = typeof current === 'number' ? 1 : current.rows || 1;

    const newSize = {
      cols: cols !== undefined ? cols : curCols,
      rows: rows !== undefined ? rows : curRows,
    };
    const updated = { ...widgetSizes, [widgetId]: newSize };
    setWidgetSizes(updated);
    try {
      localStorage.setItem('ollumi_v2_widget_sizes', JSON.stringify(updated));
    } catch {}
    onToast(`Resized to ${newSize.cols} cols × ${newSize.rows}x`);
  };

  const handleResetLayout = () => {
    setActiveWidgetIds(DEFAULT_ACTIVE_WIDGETS);
    setWidgetSizes(DEFAULT_WIDGET_SIZES);
    try {
      localStorage.setItem('ollumi_v2_active_widgets', JSON.stringify(DEFAULT_ACTIVE_WIDGETS));
      localStorage.setItem('ollumi_v2_widget_sizes', JSON.stringify(DEFAULT_WIDGET_SIZES));
    } catch {}
    onToast('Reset grid layout to defaults');
  };

  const handleResizeMouseDown = (e, widgetId, direction) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const current = widgetSizes[widgetId] || DEFAULT_WIDGET_SIZES[widgetId] || { cols: 4, rows: 1 };
    const initialCols = typeof current === 'number' ? current : current.cols || 4;
    const initialRows = typeof current === 'number' ? 1 : current.rows || 1;

    const handleMouseMove = (moveEvent) => {
      let nextCols = initialCols;
      let nextRows = initialRows;

      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;
      const colStep = 65;
      const rowStep = 75;

      if (direction.includes('right')) {
        nextCols = Math.max(2, Math.min(12, initialCols + Math.round(deltaX / colStep)));
      } else if (direction.includes('left')) {
        nextCols = Math.max(2, Math.min(12, initialCols + Math.round(-deltaX / colStep)));
      }

      if (direction.includes('bottom')) {
        nextRows = Math.max(1, Math.min(3, initialRows + Math.round(deltaY / rowStep)));
      } else if (direction.includes('top')) {
        nextRows = Math.max(1, Math.min(3, initialRows + Math.round(-deltaY / rowStep)));
      }

      setWidgetSizes((prev) => {
        const prevSize = prev[widgetId] || {};
        const prevCols = typeof prevSize === 'number' ? prevSize : prevSize.cols || 4;
        const prevRows = typeof prevSize === 'number' ? 1 : prevSize.rows || 1;
        if (prevCols === nextCols && prevRows === nextRows) return prev;

        const next = { ...prev, [widgetId]: { cols: nextCols, rows: nextRows } };
        try {
          localStorage.setItem('ollumi_v2_widget_sizes', JSON.stringify(next));
        } catch {}
        return next;
      });
    };

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      onToast('Widget resized');
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const getColSpanClass = (span) => {
    switch (span) {
      case 2: return 'col-span-12 sm:col-span-6 md:col-span-2';
      case 3: return 'col-span-12 sm:col-span-6 md:col-span-3';
      case 4: return 'col-span-12 sm:col-span-6 md:col-span-4';
      case 5: return 'col-span-12 sm:col-span-6 md:col-span-5';
      case 6: return 'col-span-12 md:col-span-6';
      case 7: return 'col-span-12 md:col-span-7';
      case 8: return 'col-span-12 md:col-span-8';
      case 9: return 'col-span-12 md:col-span-9';
      case 10: return 'col-span-12 md:col-span-10';
      case 11: return 'col-span-12 md:col-span-11';
      case 12: return 'col-span-12';
      default: return 'col-span-12 sm:col-span-6 md:col-span-4';
    }
  };

  const getRowSpanClass = (rows) => {
    switch (rows) {
      case 1: return 'row-span-2';
      case 2: return 'row-span-3';
      case 3: return 'row-span-4';
      default: return 'row-span-2';
    }
  };

  const renderWidgetContent = (id, rows, cols) => {
    switch (id) {
      case 'timeline':
        return (
          <DailyTimelineWidget
            tasks={tasks}
            rows={rows}
            cols={cols}
            onRemove={isEditMode ? () => handleRemoveWidget(id) : undefined}
            onSelectTask={setSelectedTile}
            onAddEvent={() => handleOpenAddTask(true)}
          />
        );
      case 'daily_tasks':
        return (
          <DailyTasksWidget
            tasks={tasks}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onOpenAddTask={handleOpenAddTask}
            onRemove={isEditMode ? () => handleRemoveWidget(id) : undefined}
            onToast={onToast}
          />
        );
      case 'weather':
        return <WeatherWidget onRemove={isEditMode ? () => handleRemoveWidget(id) : undefined} onToast={onToast} />;
      case 'quick_controls':
        return <QuickControlsWidget onRemove={isEditMode ? () => handleRemoveWidget(id) : undefined} onToast={onToast} />;
      case 'battery_power':
        return <BatteryPowerWidget onRemove={isEditMode ? () => handleRemoveWidget(id) : undefined} onToast={onToast} />;
      case 'deep_work':
        return (
          <DeepWorkWidget
            onRemove={isEditMode ? () => handleRemoveWidget(id) : undefined}
            onClick={() =>
              setSelectedTile({
                type: 'deep_work',
                title: 'Deep Work Time Analytics',
                subtitle: 'Target: 3h 00m · Session Breakdown',
              })
            }
          />
        );
      case 'attention':
        return (
          <AttentionWidget
            onRemove={isEditMode ? () => handleRemoveWidget(id) : undefined}
            onClick={() =>
              setSelectedTile({
                type: 'attention',
                title: 'Attention Quality Breakdown',
                subtitle: 'Cognitive Flow & App Distribution',
              })
            }
          />
        );
      case 'stability':
        return (
          <StabilityWidget
            onRemove={isEditMode ? () => handleRemoveWidget(id) : undefined}
            onClick={() =>
              setSelectedTile({
                type: 'stability',
                title: 'Focus Stability Waveform',
                subtitle: 'Hourly Cognitive Stability Curve',
              })
            }
          />
        );
      case 'pomodoro':
        return <PomodoroWidget onRemove={isEditMode ? () => handleRemoveWidget(id) : undefined} onToast={onToast} />;
      case 'watt_watcher':
        return <WattWatcherWidget onRemove={isEditMode ? () => handleRemoveWidget(id) : undefined} onToast={onToast} />;
      case 'scratchpad':
        return <ScratchpadWidget onRemove={isEditMode ? () => handleRemoveWidget(id) : undefined} onToast={onToast} />;
      case 'media_player':
        return <MediaPlayerWidget onRemove={isEditMode ? () => handleRemoveWidget(id) : undefined} onToast={onToast} />;
      case 'network_radar':
        return <NetworkRadarWidget onRemove={isEditMode ? () => handleRemoveWidget(id) : undefined} />;
      case 'world_clock':
        return <WorldClockWidget onRemove={isEditMode ? () => handleRemoveWidget(id) : undefined} />;
      case 'water_tracker':
        return <WaterTrackerWidget onRemove={isEditMode ? () => handleRemoveWidget(id) : undefined} onToast={onToast} />;
      default:
        return null;
    }
  };

  const pendingTasks = tasks.filter((t) => !t.done);
  const highlightedTask = pendingTasks[activeGoalIndex % Math.max(1, pendingTasks.length)];

  return (
    <div className="relative h-full w-full max-w-full overflow-hidden text-slate-100 select-none">
      <div className="h-full w-full flex flex-col gap-3 overflow-y-auto overflow-x-hidden accent-scrollbar pr-1.5 pb-8">
      {/* 1. Hero Section */}
      <div className="flex min-h-[58px] py-2 shrink-0 items-center justify-between gap-3 rounded-2xl border border-white/5 bg-slate-900/60 backdrop-blur-xl px-4 w-full shadow-md">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={ollumiIcon}
            alt="Ollumi"
            className="h-10 w-10 shrink-0 rounded-xl object-cover shadow-md border border-white/10"
          />
          <div className="min-w-0">
            <div className="text-[13px] font-bold text-white tracking-tight flex items-baseline">
              <span>Welcome to Ollumi</span>
              <sup className="text-[8.5px] font-mono font-bold text-ollumi-gold ml-0.5 tracking-tight">v2</sup>
            </div>
            <div className="truncate text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
              <span aria-hidden="true">{greeting.emoji}</span>
              <span className="truncate">{greeting.text}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleOpenAddTask(false)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-ollumi-gold/15 hover:bg-ollumi-gold text-ollumi-gold hover:text-black border border-ollumi-gold/30 hover:border-ollumi-gold font-medium text-xs transition-all cursor-pointer shadow-sm"
            title="Create a new task or timeline event"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Task</span>
          </button>

          <div
            onClick={() =>
              setSelectedTile({
                type: 'streak',
                title: 'Productivity Streak & Velocity',
                subtitle: '7-Day Consistency Record',
              })
            }
            className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 hover:border-ollumi-gold/40 transition-all cursor-pointer group shadow-sm"
            title="Click to view streak breakdown"
          >
            <div className="w-5 h-5 rounded-md bg-ollumi-gold/15 border border-ollumi-gold/30 flex items-center justify-center text-ollumi-gold group-hover:scale-110 transition-transform">
              <Sparkles className="w-3 h-3" />
            </div>
            <div>
              <div className="flex items-center gap-1">
                <p className="text-[11px] font-medium text-white leading-tight">Keep it going!</p>
                <ArrowUpRight className="w-2.5 h-2.5 text-slate-500 group-hover:text-ollumi-gold transition-colors" />
              </div>
              <p className="text-[9px] text-ollumi-muted leading-tight">All daily tasks on track</p>
            </div>
          </div>

          {isEditMode && (
            <button
              type="button"
              onClick={() => setIsAddWidgetOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-ollumi-gold text-black font-semibold text-xs shadow-glow-gold hover:bg-amber-300 transition-all cursor-pointer"
              title="Browse and add widgets to your Overview"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Add Widget</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsEditMode(!isEditMode)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer shadow-sm ${
              isEditMode
                ? 'bg-white/10 text-white hover:bg-white/20 border-white/20 font-semibold'
                : 'bg-white/[0.05] hover:bg-white/[0.09] text-slate-200 border border-white/10'
            }`}
            title="Toggle Edit Mode: Resize from all sides and drag to move widgets"
          >
            {isEditMode ? <Check className="w-3.5 h-3.5 text-ollumi-gold" /> : <Edit3 className="w-3.5 h-3.5 text-ollumi-gold" />}
            <span>{isEditMode ? 'Done' : 'Edit Layout'}</span>
          </button>
        </div>
      </div>

      {/* Edit Mode Helper Banner */}
      <AnimatePresence>
        {isEditMode && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden shrink-0 w-full"
          >
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-ollumi-gold/15 border border-ollumi-gold/30 text-xs text-ollumi-gold shadow-sm">
              <span className="flex items-center gap-2">
                <Grid className="w-3.5 h-3.5 shrink-0" />
                <span>
                  <strong>Edit Mode Active:</strong> Hover any widget to reveal its directional resize bars and toolbar. Drag cards to reorder.
                </span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddWidgetOpen(true)}
                  className="flex items-center gap-1 text-[11px] font-bold text-black bg-ollumi-gold hover:bg-amber-300 px-2.5 py-1 rounded-lg transition-all shadow-sm"
                  title="Open widget catalog"
                >
                  <Plus className="w-3 h-3 stroke-[2.5]" />
                  <span>Add Widget</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetLayout}
                  className="flex items-center gap-1 text-[11px] text-slate-300 hover:text-white px-2 py-0.5 rounded-lg bg-black/40 hover:bg-black/60 border border-white/10 transition-colors"
                  title="Reset grid order and sizes to defaults"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span>Reset Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditMode(false)}
                  className="font-bold underline ml-1 text-white hover:text-ollumi-gold transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Clickable Daily Goals Strip */}
      <div
        onClick={() =>
          setSelectedTile({
            type: 'goals',
            title: 'Daily Goals Checklist',
            subtitle: fullDateLabel,
          })
        }
        className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#121316] hover:bg-[#15171C] border border-white/[0.06] hover:border-ollumi-gold/40 transition-all cursor-pointer group shadow-sm shrink-0 w-full"
        title="Click to view and edit all goals"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#1C1E22] border border-white/10 flex flex-col items-center justify-center leading-none shadow-inner group-hover:border-ollumi-gold/40 transition-colors shrink-0">
            <span className="text-xs font-bold text-white">{dayNumber}</span>
            <span className="text-[8px] font-semibold text-ollumi-gold uppercase mt-0.5">{monthShort}</span>
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-white group-hover:text-ollumi-gold transition-colors">
                Your Daily Goals
              </span>
              <ArrowUpRight className="w-2.5 h-2.5 text-slate-500 group-hover:text-ollumi-gold transition-colors" />
            </div>
            <div className="flex items-center gap-2 text-[10px] text-ollumi-muted">
              <span className="text-emerald-400 font-medium">
                {tasks.filter((t) => t.done).length}/{tasks.length} tasks completed
              </span>
              <span>•</span>
              <span className="truncate max-w-[280px]">
                Next: {highlightedTask?.title || 'All tasks finished!'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setActiveGoalIndex((prev) => Math.max(0, prev - 1))}
            className="w-6 h-6 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center border border-white/10 text-slate-300 transition-colors"
            title="Previous task"
          >
            <ChevronLeft className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => setActiveGoalIndex((prev) => Math.min(Math.max(0, pendingTasks.length - 1), prev + 1))}
            className="w-6 h-6 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center border border-white/10 text-slate-300 transition-colors"
            title="Next task"
          >
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* 3. Fluid Dense 2D Widget Grid */}
      <div
        className="grid grid-cols-1 md:grid-cols-12 gap-2.5 w-full items-start [grid-auto-flow:dense]"
        style={{ gridAutoRows: '75px' }}
      >
        {activeWidgetIds.map((id, index) => {
          const rawSize = widgetSizes[id] || DEFAULT_WIDGET_SIZES[id] || { cols: 4, rows: 1 };
          const cols = typeof rawSize === 'number' ? rawSize : rawSize.cols || 4;
          const rows = typeof rawSize === 'number' ? (id === 'timeline' || id === 'daily_tasks' ? 2 : 1) : rawSize.rows || 1;

          return (
            <div
              key={id}
              draggable={isEditMode}
              onDragStart={(e) => handleDragStart(e, id)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, id)}
              className={`${getColSpanClass(cols)} ${getRowSpanClass(rows)} relative group/card min-w-0 w-full h-full transition-all duration-200 ${
                isEditMode
                  ? 'cursor-grab active:cursor-grabbing border border-dashed border-white/15 hover:border-ollumi-gold/60 hover:ring-1 hover:ring-ollumi-gold/40 rounded-2xl shadow-sm'
                  : ''
              }`}
            >
              {isEditMode && (
                <>
                  <div
                    onMouseDown={(e) => handleResizeMouseDown(e, id, 'top')}
                    className="absolute left-4 right-4 -top-2 h-4 cursor-ns-resize z-30 flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-opacity duration-150 group/h"
                    title="Drag top edge to resize height"
                  >
                    <div className="h-1.5 w-12 rounded-full bg-ollumi-gold shadow-glow-gold transition-transform group-hover/h:scale-125" />
                  </div>

                  <div
                    onMouseDown={(e) => handleResizeMouseDown(e, id, 'bottom')}
                    className="absolute left-4 right-4 -bottom-2 h-4 cursor-ns-resize z-30 flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-opacity duration-150 group/h"
                    title="Drag bottom edge to resize height"
                  >
                    <div className="h-1.5 w-12 rounded-full bg-ollumi-gold shadow-glow-gold transition-transform group-hover/h:scale-125" />
                  </div>

                  <div
                    onMouseDown={(e) => handleResizeMouseDown(e, id, 'left')}
                    className="absolute -left-2 top-4 bottom-4 w-4 cursor-ew-resize z-30 flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-opacity duration-150 group/h"
                    title="Drag left edge to resize width"
                  >
                    <div className="w-1.5 h-12 rounded-full bg-ollumi-gold shadow-glow-gold transition-transform group-hover/h:scale-125" />
                  </div>

                  <div
                    onMouseDown={(e) => handleResizeMouseDown(e, id, 'right')}
                    className="absolute -right-2 top-4 bottom-4 w-4 cursor-ew-resize z-30 flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-opacity duration-150 group/h"
                    title="Drag right edge to resize width"
                  >
                    <div className="w-1.5 h-12 rounded-full bg-ollumi-gold shadow-glow-gold transition-transform group-hover/h:scale-125" />
                  </div>

                  <div
                    onMouseDown={(e) => handleResizeMouseDown(e, id, 'top-left')}
                    className="absolute -left-1.5 -top-1.5 w-5 h-5 cursor-nwse-resize z-40 flex items-center justify-center bg-ollumi-gold text-black rounded-sm shadow-glow-gold font-bold text-[9px] hover:scale-110 opacity-0 group-hover/card:opacity-100 transition-all duration-150"
                    title="Drag corner to resize width & height"
                  >
                    ↖
                  </div>
                  <div
                    onMouseDown={(e) => handleResizeMouseDown(e, id, 'top-right')}
                    className="absolute -right-1.5 -top-1.5 w-5 h-5 cursor-nesw-resize z-40 flex items-center justify-center bg-ollumi-gold text-black rounded-sm shadow-glow-gold font-bold text-[9px] hover:scale-110 opacity-0 group-hover/card:opacity-100 transition-all duration-150"
                    title="Drag corner to resize width & height"
                  >
                    ↗
                  </div>
                  <div
                    onMouseDown={(e) => handleResizeMouseDown(e, id, 'bottom-left')}
                    className="absolute -left-1.5 -bottom-1.5 w-5 h-5 cursor-nesw-resize z-40 flex items-center justify-center bg-ollumi-gold text-black rounded-sm shadow-glow-gold font-bold text-[9px] hover:scale-110 opacity-0 group-hover/card:opacity-100 transition-all duration-150"
                    title="Drag corner to resize width & height"
                  >
                    ↙
                  </div>
                  <div
                    onMouseDown={(e) => handleResizeMouseDown(e, id, 'bottom-right')}
                    className="absolute -right-1.5 -bottom-1.5 w-5 h-5 cursor-nwse-resize z-40 flex items-center justify-center bg-ollumi-gold text-black rounded-sm shadow-glow-gold font-bold text-[9px] hover:scale-110 opacity-0 group-hover/card:opacity-100 transition-all duration-150"
                    title="Drag corner to resize width & height"
                  >
                    ↘
                  </div>

                  <div className="absolute top-1.5 left-2 right-2 z-20 flex items-center justify-between p-1 rounded-lg bg-black/90 backdrop-blur-md border border-ollumi-gold/40 text-[9px] shadow-lg opacity-0 group-hover/card:opacity-100 transition-opacity duration-150">
                    <div className="flex items-center gap-1">
                      <div className="flex items-center gap-0.5 text-ollumi-gold font-medium cursor-grab" title="Drag card to move position">
                        <Move className="w-2.5 h-2.5" />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleMoveWidget(id, -1)}
                        disabled={index === 0}
                        className="p-0.5 rounded hover:bg-white/15 text-slate-300 disabled:opacity-20 transition-colors"
                        title="Move Backward"
                      >
                        <ChevronLeft className="w-2.5 h-2.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveWidget(id, 1)}
                        disabled={index === activeWidgetIds.length - 1}
                        className="p-0.5 rounded hover:bg-white/15 text-slate-300 disabled:opacity-20 transition-colors"
                        title="Move Forward"
                      >
                        <ChevronRight className="w-2.5 h-2.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-0.5 font-mono">
                      <span className="text-[7.5px] text-slate-500 uppercase font-sans mr-0.5">W:</span>
                      {[2, 4, 6, 8, 12].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => handleSetSize(id, c, undefined)}
                          className={`px-1 py-0.5 rounded text-[8px] font-bold transition-all ${
                            cols === c ? 'bg-ollumi-gold text-black shadow-sm scale-105' : 'text-slate-400 hover:text-white hover:bg-white/10'
                          }`}
                          title={`Set width to ${c} cols`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-0.5 font-mono pl-1 border-l border-white/10">
                      <span className="text-[7.5px] text-slate-500 uppercase font-sans">H:</span>
                      {[1, 2, 3].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => handleSetSize(id, undefined, r)}
                          className={`px-1 py-0.5 rounded text-[8px] font-bold transition-all ${
                            rows === r ? 'bg-amber-400 text-black shadow-sm scale-105' : 'text-slate-400 hover:text-white hover:bg-white/10'
                          }`}
                          title={`Set height to ${r}x`}
                        >
                          {r}x
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveWidget(id)}
                      className="p-0.5 rounded hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors ml-0.5"
                      title="Remove Widget"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                </>
              )}

              <div className="h-full w-full overflow-hidden rounded-2xl">
                {renderWidgetContent(id, rows, cols)}
              </div>
            </div>
          );
        })}

        {isEditMode && (
          <motion.button
            type="button"
            whileHover={{ scale: 1.01 }}
            onClick={() => setIsAddWidgetOpen(true)}
            className="col-span-12 sm:col-span-6 md:col-span-4 row-span-2 rounded-2xl border-2 border-dashed border-ollumi-gold/40 hover:border-ollumi-gold bg-ollumi-gold/[0.04] hover:bg-ollumi-gold/[0.08] p-4 flex flex-col items-center justify-center gap-2 text-ollumi-gold transition-all cursor-pointer group shadow-sm min-h-[145px]"
            title="Browse and add more widgets from the catalog"
          >
            <div className="w-10 h-10 rounded-2xl bg-ollumi-gold/15 border border-ollumi-gold/30 flex items-center justify-center text-ollumi-gold group-hover:scale-110 group-hover:bg-ollumi-gold/25 transition-transform">
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div className="text-center">
              <span className="text-xs font-bold block text-white group-hover:text-ollumi-gold transition-colors">
                + Add Widget
              </span>
              <span className="text-[10px] text-slate-400">
                Browse catalog ({activeWidgetIds.length} active)
              </span>
            </div>
          </motion.button>
        )}
      </div>

      </div>

      {/* Inline Toast Feedback */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="absolute bottom-3 right-3 z-50 px-3.5 py-2 rounded-xl bg-[#121418]/95 border border-ollumi-gold/50 shadow-2xl backdrop-blur-xl text-[11px] font-mono text-white flex items-center gap-2 pointer-events-none"
          >
            <span className="w-2 h-2 rounded-full bg-ollumi-gold animate-pulse" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <TileDetailModal tile={selectedTile} onClose={() => setSelectedTile(null)} />

      <AnimatePresence>
        {isAddTaskOpen && (
          <AddTaskModal
            isOpen={isAddTaskOpen}
            onClose={() => setIsAddTaskOpen(false)}
            onAddTask={handleAddTask}
            initialHasTime={addTaskInitialHasTime}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isAddWidgetOpen && (
          <AddWidgetModal
            isOpen={isAddWidgetOpen}
            onClose={() => setIsAddWidgetOpen(false)}
            activeWidgetIds={activeWidgetIds}
            onToggleWidget={handleToggleWidget}
            onToast={onToast}
            maxWidgets={15}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
